import { z } from "zod";
import { Prisma, type Admin } from "@/lib/generated/prisma/client";
import type { AuthContext } from "./auth";
import { db } from "./db";
import { settings } from "./env";
import { HttpError } from "./http";
import { hashPassword, MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH, passwordProblem } from "./password";

// Admin panel logins (owner and staff). Only an owner can manage them.
// Safety rules: you can't remove or lock out yourself, there is always at least one active owner,
// and the owner account whose password is set in the server settings can't be changed here.

const ROLES = ["OWNER", "STAFF"] as const;

const passwordText = z
  .string()
  .min(MIN_PASSWORD_LENGTH, { error: `Use a password of ${MIN_PASSWORD_LENGTH}–${MAX_PASSWORD_LENGTH} characters.` })
  .max(MAX_PASSWORD_LENGTH, { error: `Use a password of ${MIN_PASSWORD_LENGTH}–${MAX_PASSWORD_LENGTH} characters.` });

export const createAdminSchema = z.strictObject({
  name: z.string().trim().min(2, { error: "Please enter a name." }).max(120),
  email: z.string().trim().max(254).pipe(z.email({ error: "Please enter a valid email address." })),
  role: z.enum(ROLES, { error: "Choose Owner or Staff." }),
  password: passwordText,
});

export const updateAdminSchema = z.strictObject({
  name: z.string().trim().min(2, { error: "Please enter a name." }).max(120).optional(),
  email: z.string().trim().max(254).pipe(z.email({ error: "Please enter a valid email address." })).optional(),
  role: z.enum(ROLES, { error: "Choose Owner or Staff." }).optional(),
  isActive: z.boolean().optional(),
  /** Set a new password for this person (they are signed out everywhere). */
  password: passwordText.optional(),
});

function toAdminAccount(admin: Admin, me: AuthContext) {
  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    isActive: admin.isActive,
    lastLoginAt: admin.lastLoginAt,
    createdAt: admin.createdAt,
    isYou: admin.id === me.admin.id,
    /** The owner login whose password lives in the server settings — can't be edited here. */
    isProtected: isEnvOwner(admin.email),
  };
}

function isEnvOwner(email: string) {
  return settings().envAdmin?.email === email.toLowerCase();
}

export async function listAdmins(me: AuthContext) {
  const admins = await db().admin.findMany({ orderBy: [{ role: "asc" }, { createdAt: "asc" }] });
  return admins.map((admin) => toAdminAccount(admin, me));
}

export async function createAdmin(me: AuthContext, input: z.infer<typeof createAdminSchema>) {
  const email = input.email.toLowerCase();
  if (isEnvOwner(email)) throw fieldError("email", "This email is already the main owner login.");
  const problem = passwordProblem(input.password);
  if (problem) throw fieldError("password", problem);
  try {
    const admin = await db().admin.create({
      data: { name: input.name, email, role: input.role, passwordHash: await hashPassword(input.password), isActive: true },
    });
    return toAdminAccount(admin, me);
  } catch (error) {
    if (isUniqueError(error)) throw new HttpError(409, "Someone already uses this email to log in.", { email: ["Someone already uses this email to log in."] });
    throw error;
  }
}

export async function updateAdmin(me: AuthContext, id: string, input: z.infer<typeof updateAdminSchema>) {
  const prisma = db();
  const target = await prisma.admin.findUnique({ where: { id } });
  if (!target) throw new HttpError(404, "Login not found.");
  if (isEnvOwner(target.email)) throw new HttpError(400, "This is the main owner login. It can't be changed here.");

  const isSelf = target.id === me.admin.id;
  if (isSelf && input.isActive === false) throw new HttpError(400, "You can't switch off your own login.");
  if (isSelf && input.role === "STAFF") throw new HttpError(400, "You can't remove your own owner access.");

  const data: Prisma.AdminUpdateInput = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.role !== undefined) data.role = input.role;
  if (input.isActive !== undefined) data.isActive = input.isActive;
  if (input.email !== undefined) {
    const email = input.email.toLowerCase();
    if (isEnvOwner(email)) throw fieldError("email", "This email is already the main owner login.");
    data.email = email;
  }
  if (input.password !== undefined) {
    const problem = passwordProblem(input.password);
    if (problem) throw fieldError("password", problem);
    data.passwordHash = await hashPassword(input.password);
  }

  const losesOwner = target.role === "OWNER" && (input.role === "STAFF" || input.isActive === false);
  try {
    const updated = await prisma.$transaction(async (tx) => {
      if (losesOwner) await assertAnotherActiveOwner(tx, target.id);
      const admin = await tx.admin.update({ where: { id }, data });
      // New password, switched off, or role changed: sign them out on every device.
      if (input.password !== undefined || input.isActive === false || (input.role !== undefined && input.role !== target.role)) {
        await tx.session.deleteMany({ where: { adminId: id, ...(isSelf ? { NOT: { id: me.sessionId } } : {}) } });
      }
      return admin;
    });
    return toAdminAccount(updated, me);
  } catch (error) {
    if (isUniqueError(error)) throw new HttpError(409, "Someone already uses this email to log in.", { email: ["Someone already uses this email to log in."] });
    throw error;
  }
}

export async function deleteAdmin(me: AuthContext, id: string) {
  const prisma = db();
  const target = await prisma.admin.findUnique({ where: { id } });
  if (!target) throw new HttpError(404, "Login not found.");
  if (target.id === me.admin.id) throw new HttpError(400, "You can't delete your own login.");
  if (isEnvOwner(target.email)) throw new HttpError(400, "This is the main owner login. It can't be deleted.");

  await prisma.$transaction(async (tx) => {
    if (target.role === "OWNER" && target.isActive) await assertAnotherActiveOwner(tx, target.id);
    await tx.admin.delete({ where: { id } }); // their sessions are removed with them
  });
  return { deleted: true };
}

async function assertAnotherActiveOwner(tx: Prisma.TransactionClient, exceptId: string) {
  const others = await tx.admin.count({ where: { role: "OWNER", isActive: true, NOT: { id: exceptId } } });
  if (others === 0) throw new HttpError(400, "There must always be at least one active owner.");
}

function fieldError(field: string, message: string) {
  return new HttpError(400, message, { [field]: [message] });
}

function isUniqueError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

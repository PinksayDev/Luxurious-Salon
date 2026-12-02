import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { Prisma } from "@/lib/generated/prisma/client";

// Every API response has the same shape, so the website always knows what to expect:
//   success → { "success": true,  "data": ... }
//   failure → { "success": false, "error": { "statusCode": 400, "message": "...", "details": {...} } }

/** An error with an HTTP status and a message that is safe to show to visitors. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

const NO_STORE = { "Cache-Control": "no-store" };

export function ok<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ success: true, data: data ?? null }, { status, headers: NO_STORE });
}

export function fail(status: number, message: string, details?: Record<string, string[]>): NextResponse {
  return NextResponse.json(
    { success: false, error: { statusCode: status, message, ...(details ? { details } : {}) } },
    { status, headers: NO_STORE },
  );
}

/** Runs a route and turns any error into the standard error response. Unexpected errors are logged, never shown. */
export async function handle(run: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await run();
  } catch (error) {
    return errorResponse(error);
  }
}

function errorResponse(error: unknown): NextResponse {
  if (error instanceof HttpError) {
    return fail(error.status, error.message, error.details);
  }

  if (error instanceof ZodError) {
    const details: Record<string, string[]> = {};
    for (const issue of error.issues) {
      if (issue.code === "unrecognized_keys") {
        for (const key of issue.keys) details[key] = [`"${key}" is not an allowed field.`];
        continue;
      }
      const key = issue.path.join(".") || "_";
      (details[key] ??= []).push(issue.message);
    }
    return fail(400, "Please check the highlighted fields.", details);
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return fail(409, "A record with these details already exists.");
    if (error.code === "P2025") return fail(404, "The requested record was not found.");
    if (error.code === "P2003") return fail(409, "This record is still linked to other records.");
    if (error.code === "P2028") return fail(503, "The database is waking up or busy. Please try again shortly.");
  }

  if (error instanceof Prisma.PrismaClientInitializationError || isConnectionError(error)) {
    return fail(503, "The service is temporarily unavailable. Please try again shortly.");
  }

  console.error("Unexpected error:", error instanceof Error ? (error.stack ?? error.message) : error);
  return fail(500, "Something went wrong. Please try again.");
}

/** Database unreachable (e.g. not configured yet, or Neon waking up). */
function isConnectionError(error: unknown): boolean {
  const text = error instanceof Error ? `${error.name} ${error.message}` : "";
  return /ECONNREFUSED|ENOTFOUND|ETIMEDOUT|DatabaseNotReachable|Can't reach database/i.test(text);
}

/** Reads a JSON request body. A missing or broken body is a 400, not a crash. */
export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new HttpError(400, "Please send the form again.");
  }
}

/** The visitor's address, for rate limits and login records. Vercel sets the first entry itself. */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

/** A route parameter like :id must look like a real record ID before the database is touched. */
export function parseId(value: string): string {
  if (!/^[a-z0-9]{10,40}$/i.test(value)) throw new HttpError(404, "The requested record was not found.");
  return value;
}

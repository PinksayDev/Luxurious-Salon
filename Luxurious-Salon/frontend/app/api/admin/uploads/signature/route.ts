import { z } from "zod";
import { requireAdmin } from "@/lib/server/auth";
import { signUpload } from "@/lib/server/cloudinary";
import { handle, ok, readJson } from "@/lib/server/http";

export const dynamic = "force-dynamic";

const signatureSchema = z.strictObject({
  purpose: z.enum(["services", "gallery"]),
});

/**
 * POST /api/admin/uploads/signature — gives the admin panel a signed permission to upload one photo
 * straight to Cloudinary. The file never passes through this website's server.
 */
export function POST(request: Request) {
  return handle(async () => {
    await requireAdmin(request);
    const body = signatureSchema.parse(await readJson(request));
    return ok(signUpload(body.purpose));
  });
}

import { v2 as cloudinary } from "cloudinary";
import { ALLOWED_IMAGE_FORMATS, MAX_UPLOAD_BYTES } from "./constants";
import { settings, type CloudinarySettings } from "./env";
import { HttpError } from "./http";

// Photos are stored in Cloudinary. The browser uploads each photo straight to Cloudinary using a
// signature from this server (so large files never pass through the website's server).
// Afterwards the server checks the photo exists, is an allowed type and size, and saves its details.

export type UploadPurpose = "services" | "gallery";

export interface UploadedImage {
  url: string;
  publicId: string;
  width: number;
  height: number;
}

function requireCloudinary(): CloudinarySettings {
  const config = settings().cloudinary;
  if (!config) throw new HttpError(503, "Photo uploads are not available right now. Please contact your website administrator.");
  cloudinary.config({ cloud_name: config.cloudName, api_key: config.apiKey, api_secret: config.apiSecret, secure: true });
  return config;
}

/** What the browser needs to upload one photo directly to Cloudinary. The signature stops anyone else using it. */
export function signUpload(purpose: UploadPurpose) {
  const config = requireCloudinary();
  const timestamp = Math.round(Date.now() / 1000);
  const folder = `${config.folder}/${purpose}`;
  const allowedFormats = ALLOWED_IMAGE_FORMATS.join(",");
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder, allowed_formats: allowedFormats, unique_filename: true, overwrite: false },
    config.apiSecret,
  );
  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`,
    apiKey: config.apiKey,
    timestamp,
    signature,
    folder,
    allowedFormats,
    maxBytes: MAX_UPLOAD_BYTES,
  };
}

/**
 * Confirms a photo the browser just uploaded: it must be in this purpose's folder, an allowed type and
 * within the size limit. The address saved is the one Cloudinary reports, never one the browser sent.
 */
export async function verifyUpload(publicId: string, purpose: UploadPurpose): Promise<UploadedImage> {
  const config = requireCloudinary();
  const expectedPrefix = `${config.folder}/${purpose}/`;
  if (!publicId.startsWith(expectedPrefix)) {
    throw new HttpError(400, "The photo was not uploaded correctly. Please try again.", { image: ["The photo was not uploaded correctly. Please try again."] });
  }

  let resource: Awaited<ReturnType<typeof cloudinary.api.resource>>;
  try {
    resource = await cloudinary.api.resource(publicId, { resource_type: "image" });
  } catch {
    throw new HttpError(400, "The photo could not be found. Please upload it again.", { image: ["The photo could not be found. Please upload it again."] });
  }

  const format = String(resource.format ?? "").toLowerCase();
  const bytes = Number(resource.bytes ?? 0);
  if (!(ALLOWED_IMAGE_FORMATS as readonly string[]).includes(format)) {
    await destroyImage(publicId);
    throw new HttpError(400, "Please upload a JPEG, PNG or WebP image.", { image: ["Please upload a JPEG, PNG or WebP image."] });
  }
  if (bytes > MAX_UPLOAD_BYTES) {
    await destroyImage(publicId);
    throw new HttpError(413, "The photo is larger than 5 MB. Please choose a smaller one.", { image: ["The photo is larger than 5 MB."] });
  }

  return { url: resource.secure_url, publicId: resource.public_id, width: resource.width, height: resource.height };
}

/** Deletes a photo from Cloudinary. Failures are logged but never block the admin's action. */
export async function destroyImage(publicId: string | null | undefined): Promise<void> {
  if (!publicId || !settings().cloudinary) return;
  requireCloudinary();
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  } catch (error) {
    console.warn(`Could not delete Cloudinary image ${publicId}:`, error instanceof Error ? error.message : error);
  }
}

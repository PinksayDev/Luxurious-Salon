// Quick checks on a chosen photo before uploading (the backend checks again, more strictly).

export const MAX_UPLOAD_MB = 5;
export const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp";

export function imageFileProblem(file: File): string | null {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return "Please choose a JPEG, PNG or WebP photo.";
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) return `This photo is ${(file.size / 1024 / 1024).toFixed(1)} MB — the limit is ${MAX_UPLOAD_MB} MB.`;
  return null;
}

/** Image hosts the website can display (must match next.config.ts and the backend). */
export const ALLOWED_IMAGE_HOSTS = ["images.unsplash.com", "res.cloudinary.com"];

export function imageUrlProblem(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || !ALLOWED_IMAGE_HOSTS.includes(parsed.hostname)) {
      return `Use an https link from ${ALLOWED_IMAGE_HOSTS.join(" or ")}, or upload a photo instead.`;
    }
    return null;
  } catch {
    return "That doesn't look like a web address.";
  }
}

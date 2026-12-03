import { revalidatePath } from "next/cache";

/**
 * The home page is cached so visitors get it instantly (no database wait). Call this after the
 * admin panel changes services or gallery photos, so the next visitor sees the change straight away.
 */
export function refreshPublicPages() {
  revalidatePath("/");
}

import { HttpError } from "./http";

/** ?page=&pageSize= for list endpoints (defaults 1 and 20, pageSize at most 100). */
export function pagination(url: URL): { page: number; pageSize: number } {
  const page = Number(url.searchParams.get("page") ?? 1);
  const pageSize = Number(url.searchParams.get("pageSize") ?? 20);
  if (!Number.isInteger(page) || page < 1) {
    throw new HttpError(400, "Please check the highlighted fields.", { page: ["page must be 1 or more."] });
  }
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
    throw new HttpError(400, "Please check the highlighted fields.", { pageSize: ["pageSize must be between 1 and 100."] });
  }
  return { page, pageSize };
}

/** The URL's search values as an object, leaving out empty ones (the admin panel omits empty filters too). */
export function searchValues(url: URL): Record<string, string> {
  const values: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    if (value !== "") values[key] = value;
  });
  return values;
}

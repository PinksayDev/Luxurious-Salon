// The one place the browser talks to the backend.
// Requests go to /api/... on this website; next.config.ts forwards them to the NestJS backend,
// so the admin login cookie stays first-party. Every change (POST/PATCH/DELETE) automatically
// carries the CSRF security token.

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    /** Field-by-field problems, e.g. { phone: ["Please enter a valid phone number."] } */
    readonly details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
  }

  /** First message for a form field, if the backend reported one. */
  field(name: string): string | undefined {
    return this.details?.[name]?.[0];
  }
}

let csrfToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

/** Stored in memory only (never in localStorage) after login or /auth/me. */
export function setCsrfToken(token: string | null) {
  csrfToken = token;
}

/** The admin panel registers this so an expired login sends the user back to the login page. */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  /** JSON body */
  body?: unknown;
  /** Multipart body (file uploads) */
  form?: FormData;
  signal?: AbortSignal;
}

export async function api<T>(path: string, { method = "GET", body, form, signal }: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (method !== "GET" && csrfToken) headers["X-CSRF-Token"] = csrfToken;

  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
      credentials: "same-origin",
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(0, "Can't reach the server. Please check your internet connection and try again.");
  }

  let json: { success?: boolean; data?: T; error?: { message?: string; details?: Record<string, string[]> } } | null = null;
  try {
    json = await response.json();
  } catch {
    // Not JSON — e.g. the backend is down and the forwarding returned an error page.
  }

  if (!response.ok || !json?.success) {
    if (response.status === 401 && !path.startsWith("/auth/login")) onUnauthorized?.();
    const fallback =
      response.status >= 500 || response.status === 0
        ? "The server isn't responding right now. Please try again in a moment."
        : "Something went wrong. Please try again.";
    throw new ApiError(response.status, json?.error?.message ?? fallback, json?.error?.details);
  }
  return json.data as T;
}

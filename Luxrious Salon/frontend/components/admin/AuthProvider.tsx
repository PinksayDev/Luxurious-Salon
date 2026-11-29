"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { authApi } from "@/services/admin-api";
import { ApiError, setCsrfToken, setUnauthorizedHandler } from "@/services/api";
import type { AdminUser } from "@/types/admin";
import { Button, Spinner } from "./ui";

interface AuthContextValue {
  admin: AdminUser;
  isOwner: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Confirms with the backend who is logged in before showing any admin page.
 * If the login is missing or has expired, it sends the visitor to the login page.
 * (The backend checks every admin request itself too — this just keeps the screens tidy.)
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const goToLogin = useCallback(() => {
    setCsrfToken(null);
    router.replace(`/admin/login?next=${encodeURIComponent(pathname)}&expired=1`);
  }, [router, pathname]);

  useEffect(() => {
    setUnauthorizedHandler(goToLogin);
    return () => setUnauthorizedHandler(null);
  }, [goToLogin]);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    authApi
      .me()
      .then((session) => {
        if (cancelled) return;
        setCsrfToken(session.csrfToken);
        setAdmin(session.admin);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) return; // handled by goToLogin
        setError(err instanceof ApiError ? err.message : "Couldn't load your account.");
      });
    return () => {
      cancelled = true;
    };
    // Only on first load (and "Try again"); page changes don't need a new check.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Even if the server call fails, leave the admin area.
    }
    setCsrfToken(null);
    router.replace("/admin/login?loggedOut=1");
  }, [router]);

  if (error) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-display text-2xl">We couldn't open the admin panel</p>
        <p className="max-w-md text-cocoa/70">{error}</p>
        <Button onClick={() => setAttempt((n) => n + 1)}>Try again</Button>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="flex min-h-dvh items-center justify-center gap-3 text-cocoa/70">
        <Spinner />
        Checking your login…
      </div>
    );
  }

  return <AuthContext.Provider value={{ admin, isOwner: admin.role === "OWNER", logout }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}

"use client";

import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { STATUS_LABELS } from "@/lib/admin/format";
import type { AppointmentStatus } from "@/types/admin";
import { AlertIcon, ChevronLeftIcon, ChevronRightIcon } from "./Icons";

// Shared building blocks for every admin page.

const cx = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(" ");

// ---------- Buttons ----------

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const BUTTON_STYLES: Record<ButtonVariant, string> = {
  primary: "bg-rose-deep text-white hover:bg-[#925d5c]",
  secondary: "border border-cocoa/15 bg-white text-cocoa hover:border-cocoa/30 hover:bg-ivory",
  ghost: "text-cocoa hover:bg-cocoa/5",
  danger: "bg-[#a3443f] text-white hover:bg-[#8a3833]",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md";
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({ variant = "primary", size = "md", loading, icon, className, children, disabled, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "h-9 px-3.5 text-sm" : "h-11 px-5 text-sm",
        BUTTON_STYLES[variant],
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Spinner className="size-4" /> : icon}
      {children}
    </button>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cx("inline-block animate-spin rounded-full border-2 border-current border-t-transparent", className ?? "size-5")}
      role="status"
      aria-label="Loading"
    />
  );
}

// ---------- Form fields ----------

interface FieldProps {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
  className?: string;
}

export function Field({ label, htmlFor, hint, error, optional, children, className }: FieldProps) {
  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-semibold text-cocoa">
        {label} {optional && <span className="font-normal text-taupe">(optional)</span>}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="text-sm text-[#a3443f]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="text-xs text-cocoa/60">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const inputBase =
  // 16px on phones: iOS Safari zooms into any smaller field when it is tapped.
  "w-full rounded-md border bg-white px-3.5 text-base text-cocoa placeholder:text-cocoa/40 transition focus:outline-none focus:ring-3 focus:ring-rose/20 disabled:bg-ivory sm:text-[15px]";
const inputBorder = (invalid?: boolean) => (invalid ? "border-[#b4544f] focus:border-[#b4544f]" : "border-cocoa/20 focus:border-rose");

export function TextInput({ invalid, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return <input className={cx(inputBase, "h-11", inputBorder(invalid), className)} aria-invalid={invalid || undefined} {...rest} />;
}

export function TextArea({ invalid, className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return <textarea className={cx(inputBase, "min-h-24 py-2.5", inputBorder(invalid), className)} aria-invalid={invalid || undefined} {...rest} />;
}

export function SelectInput({ invalid, className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <select className={cx(inputBase, "h-11 cursor-pointer pr-8", inputBorder(invalid), className)} aria-invalid={invalid || undefined} {...rest}>
      {children}
    </select>
  );
}

/** An on/off switch (e.g. "Show on website"). */
export function Toggle({
  checked,
  onChange,
  label,
  disabled,
  id,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
  id?: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50",
        checked ? "bg-rose-deep" : "bg-cocoa/20",
      )}
    >
      <span className={cx("inline-block size-5 rounded-full bg-white shadow transition-transform", checked ? "translate-x-5.5" : "translate-x-0.5")} />
    </button>
  );
}

// ---------- Layout pieces ----------

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-4 border-b border-cocoa/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-1.5 text-[10px] font-semibold tracking-[0.18em] text-rose-deep uppercase">Salon management</p>
        <h1 className="font-display text-[2rem] leading-tight text-cocoa sm:text-[2.35rem]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm leading-6 text-cocoa/65">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("rounded-xl border border-[#e9e2dc] bg-white", className)}>{children}</div>;
}

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  PENDING: "bg-[#f6e7c8] text-[#7a5418] ring-[#e9cf98]",
  CONFIRMED: "bg-[#f3dfe0] text-[#8e4650] ring-[#e4c1c4]",
  COMPLETED: "bg-[#dfece0] text-[#335e3d] ring-[#c2dcc5]",
  CANCELLED: "bg-[#efe9e7] text-[#6f625e] ring-[#ddd3d0]",
};

const STATUS_DOTS: Record<AppointmentStatus, string> = {
  PENDING: "bg-[#c98f2e]",
  CONFIRMED: "bg-[#b05a64]",
  COMPLETED: "bg-[#4b8a58]",
  CANCELLED: "bg-[#9b8d88]",
};

/** Coloured label with a dot and text, so the status never relies on colour alone. */
export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset", STATUS_STYLES[status])}>
      <span className={cx("size-1.5 rounded-full", STATUS_DOTS[status])} aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  );
}

// ---------- States: loading / empty / error ----------

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-cocoa/70">
      <Spinner />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ title, message, action }: { title: string; message?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <p className="font-display text-xl text-cocoa">{title}</p>
      {message && <p className="mt-1 max-w-md text-[15px] text-cocoa/65">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center px-6 py-12 text-center">
      <AlertIcon className="mb-2 size-7 text-[#a3443f]" />
      <p className="font-medium text-cocoa">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function InlineAlert({ children, tone = "error" }: { children: ReactNode; tone?: "error" | "info" }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cx(
        "flex items-start gap-2 rounded-lg px-3.5 py-3 text-sm",
        tone === "error" ? "bg-[#f7e3e1] text-[#8a3833]" : "bg-cream text-cocoa",
      )}
    >
      <AlertIcon className="mt-px size-4.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

// ---------- Pagination ----------

export function Pagination({
  page,
  totalPages,
  total,
  onPage,
  noun = "results",
}: {
  page: number;
  totalPages: number;
  total: number;
  onPage: (page: number) => void;
  noun?: string;
}) {
  return (
    <nav className="flex items-center justify-between gap-3 border-t border-cocoa/10 px-4 py-3 text-sm text-cocoa/70" aria-label="Pagination">
      <span>
        {total} {noun} · page {page} of {totalPages}
      </span>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)} icon={<ChevronLeftIcon className="size-4" />}>
          <span className="sr-only sm:not-sr-only">Previous</span>
        </Button>
        <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          <span className="sr-only sm:not-sr-only">Next</span>
          <ChevronRightIcon className="size-4" />
        </Button>
      </div>
    </nav>
  );
}

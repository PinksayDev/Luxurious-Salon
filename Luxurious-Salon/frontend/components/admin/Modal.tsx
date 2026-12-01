"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { CloseIcon } from "./Icons";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "md" | "lg";
}

/**
 * A pop-up window built on the browser's own <dialog>: focus is kept inside it,
 * Escape closes it, and the page behind can't be clicked.
 */
export function Modal({ open, onClose, title, description, children, footer, size = "md" }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`admin-modal m-auto w-[calc(100%-1.5rem)] rounded-2xl bg-white p-0 text-cocoa shadow-2xl ${size === "lg" ? "max-w-2xl" : "max-w-lg"}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {open && (
        <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
          <header className="flex items-start justify-between gap-4 border-b border-cocoa/8 px-6 pt-5 pb-4">
            <div>
              <h2 id={titleId} className="font-display text-2xl">
                {title}
              </h2>
              {description && <p className="mt-0.5 text-sm text-cocoa/65">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="-mr-2 rounded-full p-2 text-cocoa/70 hover:bg-cocoa/5 hover:text-cocoa"
              aria-label="Close"
            >
              <CloseIcon />
            </button>
          </header>
          <div className="overflow-y-auto px-6 py-5">{children}</div>
          {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-cocoa/8 px-6 py-4">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}

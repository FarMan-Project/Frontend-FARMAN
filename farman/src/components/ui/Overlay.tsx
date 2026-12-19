"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, IconButton } from "./Button";
import { Field, Textarea } from "./Field";
import { useT } from "@/lib/i18n/provider";
import { common } from "@/lib/i18n/messages/common";

function useEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", h);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", h);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
}

function Portal({ children }: { children: ReactNode }) {
  if (typeof document === "undefined") return null;
  return createPortal(children, document.body);
}

export function Modal({ open, onClose, title, children, footer, size = "md" }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; size?: "md" | "lg" }) {
  useEscape(open, onClose);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) ref.current?.focus();
  }, [open]);
  const { m } = useT(common);
  if (!open) return null;
  return (
    <Portal>
      <div className="fixed inset-0 z-[80] flex items-end justify-center bg-inverse-surface/50 p-0 sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
        <div
          ref={ref}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={typeof title === "string" ? title : undefined}
          className={cn("flex max-h-[92dvh] w-full flex-col rounded-t-lg bg-surface-lowest shadow-overlay outline-none sm:rounded-lg", size === "lg" ? "sm:max-w-2xl" : "sm:max-w-md")}
        >
          <div className="flex items-center justify-between gap-4 border-b border-outline-variant px-5 py-3">
            <h2 className="font-serif text-headline-sm">{title}</h2>
            <IconButton label={m.actions.close} onClick={onClose}>
              <X className="size-5" />
            </IconButton>
          </div>
          <div className="overflow-y-auto px-5 py-4">{children}</div>
          {footer && <div className="flex flex-col-reverse gap-2 border-t border-outline-variant px-5 py-3 sm:flex-row sm:justify-end">{footer}</div>}
        </div>
      </div>
    </Portal>
  );
}

/** Confirmation with a mandatory reason (suspension, deactivation, waiver…). */
export function ConfirmWithReason({
  open,
  onClose,
  onConfirm,
  title,
  body,
  confirmLabel,
  reasonLabel,
  danger,
  reasonOptional,
  confirmDisabled,
  children,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void> | void;
  title: string;
  body: ReactNode;
  confirmLabel: string;
  reasonLabel: string;
  danger?: boolean;
  /** Motif facultatif (une validation, par exemple). */
  reasonOptional?: boolean;
  /** Confirmation renforcée : bloque le bouton tant qu'une condition supplémentaire n'est pas remplie. */
  confirmDisabled?: boolean;
  /** Champs supplémentaires, affichés avant le motif. */
  children?: ReactNode;
}) {
  const { m } = useT(common);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState(false);
  const invalid = !reasonOptional && reason.trim().length < 3;
  const close = () => {
    setReason("");
    setTouched(false);
    onClose();
  };
  return (
    <Modal
      open={open}
      onClose={close}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            {m.actions.cancel}
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            loading={busy}
            disabled={confirmDisabled}
            onClick={async () => {
              setTouched(true);
              if (invalid || confirmDisabled) return;
              setBusy(true);
              try {
                await onConfirm(reason.trim());
                close();
              } finally {
                setBusy(false);
              }
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="text-body-lg text-on-surface">{body}</div>
        {children}
        <Field label={reasonLabel} required={!reasonOptional} error={touched && invalid ? m.errors.reason_required : undefined}>
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

export function Drawer({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode }) {
  useEscape(open, onClose);
  const { m } = useT(common);
  if (!open) return null;
  return (
    <Portal>
      <div className="fixed inset-0 z-[80] flex justify-end bg-inverse-surface/40" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
        <aside role="dialog" aria-modal="true" aria-label={typeof title === "string" ? title : undefined} className="flex h-full w-full max-w-lg flex-col bg-surface-lowest shadow-overlay">
          <div className="flex items-center justify-between gap-4 border-b border-outline-variant px-5 py-3">
            <h2 className="font-serif text-headline-sm">{title}</h2>
            <IconButton label={m.actions.close} onClick={onClose}>
              <X className="size-5" />
            </IconButton>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
          {footer && <div className="flex gap-2 border-t border-outline-variant px-5 py-3 [&>*]:flex-1">{footer}</div>}
        </aside>
      </div>
    </Portal>
  );
}

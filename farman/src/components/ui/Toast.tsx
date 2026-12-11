"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { CheckCircle2, Clock, XCircle, Info } from "lucide-react";
import { cn } from "@/lib/cn";

type Kind = "success" | "pending" | "error" | "info";
interface Toast {
  id: number;
  kind: Kind;
  title: string;
  body?: string;
}

const Ctx = createContext<(t: Omit<Toast, "id">) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((t: Omit<Toast, "id">) => {
    const id = Date.now() + Math.random();
    setToasts((x) => [...x.slice(-2), { ...t, id }]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 5200);
  }, []);
  const icon = { success: <CheckCircle2 className="size-5 text-success" />, pending: <Clock className="size-5 text-tertiary" />, error: <XCircle className="size-5 text-error" />, info: <Info className="size-5 text-primary" /> };
  return (
    <Ctx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[90] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:pr-6">
        {toasts.map((t) => (
          <div key={t.id} className={cn("pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-md border border-outline-variant bg-surface-lowest px-4 py-3 shadow-overlay")}>
            {icon[t.kind]}
            <div className="min-w-0">
              <p className="text-label-lg font-semibold">{t.title}</p>
              {t.body && <p className="text-body-md text-on-surface-variant">{t.body}</p>}
            </div>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);

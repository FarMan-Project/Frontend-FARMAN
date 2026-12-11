"use client";

import { useEffect, type ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { LanguageProvider } from "@/lib/i18n/provider";
import { SessionProvider, useSession } from "@/lib/session";
import { flush } from "@/lib/sync/engine";
import { useOnline } from "@/lib/sync/network";
import { loadPartition, partitionKey } from "@/lib/sync/queue";
import { ToastProvider } from "@/components/ui/Toast";

function SyncDriver() {
  const { ctx, ready } = useSession();
  const online = useOnline();
  useEffect(() => {
    if (!ready || !ctx.farmId || !ctx.userId) return;
    let alive = true;
    void loadPartition(partitionKey(ctx.farmId, ctx.userId)).then(() => {
      if (alive && online) void flush(ctx);
    });
    const t = setInterval(() => {
      if (online) void flush(ctx);
    }, 8000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [ctx, online, ready]);
  return null;
}

function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
      <LanguageProvider>
        <SessionProvider>
          <ToastProvider>
            <SyncDriver />
            <ServiceWorker />
            {children}
          </ToastProvider>
        </SessionProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

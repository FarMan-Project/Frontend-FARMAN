"use client";

import { useState } from "react";
import { z } from "zod";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { call, OfflineError } from "@/lib/sync/engine";
import { initDb } from "@/lib/mock/db";

export interface ContactLabels {
  name: string;
  contact: string;
  organization: string;
  subject?: string;
  message: string;
  send: string;
  sent: string;
  sentBody?: string;
  another?: string;
  networkError: string;
  invalid: { name: string; contact: string; message: string };
}

const schema = (l: ContactLabels) =>
  z.object({
    name: z.string().trim().min(2, l.invalid.name),
    contact: z
      .string()
      .trim()
      .refine((v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) || /^\+?[\d\s]{8,}$/.test(v), l.invalid.contact),
    message: z.string().trim().min(10, l.invalid.message),
  });

/** Shared contact / demo-request form with validation, honeypot anti-spam and network states. */
export function ContactForm({ labels, kind, subjects, defaultSubject }: { labels: ContactLabels; kind: "contact" | "demo"; subjects?: Record<string, string>; defaultSubject?: string }) {
  const [values, setValues] = useState({ name: "", contact: "", organization: "", subject: defaultSubject ?? (subjects ? Object.keys(subjects)[0] : "demo"), message: "", website: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const set = (k: keyof typeof values) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema(labels).safeParse(values);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => (errs[String(i.path[0])] = i.message));
      setErrors(errs);
      return;
    }
    setErrors({});
    if (values.website) {
      setState("sent"); // honeypot filled: silently accept, store nothing
      return;
    }
    setState("sending");
    try {
      await initDb();
      await call({ userId: null, organizationId: null }, { type: "contact.submit", payload: { kind, name: values.name, contact: values.contact, organization: values.organization, subject: subjects?.[values.subject] ?? "Démo", message: values.message } });
      setState("sent");
    } catch (err) {
      setState(err instanceof OfflineError ? "error" : "error");
    }
  };

  if (state === "sent") {
    return (
      <div role="status" className="flex flex-col items-start gap-3 rounded-[20px] border border-success/40 bg-success-container/50 p-7">
        <CheckCircle2 className="size-8 text-success" />
        <p className="font-serif text-headline-md">{labels.sent}</p>
        {labels.sentBody && <p className="text-body-lg">{labels.sentBody}</p>}
        {labels.another && (
          <Button
            variant="secondary"
            onClick={() => {
              setValues((v) => ({ ...v, message: "" }));
              setState("idle");
            }}
          >
            {labels.another}
          </Button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
      <Field label={labels.name} required error={errors.name}>
        <Input value={values.name} onChange={set("name")} autoComplete="name" />
      </Field>
      <Field label={labels.contact} required error={errors.contact}>
        <Input value={values.contact} onChange={set("contact")} autoComplete="email" />
      </Field>
      <Field label={labels.organization} className={subjects ? "" : "sm:col-span-2"}>
        <Input value={values.organization} onChange={set("organization")} autoComplete="organization" />
      </Field>
      {subjects && labels.subject && (
        <Field label={labels.subject}>
          <Select value={values.subject} onChange={set("subject")}>
            {Object.entries(subjects).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </Field>
      )}
      <Field label={labels.message} required error={errors.message} className="sm:col-span-2">
        <Textarea value={values.message} onChange={set("message")} rows={5} />
      </Field>
      {/* Honeypot: hidden from people, tempting for bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={values.website} onChange={set("website")} />
        </label>
      </div>
      {state === "error" && (
        <p role="alert" className="rounded-md bg-error-container px-4 py-3 text-body-md text-on-error-container sm:col-span-2">
          {labels.networkError}
        </p>
      )}
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" loading={state === "sending"} className="rounded-full px-8">
          {labels.send}
        </Button>
      </div>
    </form>
  );
}

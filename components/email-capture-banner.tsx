"use client";

import { FormEvent, useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

type AnalyticsWindow = Window & {
  gtag?: (...args: unknown[]) => void;
};

export function EmailCaptureBanner() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    if (!email) return;

    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/lead-magnet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const payload = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.message ?? "Could not subscribe right now.");
      }
      const analyticsWindow = window as AnalyticsWindow;
      analyticsWindow.gtag?.("event", "generate_lead", {
        event_category: "lead_magnet",
        event_label: "turo_listing_photo_checklist",
      });
      setStatus("success");
      setMessage("Done. We sent your checklist link by email.");
      event.currentTarget.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Could not subscribe right now.");
    }
  }

  return (
    <section className="rounded-xl border border-black/[0.06] bg-background p-5">
      <h3 className="text-base font-semibold text-foreground">
        Free Turo listing photo checklist
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        Get the checklist in your inbox and use it before you refresh your next Turo gallery.
      </p>
      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          name="email"
          required
          placeholder="you@example.com"
          className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-70"
        >
          {status === "loading" ? "Sending..." : "Send checklist"}
        </button>
      </form>
      {message ? (
        <p className={`mt-3 text-sm ${status === "error" ? "text-red-500" : "text-muted-foreground"}`}>
          {message}
        </p>
      ) : null}
    </section>
  );
}

"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ManageBillingButton() {
  const [loading, setLoading] = useState(false);

  async function handleBilling() {
    setLoading(true);

    try {
      const res = await fetch("/api/stripe/create-portal-session", { method: "POST" });
      const data = await res.json();

      if (data.url) {
        window.location.href = data.url;
        return;
      }

      throw new Error(data.error || "Unable to open billing portal");
    } catch {
      setLoading(false);
    }
  }

  return (
    <Button onClick={() => void handleBilling()} disabled={loading}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Manage payment methods"}
    </Button>
  );
}

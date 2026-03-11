"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Youtube, Music2, Loader2 } from "lucide-react";

export default function SettingsPage() {
  const [portalLoading, setPortalLoading] = useState(false);

  async function handleManageSubscription() {
    setPortalLoading(true);
    try {
      const res = await fetch("/api/stripe/create-portal-session", {
        method: "POST",
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } finally {
      setPortalLoading(false);
    }
  }

  return (
    <div className="container max-w-2xl px-4 py-8 md:px-6">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
        Settings
      </h1>
      <p className="mt-1 text-muted-foreground">
        Manage your subscription and connected accounts.
      </p>

      {/* Subscription */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Subscription</CardTitle>
          <CardDescription>
            Manage your plan, billing, and payment method.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            onClick={handleManageSubscription}
            disabled={portalLoading}
            className="min-h-[44px]"
          >
            {portalLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Manage subscription
          </Button>
        </CardContent>
      </Card>

      {/* Connected accounts */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Connected accounts</CardTitle>
          <CardDescription>
            Connect your YouTube and TikTok accounts to publish videos directly.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <Youtube className="h-8 w-8 text-red-600" />
              <div>
                <p className="font-medium">YouTube</p>
                <p className="text-sm text-muted-foreground">
                  Not connected
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm">
              Connect
            </Button>
          </div>
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <Music2 className="h-8 w-8 text-foreground" />
              <div>
                <p className="font-medium">TikTok</p>
                <p className="text-sm text-muted-foreground">
                  Not connected
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm">
              Connect
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

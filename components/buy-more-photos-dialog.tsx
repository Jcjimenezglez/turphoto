"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Shield } from "lucide-react";
import { BuyMorePhotosForm } from "@/components/buy-more-photos-form";

export function BuyMorePhotosDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Buy more photos</DialogTitle>
        </DialogHeader>
        <Card className="mt-4">
          <CardContent className="pt-6">
            <BuyMorePhotosForm
              title="Buy more photos"
              description="Same packages as pricing — $29.99 gets 35 photos, just like Casual host."
              compact
            />
          </CardContent>
        </Card>
        <div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
          <Shield className="h-4 w-4 shrink-0 text-emerald-500" />
          <span className="text-sm text-muted-foreground">Credits apply to finished edits</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}

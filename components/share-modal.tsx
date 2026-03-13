"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Copy, Mail, MessageCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type ShareModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shareUrl: string | null;
};

export function ShareModal({ open, onOpenChange, shareUrl }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!shareUrl) return;
    navigator.clipboard?.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setCopied(false);
        }
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="w-[calc(100vw-2rem)] max-w-md border border-border" showCloseButton>
        {typeof document !== "undefined" &&
          copied &&
          createPortal(
            <div
              className="fixed left-1/2 top-4 -translate-x-1/2 z-[9999] whitespace-nowrap rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-medium text-black shadow-lg ring-1 ring-foreground/10 animate-in fade-in-0 slide-in-from-top-2 duration-200"
              role="status"
            >
              Link copied successfully!
            </div>,
            document.body
          )}
        <DialogHeader>
          <DialogTitle>Share results</DialogTitle>
          <DialogDescription>
            Share your enhanced car photos with this link.
          </DialogDescription>
        </DialogHeader>
        {shareUrl && (
          <div className="flex flex-col gap-4">
            <div className="flex gap-2">
              <Input
                readOnly
                value={shareUrl}
                className="flex-1 font-mono text-xs truncate"
                tabIndex={-1}
                onClick={(e) => (e.target as HTMLInputElement).select()}
              />
              <Button
                variant="outline"
                size="icon"
                className="shrink-0"
                onClick={handleCopy}
                aria-label="Copy link"
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium text-muted-foreground">Share via</p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent("Check out my enhanced car photos! " + shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-[12px] border border-border bg-[#25D366]/10 px-4 py-2.5 text-sm font-medium text-[#25D366] hover:bg-[#25D366]/20 transition-colors"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  WhatsApp
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent("Check out my enhanced car photos!")}&url=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-[12px] border border-border bg-foreground/5 px-4 py-2.5 text-sm font-medium text-foreground hover:bg-foreground/10 transition-colors"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                  X
                </a>
                <a
                  href={`mailto:?subject=${encodeURIComponent("TurPhoto - Check out my enhanced car photos")}&body=${encodeURIComponent("Check out my enhanced car photos!\n\n" + shareUrl)}`}
                  className="inline-flex items-center justify-center gap-2 rounded-[12px] border border-border bg-muted/50 px-4 py-2.5 text-sm font-medium hover:bg-muted transition-colors"
                >
                  <Mail className="h-5 w-5" />
                  Email
                </a>
                <a
                  href={`sms:?body=${encodeURIComponent("Check out my enhanced car photos! " + shareUrl)}`}
                  className="inline-flex items-center justify-center gap-2 rounded-[12px] border border-border bg-[#0A84FF]/10 px-4 py-2.5 text-sm font-medium text-[#0A84FF] hover:bg-[#0A84FF]/20 transition-colors"
                >
                  <MessageCircle className="h-5 w-5" />
                  iMessage
                </a>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

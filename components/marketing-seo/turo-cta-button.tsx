import { ExternalLink } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";

export function turoCtaLabel(name: string): string {
  return `See ${name} on Turo`;
}

type TuroCtaButtonProps = {
  name: string;
  href: string;
  className?: string;
  size?: "default" | "sm" | "lg";
};

export function TuroCtaButton({
  name,
  href,
  className,
  size = "default",
}: TuroCtaButtonProps) {
  const label = turoCtaLabel(name);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        buttonVariants({ variant: "default", size }),
        "h-10 rounded-full px-4",
        className
      )}
    >
      {label}
      <ExternalLink className="h-4 w-4" aria-hidden />
    </a>
  );
}

import { ToolShell } from "@/components/tool-shell";

export default function ToolLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ToolShell>{children}</ToolShell>;
}

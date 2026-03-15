import { ClerkProvider } from "@clerk/nextjs";
import { ToolShell } from "@/components/tool-shell";
import { AddPhotosTrigger } from "@/components/add-photos-trigger";
import { AddPhotosProvider } from "@/contexts/add-photos-context";
import { ToolHeaderProvider } from "@/contexts/tool-header-context";

export default function ToolLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider signInForceRedirectUrl="/home" signUpForceRedirectUrl="/pricing">
      <AddPhotosProvider>
        <ToolHeaderProvider>
          <AddPhotosTrigger />
          <ToolShell>{children}</ToolShell>
        </ToolHeaderProvider>
      </AddPhotosProvider>
    </ClerkProvider>
  );
}

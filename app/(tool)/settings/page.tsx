import { requireToolPageAccess } from "@/lib/tool-access";

export default async function SettingsPage() {
  await requireToolPageAccess();
  return (
    <div className="flex flex-1 flex-col min-h-0">
      <div className="px-4 py-4 sm:px-6 border-b border-border/60">
        <h1 className="text-lg font-semibold text-foreground">Settings</h1>
        <p className="text-sm text-foreground mt-0.5">
          Manage your account and preferences.
        </p>
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {/* Empty for now */}
      </div>
    </div>
  );
}

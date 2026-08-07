export type AppWorkflowPreset = "sell" | "dealer" | "quick";

export function buildSignUpHref(options?: {
  preset?: AppWorkflowPreset;
  tool?: string;
  redirectUrl?: string;
}): string {
  const params = new URLSearchParams();
  if (options?.preset) params.set("preset", options.preset);
  if (options?.tool) params.set("tool", options.tool);
  if (options?.redirectUrl) params.set("redirect_url", options.redirectUrl);
  const query = params.toString();
  return query ? `/sign-up?${query}` : "/sign-up";
}

export function buildAppEntryHref(
  preset: AppWorkflowPreset,
  isSignedIn: boolean
): string {
  if (isSignedIn) return `/home?preset=${preset}`;
  return `/pricing?preset=${preset}`;
}

export function buildToolAppEntryHref(toolSlug: string, isSignedIn: boolean): string {
  if (isSignedIn) return `/home?tool=${encodeURIComponent(toolSlug)}`;
  return buildSignUpHref({
    tool: toolSlug,
    redirectUrl: `/home?tool=${encodeURIComponent(toolSlug)}`,
  });
}

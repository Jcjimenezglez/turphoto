export type ToolMeUser = {
  credits?: number;
  hasAccess?: boolean;
  hasPaidEntitlement?: boolean;
};

export type ToolMeResponse = {
  user?: ToolMeUser | null;
};

let inflight: Promise<ToolMeResponse> | null = null;
let cached: { at: number; data: ToolMeResponse } | null = null;

const TOOL_ME_TTL_MS = 15_000;

export function hydrateToolMe(data: ToolMeResponse) {
  cached = { at: Date.now(), data };
}

export function seedToolMeFromUser(user?: ToolMeUser | null) {
  if (typeof user?.credits !== "number") return;
  hydrateToolMe({
    user: {
      credits: user.credits,
      hasAccess: user.hasAccess,
      hasPaidEntitlement: user.hasPaidEntitlement,
    },
  });
}

export function getCachedToolMe(): ToolMeResponse | null {
  if (!cached || Date.now() - cached.at >= TOOL_ME_TTL_MS) return null;
  return cached.data;
}

export function fetchToolMe(options?: { force?: boolean }): Promise<ToolMeResponse> {
  const force = Boolean(options?.force);
  if (!force && cached && Date.now() - cached.at < TOOL_ME_TTL_MS) {
    return Promise.resolve(cached.data);
  }
  if (!force && inflight) return inflight;

  inflight = fetch("/api/me", { cache: "no-store" })
    .then(async (res) => {
      const data = (await res.json().catch(() => ({}))) as ToolMeResponse;
      if (!res.ok) throw new Error("Failed to load account");
      cached = { at: Date.now(), data };
      return data;
    })
    .finally(() => {
      inflight = null;
    });

  return inflight;
}

export function clearToolMeCache() {
  cached = null;
  inflight = null;
}

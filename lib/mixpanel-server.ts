import "server-only";

import Mixpanel from "mixpanel";

let client: ReturnType<typeof Mixpanel.init> | null = null;

export function getMixpanel(): ReturnType<typeof Mixpanel.init> | null {
  const token = process.env.MIXPANEL_TOKEN?.trim();
  if (!token) return null;
  if (!client) {
    client = Mixpanel.init(token);
  }
  return client;
}

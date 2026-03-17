import "server-only";

import { fal } from "@fal-ai/client";

let configured = false;

export function configureFalServer() {
  if (configured) return fal;

  const falKey = process.env.FAL_KEY;
  if (!falKey) {
    throw new Error("FAL_KEY not set. Add it to your environment.");
  }

  fal.config({ credentials: falKey });
  configured = true;
  return fal;
}

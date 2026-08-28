import { redirect } from "next/navigation";

/** Fallback if the Next redirect in `next.config.ts` is skipped. */
export default function GarageRedirectPage() {
  redirect("/photos");
}

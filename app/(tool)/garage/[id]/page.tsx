import { redirect } from "next/navigation";
import { sessionPath } from "@/lib/session-url";

type Props = { params: Promise<{ id: string }> };

/** Legacy car viewer URL — cars open as `/c/[id]` like sessions. */
export default async function GarageCarRedirectPage({ params }: Props) {
  const { id } = await params;
  if (!id) redirect("/garage");
  redirect(sessionPath(id));
}

import { redirect } from "next/navigation";
import { sessionPath } from "@/lib/session-url";

type Props = { params: Promise<{ id: string }> };

export default async function LegacyHistoryDetailPage({ params }: Props) {
  const { id } = await params;
  if (!id) redirect("/uploads");
  redirect(sessionPath(id));
}

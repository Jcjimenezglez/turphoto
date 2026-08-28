import { redirect } from "next/navigation";
import { requireToolPageAccess } from "@/lib/tool-access";

type Props = { params: Promise<{ id: string }> };

export default async function GarageCarRedirectPage({ params }: Props) {
  await requireToolPageAccess();
  const { id } = await params;
  if (!id) redirect("/photos");
  redirect(`/photos?folder=${encodeURIComponent(id)}`);
}

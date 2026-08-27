import { redirect } from "next/navigation";
import { GarageCarView } from "@/components/garage-car-view";
import { requireToolPageAccess } from "@/lib/tool-access";

type Props = { params: Promise<{ id: string }> };

export default async function GarageCarPage({ params }: Props) {
  await requireToolPageAccess();
  const { id } = await params;
  if (!id) redirect("/garage");

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <GarageCarView id={id} />
    </div>
  );
}

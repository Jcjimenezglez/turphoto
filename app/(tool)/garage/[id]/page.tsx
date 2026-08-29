import { redirect } from "next/navigation";
import { PhotosSectionPage } from "../../photos-section";

type Props = { params: Promise<{ id: string }> };

export default async function GarageFolderPage({ params }: Props) {
  const { id } = await params;
  if (!id) redirect("/garage");
  return <PhotosSectionPage section="garage" folderId={id} />;
}

import { redirect } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

/** Fallback if the Next redirect in `next.config.ts` is skipped. */
export default async function GarageCarRedirectPage({ params }: Props) {
  const { id } = await params;
  if (!id) redirect("/photos");
  redirect(`/photos?folder=${encodeURIComponent(id)}`);
}

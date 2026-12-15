import { redirect } from "next/navigation";

export default async function WrapLookup({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim();
  if (!query) redirect("/");
  redirect(`/wrap/${encodeURIComponent(query)}`);
}

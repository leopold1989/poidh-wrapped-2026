import type { Metadata } from "next";
import { SearchForm } from "@/components/SearchForm";
import { WrapReport } from "@/components/WrapReport";
import { formatEth } from "@/lib/format";
import { getOrigin } from "@/lib/origin";
import { getWrap } from "@/lib/wrap";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ query: string }>;
}): Promise<Metadata> {
  const { query } = await params;
  const decoded = decodeURIComponent(query);
  const result = await getWrap(decoded);
  if (!result.ok) {
    return { title: "Lookup", description: result.message };
  }
  const wrap = result.wrap;
  const title = `${wrap.displayName} in 2026`;
  const description = `${wrap.created} bounties created, ${wrap.funded} funded, ${wrap.claims} claims, ${wrap.won} won. ${formatEth(wrap.ethInWei)} ETH put in and ${formatEth(wrap.ethEarnedWei)} ETH earned on poidh.`;
  const origin = await getOrigin();
  const image = `/card/${wrap.address}/landscape`;
  return {
    title,
    description,
    openGraph: {
      title: `${wrap.displayName} · poidh Wrapped 2026`,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: `${wrap.displayName} poidh Wrapped 2026` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${wrap.displayName} · poidh Wrapped 2026`,
      description,
      images: [image],
    },
    other: {
      "fc:frame": "vNext",
      "fc:frame:image": `${origin}${image}`,
      "fc:frame:image:aspect_ratio": "1.91:1",
    },
  };
}

export default async function WrapPage({ params }: { params: Promise<{ query: string }> }) {
  const { query } = await params;
  const decoded = decodeURIComponent(query);
  const result = await getWrap(decoded);
  if (!result.ok) {
    return (
      <main className="hero">
        <p className="kicker">Lookup</p>
        <h1>{result.code === "upstream" ? "Feed unavailable" : "Try that again"}</h1>
        <p className="lead">{result.message}</p>
        <SearchForm initial={decoded} />
      </main>
    );
  }
  return <WrapReport wrap={result.wrap} />;
}

import { OG_SIZE } from "@/lib/og";
import { productOG } from "@/lib/og-pages";
import { PRODUCTS } from "@/lib/products";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "買點 Buy Timing product verdict";
export const revalidate = 86400;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return productOG((await params).slug, "en");
}

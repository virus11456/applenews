import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/lib/products";

export const revalidate = 86400;

const BASE = "https://applenews.me";

// 中英兩版都列入，並互相標示對應語言（hreflang）
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: { path: string; priority: number }[] = [
    { path: "/", priority: 1 },
    { path: "/updates", priority: 0.9 },
    ...PRODUCTS.map((p) => ({ path: `/product/${p.slug}`, priority: 0.8 })),
  ];
  const en = (path: string) => (path === "/" ? "/en" : `/en${path}`);
  return pages.flatMap(({ path, priority }) => {
    const languages = { "zh-Hant": `${BASE}${path}`, en: `${BASE}${en(path)}` };
    return [
      { url: `${BASE}${path}`, lastModified: now, changeFrequency: "daily" as const, priority, alternates: { languages } },
      { url: `${BASE}${en(path)}`, lastModified: now, changeFrequency: "daily" as const, priority: priority * 0.9, alternates: { languages } },
    ];
  });
}

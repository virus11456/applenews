import { OG_SIZE } from "@/lib/og";
import { homeOG } from "@/lib/og-pages";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "買點：Apple 全系列購買時機";
export const revalidate = 86400;

export default function Image() {
  return homeOG("zh");
}

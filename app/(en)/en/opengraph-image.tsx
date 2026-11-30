import { OG_SIZE } from "@/lib/og";
import { homeOG } from "@/lib/og-pages";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "買點 Buy Timing: when to buy Apple products in Taiwan";
export const revalidate = 86400;

export default function Image() {
  return homeOG("en");
}

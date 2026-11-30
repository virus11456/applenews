import { HomePage } from "@/components/pages/HomePage";

export const revalidate = 3600; // 每小時重算天數與判定

export default function Page() {
  return <HomePage locale="en" />;
}

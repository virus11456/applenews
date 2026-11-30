import { UpdatesPage, updatesMetadata } from "@/components/pages/UpdatesPage";

export const revalidate = 3600;
export const metadata = updatesMetadata("zh");

export default function Page() {
  return <UpdatesPage locale="zh" />;
}

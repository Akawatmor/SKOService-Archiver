import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function RootPage() {
  const headerList = await headers();
  const preferred = headerList.get("accept-language")?.toLowerCase() ?? "en";
  const locale = preferred.includes("th") ? "th" : "en";

  redirect(`/${locale}`);
}

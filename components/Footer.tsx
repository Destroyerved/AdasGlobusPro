import FooterClient from "@/components/FooterClient";
import { getSettings } from "@/lib/settings";

export default async function Footer({ newYear }: { newYear: number | null }) {
  const settings = await getSettings();

  return <FooterClient overridePhone={settings.phone} newYear={newYear} />;
}

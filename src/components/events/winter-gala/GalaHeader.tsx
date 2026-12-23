import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { LocaleSwitcher } from "@/components/layout/LocaleSwitcher";
import { Link } from "@/i18n/navigation";

export async function GalaHeader() {
  const t = await getTranslations("winterGala");
  return (
    <header className="wg-header">
      <Link href="/" aria-label={t("home")}>
        <Image src="/images/logo-white_2.webp" width={160} height={94} alt="A&J Real Estate Group" loading="eager" />
      </Link>
      <LocaleSwitcher />
    </header>
  );
}

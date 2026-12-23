"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Gift, Images, Play } from "lucide-react";
import { Link } from "@/i18n/navigation";

const HOME = "/events/winter-gala";
const items = [
  { id: "video", icon: Play },
  { id: "photos", icon: Images },
  { id: "gift", icon: Gift },
] as const;

// The page is long, so the dock cuts straight to the section and lets it fade
// in, instead of racing through every scene on the way.
function cutTo(event: React.MouseEvent, id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  event.preventDefault();
  section.scrollIntoView({ block: "start", behavior: "instant" });
  window.history.replaceState(window.history.state, "", `#${id}`);
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    section.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 420, easing: "ease-out" });
  }
}

// Thumb-reach navigation: the three things people come for, always one tap away.
export function GalaDock({ page = "home", showGift }: { page?: "home" | "photos"; showGift: boolean }) {
  const t = useTranslations("winterGala.dock");
  const [active, setActive] = useState<string>(page === "photos" ? "photos" : "");

  useEffect(() => {
    if (page !== "home") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
          else setActive((value) => (value === entry.target.id ? "" : value));
        }
      },
      { rootMargin: "-45% 0px -50%" },
    );
    for (const { id } of items) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [page]);

  return (
    <nav className="wg-dock" aria-label={t("label")}>
      {items.filter(({ id }) => id !== "gift" || showGift).map(({ id, icon: Icon }) => {
        const content = <><Icon size={18} aria-hidden="true" />{t(id)}</>;
        const current = active === id ? "true" : undefined;
        return page === "home"
          ? <a key={id} href={`#${id}`} aria-current={current} onClick={(event) => cutTo(event, id)}>{content}</a>
          : <Link key={id} href={id === "photos" ? `${HOME}/photos` : `${HOME}#${id}`} aria-current={current}>{content}</Link>;
      })}
    </nav>
  );
}

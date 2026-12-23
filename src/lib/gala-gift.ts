// Gift cards live entirely in the link. Names travel after the "#", which the
// browser never sends to a server: they are not logged, stored or indexed.
export const giftStyles = ["night", "frost", "plaid"] as const;
export type GiftStyle = (typeof giftStyles)[number];
export const giftNotes = ["dream", "love", "start"] as const;
export type GiftNote = (typeof giftNotes)[number];
export type Gift = { to: string; from: string; note: GiftNote; style: GiftStyle };

export const NAME_MAX = 28;

// Names are printed on a branded card, so links and markup are stripped out.
export function cleanName(value: string) {
  return value
    .replace(/[\u0000-\u001f\u007f<>{}[\]\\|/@:#]+/g, " ")
    .replace(/\s+/g, " ")
    .trimStart()
    .slice(0, NAME_MAX);
}

const pick = <T extends string>(options: readonly T[], value: string | null) =>
  options.find((option) => option === value) ?? options[0];

export function giftHash(gift: Gift) {
  const params = new URLSearchParams();
  const to = cleanName(gift.to).trim();
  const from = cleanName(gift.from).trim();
  if (to) params.set("to", to);
  if (from) params.set("from", from);
  params.set("note", gift.note);
  params.set("card", gift.style);
  return `#${params.toString()}`;
}

export function parseGift(hash: string): Gift {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  return {
    to: cleanName(params.get("to") ?? "").trim(),
    from: cleanName(params.get("from") ?? "").trim(),
    note: pick(giftNotes, params.get("note")),
    style: pick(giftStyles, params.get("card")),
  };
}

export const whatsappShare = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
export const emailShare = (subject: string, body: string) =>
  `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

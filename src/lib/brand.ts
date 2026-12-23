/**
 * A&J Real Estate Group — brand contact details (single source of truth).
 * The footer of the live site has a typo in the email (adrisofi…); the correct
 * address is used here.
 */
export const brand = {
  phoneDisplay: "(407) 715-9052",
  phoneHref: "tel:+14077159052",
  whatsappHref: "https://wa.me/message/QNHEYQ2V2MVLE1",
  emailDisplay: "adrysofirealestate@gmail.com",
  emailHref: "mailto:adrysofirealestate@gmail.com",
  instagramHandle: "@adrysofi_realestate",
  instagramHref: "https://instagram.com/adrysofi_realestate",
  facebookHref: "https://facebook.com/adryrealestate",
  /**
   * One brokerage name for every lead magnet. `legalName` stays null until the
   * exact legal name is confirmed — pages show `displayName` meanwhile.
   */
  brokerage: {
    legalName: null as string | null,
    displayName: "A&J Real Estate Group",
  },
  googleMapsUrl: "https://share.google/nIJD0LiznYYfeFsVb",
  /** Opens the "write a review" form directly. */
  googleReviewUrl: "https://g.page/r/CbyyXyc2B2OeEAE/review",
} as const;

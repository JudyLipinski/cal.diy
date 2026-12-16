// Karmoxie fork: this one Cal.com instance serves several businesses. The instance-wide
// APP_NAME ("Desk Ready") must not show on another business's booking pages, so pages owned
// by these usernames use the business's own name and policy links instead.
export type KarmoxieBrand = { name: string; termsUrl: string; privacyUrl: string };

export const KARMOXIE_BRANDS: Record<string, KarmoxieBrand> = {
  afterburner: {
    name: "Afterburner Farm",
    termsUrl: "https://afterburnerfarm.com/terms-and-conditions/",
    privacyUrl: "https://afterburnerfarm.com/privacy-policy/",
  },
};

/** Brand for a username, or for the first segment of a booking-page path like "/afterburner/reiki". */
export const getKarmoxieBrand = (usernameOrPath?: string | null): KarmoxieBrand | undefined => {
  if (!usernameOrPath) return undefined;
  const key = usernameOrPath.replace(/^\/+/, "").split(/[/?#]/)[0].toLowerCase();
  return Object.prototype.hasOwnProperty.call(KARMOXIE_BRANDS, key) ? KARMOXIE_BRANDS[key] : undefined;
};

export const REFERRAL_CODE_LENGTH = 8;
export const REFERRAL_CREDITS_CAP = 500;
export const REFERRAL_COOKIE_NAME = "shoturo_ref";
export const REFERRAL_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function randomReferralCode(
  length: number = REFERRAL_CODE_LENGTH,
  random: () => number = Math.random
) {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)];
  }
  return out;
}

export function normalizeReferralCode(value: string | null | undefined) {
  if (!value) return null;
  const trimmed = value.trim().toUpperCase();
  if (trimmed.length !== REFERRAL_CODE_LENGTH) return null;
  if (!/^[A-Z0-9]+$/.test(trimmed)) return null;
  return trimmed;
}

export function buildReferralLink(siteUrl: string, code: string) {
  const base = siteUrl.replace(/\/$/, "");
  return `${base}/?ref=${code}`;
}

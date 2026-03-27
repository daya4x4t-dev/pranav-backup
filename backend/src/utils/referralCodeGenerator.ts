import User from "../models/User";
import { randomInt } from "crypto";

const REFERRAL_CODE_LENGTH = 8;
const REFERRAL_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const REFERRAL_CODE_REGEX = new RegExp(`^[${REFERRAL_CODE_CHARS}]{${REFERRAL_CODE_LENGTH}}$`);

export function normalizeReferralCode(code?: string): string {
  return (code || "").toUpperCase().trim();
}

export function generateReferralCode(): string {
  let code = "";
  for (let i = 0; i < REFERRAL_CODE_LENGTH; i++) {
    code += REFERRAL_CODE_CHARS.charAt(
      randomInt(REFERRAL_CODE_CHARS.length)
    );
  }
  return code;
}

export async function generateUniqueReferralCode(): Promise<string> {
  let attempts = 0;
  const maxAttempts = 10;

  while (attempts < maxAttempts) {
    const code = generateReferralCode();
    const existing = await User.exists({ myReferralCode: code });
    if (!existing) {
      return code;
    }
    attempts++;
  }

  throw new Error("Failed to generate unique referral code");
}

export function isValidReferralCode(code: string): boolean {
  return REFERRAL_CODE_REGEX.test(normalizeReferralCode(code));
}

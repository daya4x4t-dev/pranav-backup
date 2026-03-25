import User from "../models/User";
import { randomInt } from "crypto";

const REFERRAL_CODE_LENGTH = 8;
const REFERRAL_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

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
  let code = generateReferralCode();
  let attempts = 0;
  const maxAttempts = 10;

  while (attempts < maxAttempts) {
    const existing = await User.findOne({ myReferralCode: code });
    if (!existing) {
      return code;
    }
    code = generateReferralCode();
    attempts++;
  }

  throw new Error("Failed to generate unique referral code");
}

export function isValidReferralCode(code: string): boolean {
  if (!code || typeof code !== "string") return false;
  if (code.length !== REFERRAL_CODE_LENGTH) return false;
  return new RegExp(`^[${REFERRAL_CODE_CHARS}]+$`).test(code);
}

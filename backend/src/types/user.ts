import { Types } from "mongoose";

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  referralCode?: string;
}

export interface AuthResponse {
  message: string;
  user: {
    userId: string;
    name: string;
    email: string;
    role: "admin" | "user";
    myReferralCode?: string;
    referredBy?: string;
  };
}

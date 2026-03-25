export interface User {
  userId: string;
  email: string;
  name: string;
  role: "admin" | "user";
  myReferralCode?: string;
  referredBy?: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  referralCode?: string;
}

export interface SignupResponse {
  message: string;
  user: User;
}

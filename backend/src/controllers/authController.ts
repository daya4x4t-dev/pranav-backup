import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User";
import {
  generateUniqueReferralCode,
  isValidReferralCode,
  normalizeReferralCode,
} from "../utils/referralCodeGenerator";
import { SignupRequest, AuthResponse } from "../types/user";
import { Types } from "mongoose";

const SALT_ROUNDS = 12;

export async function signup(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name, email, password, referralCode }: SignupRequest = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ message: "Name, email, and password are required" });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ message: "Password must be at least 6 characters" });
      return;
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(409).json({ message: "Email already registered" });
      return;
    }

    let referredByUserId: Types.ObjectId | undefined;
    if (referralCode) {
      const normalizedCode = normalizeReferralCode(referralCode);
      if (!isValidReferralCode(normalizedCode)) {
        res.status(400).json({ message: "Invalid referral code format" });
        return;
      }

      const referrer = await User.findOne(
        { myReferralCode: normalizedCode },
        { _id: 1 }
      ).lean();
      if (!referrer) {
        res.status(400).json({ message: "Referral code does not exist" });
        return;
      }

      referredByUserId = referrer._id;
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const myReferralCode = await generateUniqueReferralCode();

    const user = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      myReferralCode,
      referredBy: referredByUserId,
    });

    await user.save();

    const response: AuthResponse = {
      message: "Account created successfully",
      user: {
        userId: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        myReferralCode: user.myReferralCode,
        referredBy: user.referredBy?.toString(),
      },
    };

    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: "Email and password are required" });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password"
    );

    if (!user) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }

    const response: AuthResponse = {
      message: "Login successful",
      user: {
        userId: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        myReferralCode: user.myReferralCode,
        referredBy: user.referredBy?.toString(),
      },
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
}

export async function getMe(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = (req as any).userId;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.json({
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      myReferralCode: user.myReferralCode,
      referredBy: user.referredBy?.toString(),
    });
  } catch (error) {
    next(error);
  }
}

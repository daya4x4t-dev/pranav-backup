import { Request, Response, NextFunction } from "express";

export interface AuthRequest extends Request {
  userId?: string;
}

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const userId = req.headers["x-user-id"] as string;

  if (!userId) {
    res.status(401).json({ message: "Unauthorized: Missing user ID" });
    return;
  }

  (req as AuthRequest).userId = userId;
  next();
}

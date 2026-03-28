import { Request, Response, NextFunction } from "express";
import { errors } from "../utils/errors";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const userId = req.headers["x-user-id"] as string;

  if (!userId) {
    return res.status(401).json({ error: errors.UNAUTHORIZED.message });
  }

  req.userId = userId;
  next();
};

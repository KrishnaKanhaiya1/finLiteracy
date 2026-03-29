import { Request, Response, NextFunction } from 'express';
import { extractToken, verifyToken, AuthPayload } from '../utils/jwt.js';

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    let tokenStr = req.headers.authorization;
    if (!tokenStr && req.query.token) {
      tokenStr = `Bearer ${req.query.token as string}`;
    }
    const token = extractToken(tokenStr);
    const payload = verifyToken(token);
    req.user = payload;
    next();
  } catch (error: any) {
    return res.status(401).json({
      success: false,
      error: error.message || 'Unauthorized',
    });
  }
}

export function adminMiddleware(req: Request, res: Response, next: NextFunction) {
  if (!req.user?.isAdmin) {
    return res.status(403).json({
      success: false,
      error: 'Forbidden - Admin access required',
    });
  }
  next();
}

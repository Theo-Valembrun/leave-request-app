// ============================================================================
// AUTHENTICATION MIDDLEWARE
// JWT token verification
// ============================================================================

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secure-secret-change-in-production';

export interface JWTPayload {
  userId: string;
  matricule: string;
  email: string;
  role: string;
  mustChangePassword: boolean;
}

export interface AuthRequest extends Request {
  user?: JWTPayload;
}

/**
 * Middleware to verify JWT token
 */
export function authenticateToken(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    res.status(401).json({
      success: false,
      error: {
        code: 'NO_TOKEN',
        messageEn: 'Authentication required',
        messageFr: 'Authentification requise',
      },
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        messageEn: 'Invalid or expired token',
        messageFr: 'Token invalide ou expiré',
      },
    });
  }
}

/**
 * Middleware to check if user has required role
 */
export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          messageEn: 'You do not have permission to access this resource',
          messageFr: 'Vous n\'avez pas la permission d\'accéder à cette ressource',
        },
      });
      return;
    }

    next();
  };
}

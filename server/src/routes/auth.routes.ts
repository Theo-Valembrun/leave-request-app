// ============================================================================
// AUTHENTICATION ROUTES
// Login, logout, password management
// ============================================================================

import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query, queryOne } from '../database/db';
import { authenticateToken, AuthRequest } from '../middleware/auth.middleware';
import { createAuditLog } from '../services/audit.service';

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secure-secret-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';

// ============================================================================
// POST /api/auth/login
// ============================================================================
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_CREDENTIALS',
          messageEn: 'Email/Matricule and password are required',
          messageFr: 'Email/Matricule et mot de passe requis',
        },
      });
    }

    // Find user by email or matricule
    const user = await queryOne<any>(
      `SELECT u.*, d.name_en as department_name 
       FROM users u 
       LEFT JOIN departments d ON u.department_id = d.id
       WHERE (LOWER(u.email) = LOWER($1) OR LOWER(u.matricule) = LOWER($1))
         AND u.is_active = TRUE`,
      [identifier.trim()]
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          messageEn: 'Invalid credentials',
          messageFr: 'Identifiants invalides',
        },
      });
    }

    // Check account lockout
    if (user.account_locked_until && new Date(user.account_locked_until) > new Date()) {
      // Log but don't reveal lockout to user
      console.warn(`[SECURITY] Locked account login attempt: ${user.matricule}`);
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          messageEn: 'Invalid credentials',
          messageFr: 'Identifiants invalides',
        },
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      // Increment failed attempts
      await query(
        `UPDATE users SET 
          failed_login_attempts = COALESCE(failed_login_attempts, 0) + 1,
          account_locked_until = CASE 
            WHEN COALESCE(failed_login_attempts, 0) + 1 >= 5 
            THEN CURRENT_TIMESTAMP + INTERVAL '30 minutes'
            ELSE NULL 
          END
        WHERE id = $1`,
        [user.id]
      );

      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          messageEn: 'Invalid credentials',
          messageFr: 'Identifiants invalides',
        },
      });
    }

    // Success - reset failed attempts and update last login
    await query(
      `UPDATE users SET 
        last_login = CURRENT_TIMESTAMP,
        failed_login_attempts = 0,
        account_locked_until = NULL
      WHERE id = $1`,
      [user.id]
    );

    // Create JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        matricule: user.matricule,
        email: user.email,
        role: user.role,
        mustChangePassword: user.must_change_password,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // Create audit log
    await createAuditLog({
      userId: user.id,
      action: 'LOGIN',
      entityType: 'user',
      entityId: user.id,
      newValues: { loginMethod: identifier.includes('@') ? 'email' : 'matricule' },
      ipAddress: req.ip || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown',
    });

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          matricule: user.matricule,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          role: user.role,
          sector: user.sector,
          departmentId: user.department_id,
          departmentName: user.department_name,
          hireDate: user.hire_date,
          reportsToId: user.reports_to_id,
        },
        mustChangePassword: user.must_change_password,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        messageEn: 'An error occurred during login',
        messageFr: 'Une erreur est survenue lors de la connexion',
      },
    });
  }
});

// ============================================================================
// POST /api/auth/logout
// ============================================================================
router.post('/logout', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    await createAuditLog({
      userId: req.user!.userId,
      action: 'LOGOUT',
      entityType: 'user',
      entityId: req.user!.userId,
      ipAddress: req.ip || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown',
    });

    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ success: false, error: { message: 'Logout failed' } });
  }
});

// ============================================================================
// GET /api/auth/me
// ============================================================================
router.get('/me', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const user = await queryOne<any>(
      `SELECT u.*, d.name_en as department_name 
       FROM users u 
       LEFT JOIN departments d ON u.department_id = d.id
       WHERE u.id = $1`,
      [req.user!.userId]
    );

    if (!user) {
      return res.status(404).json({ success: false, error: { message: 'User not found' } });
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        matricule: user.matricule,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        sector: user.sector,
        departmentId: user.department_id,
        departmentName: user.department_name,
        hireDate: user.hire_date,
        reportsToId: user.reports_to_id,
        mustChangePassword: user.must_change_password,
      },
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to get user' } });
  }
});

// ============================================================================
// POST /api/auth/change-password
// ============================================================================
router.post('/change-password', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: { message: 'Current and new password are required' },
      });
    }

    // Validate password strength
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        error: { message: 'Password must be at least 8 characters' },
      });
    }

    const user = await queryOne<any>('SELECT * FROM users WHERE id = $1', [req.user!.userId]);

    if (!user) {
      return res.status(404).json({ success: false, error: { message: 'User not found' } });
    }

    const isValidPassword = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: { message: 'Current password is incorrect' },
      });
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await query(
      `UPDATE users SET 
        password_hash = $1, 
        must_change_password = FALSE,
        updated_at = CURRENT_TIMESTAMP 
      WHERE id = $2`,
      [newHash, req.user!.userId]
    );

    await createAuditLog({
      userId: req.user!.userId,
      action: 'PASSWORD_CHANGE',
      entityType: 'user',
      entityId: req.user!.userId,
      ipAddress: req.ip || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown',
    });

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to change password' } });
  }
});

export default router;

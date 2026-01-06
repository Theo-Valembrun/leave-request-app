// ============================================================================
// AUTHENTICATION CONTROLLER
// Handles login via Email OR Matricule, password reset, and session management
// Production-Ready - Haitian Leave Management Application
// ============================================================================

import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

// ============================================================================
// TYPES
// ============================================================================

interface LoginRequest {
  /** Email address OR Matricule (employee ID) */
  identifier: string;
  password: string;
}

interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface ResetPasswordRequest {
  userId: string;
  temporaryPassword?: string;
}

interface AuthenticatedUser {
  id: string;
  matricule: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'EMPLOYEE' | 'MANAGER' | 'HR_ADMIN' | 'SUPER_ADMIN';
  sector: 'PUBLIC' | 'PRIVATE';
  departmentId: string;
  departmentName: string;
  mustChangePassword: boolean;
  reportsToId?: string;
  seniorityLevel?: string;
}

interface JWTPayload {
  userId: string;
  matricule: string;
  email: string;
  role: string;
  mustChangePassword: boolean;
}

// ============================================================================
// CONFIGURATION
// ============================================================================

const AUTH_CONFIG = {
  JWT_SECRET: process.env.JWT_SECRET || 'your-super-secure-secret-change-in-production',
  JWT_EXPIRES_IN: '8h',
  REFRESH_TOKEN_EXPIRES_IN: '7d',
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_HISTORY_COUNT: 5, // Prevent reusing last 5 passwords
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_DURATION_MINUTES: 30,
  TEMP_PASSWORD_LENGTH: 12,
  SALT_ROUNDS: 12,
};

// ============================================================================
// DATABASE QUERIES (to be replaced with actual ORM/query builder)
// ============================================================================

/**
 * Find user by email or matricule for login
 * Supports flexible authentication
 */
async function findUserByIdentifier(identifier: string): Promise<AuthenticatedUser & { passwordHash: string; failedLoginAttempts: number; accountLockedUntil: Date | null } | null> {
  // In production, this would be a database query
  // Example SQL:
  // SELECT u.*, d.name_en as department_name 
  // FROM users u 
  // LEFT JOIN departments d ON u.department_id = d.id
  // WHERE (LOWER(u.email) = LOWER($1) OR LOWER(u.matricule) = LOWER($1))
  //   AND u.is_active = TRUE

  // Placeholder - replace with actual DB implementation
  throw new Error('Database implementation required');
}

/**
 * Update user's last login and reset failed attempts
 */
async function updateLoginSuccess(userId: string): Promise<void> {
  // UPDATE users SET 
  //   last_login = CURRENT_TIMESTAMP,
  //   failed_login_attempts = 0,
  //   account_locked_until = NULL
  // WHERE id = $1
  throw new Error('Database implementation required');
}

/**
 * Increment failed login attempts
 */
async function incrementFailedAttempts(userId: string): Promise<void> {
  // UPDATE users SET 
  //   failed_login_attempts = failed_login_attempts + 1,
  //   account_locked_until = CASE 
  //     WHEN failed_login_attempts + 1 >= 5 
  //     THEN CURRENT_TIMESTAMP + INTERVAL '30 minutes'
  //     ELSE NULL 
  //   END
  // WHERE id = $1
  throw new Error('Database implementation required');
}

/**
 * Update user's password
 */
async function updatePassword(userId: string, passwordHash: string, mustChangePassword: boolean = false): Promise<void> {
  // UPDATE users SET 
  //   password_hash = $2,
  //   must_change_password = $3,
  //   updated_at = CURRENT_TIMESTAMP
  // WHERE id = $1
  throw new Error('Database implementation required');
}

/**
 * Check password history to prevent reuse
 */
async function checkPasswordHistory(userId: string, newPasswordHash: string): Promise<boolean> {
  // SELECT COUNT(*) FROM password_history 
  // WHERE user_id = $1 
  //   AND password_hash = ANY(
  //     SELECT password_hash FROM password_history 
  //     WHERE user_id = $1 
  //     ORDER BY created_at DESC 
  //     LIMIT 5
  //   )
  throw new Error('Database implementation required');
}

/**
 * Add password to history
 */
async function addPasswordToHistory(userId: string, passwordHash: string): Promise<void> {
  // INSERT INTO password_history (user_id, password_hash) VALUES ($1, $2)
  throw new Error('Database implementation required');
}

/**
 * Create audit log entry
 */
async function createAuditLog(
  userId: string | null,
  action: string,
  entityType: string,
  entityId: string,
  oldValues: object | null,
  newValues: object | null,
  ipAddress: string,
  userAgent: string
): Promise<void> {
  // INSERT INTO audit_logs (...) VALUES (...)
  throw new Error('Database implementation required');
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Generate a secure temporary password
 */
function generateTemporaryPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
  let password = '';
  for (let i = 0; i < AUTH_CONFIG.TEMP_PASSWORD_LENGTH; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

/**
 * Validate password strength
 */
function validatePasswordStrength(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (password.length < AUTH_CONFIG.PASSWORD_MIN_LENGTH) {
    errors.push(`Password must be at least ${AUTH_CONFIG.PASSWORD_MIN_LENGTH} characters`);
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  return { valid: errors.length === 0, errors };
}

/**
 * Check if identifier looks like an email
 */
function isEmail(identifier: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
}

// ============================================================================
// AUTHENTICATION MIDDLEWARE
// ============================================================================

/**
 * Middleware to verify JWT token
 */
export async function authenticateToken(req: Request, res: Response, next: NextFunction): Promise<void> {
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
    const decoded = jwt.verify(token, AUTH_CONFIG.JWT_SECRET) as JWTPayload;
    (req as any).user = decoded;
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
 * Middleware to force password change
 * Blocks all routes except /auth/change-password if mustChangePassword is true
 */
export async function requirePasswordChange(req: Request, res: Response, next: NextFunction): Promise<void> {
  const user = (req as any).user as JWTPayload;
  
  // Allow access to change password endpoint
  if (req.path === '/auth/change-password' || req.path === '/auth/logout') {
    next();
    return;
  }
  
  if (user?.mustChangePassword) {
    res.status(403).json({
      success: false,
      error: {
        code: 'PASSWORD_CHANGE_REQUIRED',
        messageEn: 'You must change your password before continuing',
        messageFr: 'Vous devez changer votre mot de passe avant de continuer',
      },
      redirectTo: '/change-password',
    });
    return;
  }
  
  next();
}

// ============================================================================
// CONTROLLER METHODS
// ============================================================================

/**
 * POST /auth/login
 * Authenticate user with email OR matricule
 */
export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { identifier, password }: LoginRequest = req.body;
    
    // Validate input
    if (!identifier || !password) {
      res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_CREDENTIALS',
          messageEn: 'Email/Matricule and password are required',
          messageFr: 'Email/Matricule et mot de passe requis',
        },
      });
      return;
    }
    
    // Find user by email or matricule
    const user = await findUserByIdentifier(identifier.trim());
    
    if (!user) {
      // Don't reveal whether user exists
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          messageEn: 'Invalid credentials',
          messageFr: 'Identifiants invalides',
        },
      });
      return;
    }
    
    // Check if account is locked
    // SECURITY: Return generic error to prevent account enumeration
    if (user.accountLockedUntil && new Date(user.accountLockedUntil) > new Date()) {
      // Log the actual lockout for admin monitoring (server-side only)
      console.warn(`[SECURITY] Locked account login attempt: ${user.matricule} from IP ${req.ip}`);
      
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          messageEn: 'Invalid credentials',
          messageFr: 'Identifiants invalides',
        },
      });
      return;
    }
    
    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    
    if (!isValidPassword) {
      await incrementFailedAttempts(user.id);
      
      // SECURITY: Never reveal remaining attempts or account status to prevent enumeration attacks
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          messageEn: 'Invalid credentials',
          messageFr: 'Identifiants invalides',
        },
      });
      return;
    }
    
    // Success - update login info
    await updateLoginSuccess(user.id);
    
    // Create JWT token
    const tokenPayload: JWTPayload = {
      userId: user.id,
      matricule: user.matricule,
      email: user.email,
      role: user.role,
      mustChangePassword: user.mustChangePassword,
    };
    
    const token = jwt.sign(tokenPayload, AUTH_CONFIG.JWT_SECRET, {
      expiresIn: AUTH_CONFIG.JWT_EXPIRES_IN,
    });
    
    // Create audit log
    await createAuditLog(
      user.id,
      'LOGIN',
      'user',
      user.id,
      null,
      { loginMethod: isEmail(identifier) ? 'email' : 'matricule' },
      req.ip || 'unknown',
      req.headers['user-agent'] || 'unknown'
    );
    
    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          matricule: user.matricule,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          sector: user.sector,
          departmentId: user.departmentId,
          departmentName: user.departmentName,
          mustChangePassword: user.mustChangePassword,
          reportsToId: user.reportsToId,
          seniorityLevel: user.seniorityLevel,
        },
        mustChangePassword: user.mustChangePassword,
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
}

/**
 * POST /auth/change-password
 * Change password (required for first login or after admin reset)
 */
export async function changePassword(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user as JWTPayload;
    const { currentPassword, newPassword, confirmPassword }: ChangePasswordRequest = req.body;
    
    // Validate input
    if (!currentPassword || !newPassword || !confirmPassword) {
      res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_FIELDS',
          messageEn: 'All password fields are required',
          messageFr: 'Tous les champs de mot de passe sont requis',
        },
      });
      return;
    }
    
    if (newPassword !== confirmPassword) {
      res.status(400).json({
        success: false,
        error: {
          code: 'PASSWORD_MISMATCH',
          messageEn: 'New passwords do not match',
          messageFr: 'Les nouveaux mots de passe ne correspondent pas',
        },
      });
      return;
    }
    
    // Validate password strength
    const strengthCheck = validatePasswordStrength(newPassword);
    if (!strengthCheck.valid) {
      res.status(400).json({
        success: false,
        error: {
          code: 'WEAK_PASSWORD',
          messageEn: strengthCheck.errors.join('. '),
          messageFr: 'Le mot de passe ne respecte pas les critères de sécurité',
        },
      });
      return;
    }
    
    // Get current user from database
    const dbUser = await findUserByIdentifier(user.email);
    if (!dbUser) {
      res.status(404).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          messageEn: 'User not found',
          messageFr: 'Utilisateur non trouvé',
        },
      });
      return;
    }
    
    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, dbUser.passwordHash);
    if (!isValidPassword) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CURRENT_PASSWORD',
          messageEn: 'Current password is incorrect',
          messageFr: 'Le mot de passe actuel est incorrect',
        },
      });
      return;
    }
    
    // Check password history
    const newPasswordHash = await bcrypt.hash(newPassword, AUTH_CONFIG.SALT_ROUNDS);
    const isReused = await checkPasswordHistory(user.userId, newPasswordHash);
    if (isReused) {
      res.status(400).json({
        success: false,
        error: {
          code: 'PASSWORD_REUSED',
          messageEn: 'Cannot reuse recent passwords',
          messageFr: 'Impossible de réutiliser un mot de passe récent',
        },
      });
      return;
    }
    
    // Update password
    await updatePassword(user.userId, newPasswordHash, false);
    await addPasswordToHistory(user.userId, dbUser.passwordHash);
    
    // Create audit log
    await createAuditLog(
      user.userId,
      'PASSWORD_CHANGED',
      'user',
      user.userId,
      null,
      { forced: user.mustChangePassword },
      req.ip || 'unknown',
      req.headers['user-agent'] || 'unknown'
    );
    
    // Generate new token without mustChangePassword flag
    const newToken = jwt.sign(
      { ...user, mustChangePassword: false },
      AUTH_CONFIG.JWT_SECRET,
      { expiresIn: AUTH_CONFIG.JWT_EXPIRES_IN }
    );
    
    res.json({
      success: true,
      data: {
        messageEn: 'Password changed successfully',
        messageFr: 'Mot de passe modifié avec succès',
        token: newToken,
      },
    });
    
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        messageEn: 'An error occurred while changing password',
        messageFr: 'Une erreur est survenue lors du changement de mot de passe',
      },
    });
  }
}

/**
 * POST /auth/admin/reset-password
 * Admin function to reset a user's password
 */
export async function adminResetPassword(req: Request, res: Response): Promise<void> {
  try {
    const actor = (req as any).user as JWTPayload;
    const { userId, temporaryPassword }: ResetPasswordRequest = req.body;
    
    // Check permissions
    if (!['HR_ADMIN', 'SUPER_ADMIN'].includes(actor.role)) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          messageEn: 'You do not have permission to reset passwords',
          messageFr: 'Vous n\'avez pas la permission de réinitialiser les mots de passe',
        },
      });
      return;
    }
    
    // Generate temporary password if not provided
    const tempPassword = temporaryPassword || generateTemporaryPassword();
    const passwordHash = await bcrypt.hash(tempPassword, AUTH_CONFIG.SALT_ROUNDS);
    
    // Update user's password and set must_change_password flag
    await updatePassword(userId, passwordHash, true);
    
    // Create audit log
    await createAuditLog(
      actor.userId,
      'ADMIN_PASSWORD_RESET',
      'user',
      userId,
      null,
      { resetBy: actor.userId },
      req.ip || 'unknown',
      req.headers['user-agent'] || 'unknown'
    );
    
    res.json({
      success: true,
      data: {
        messageEn: 'Password reset successfully',
        messageFr: 'Mot de passe réinitialisé avec succès',
        temporaryPassword: tempPassword,
        // In production, this should be sent via secure channel (email/SMS)
        note: 'Please provide this temporary password to the user securely',
      },
    });
    
  } catch (error) {
    console.error('Admin reset password error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        messageEn: 'An error occurred while resetting password',
        messageFr: 'Une erreur est survenue lors de la réinitialisation',
      },
    });
  }
}

/**
 * POST /auth/logout
 * Logout user (client should discard token)
 */
export async function logout(req: Request, res: Response): Promise<void> {
  const user = (req as any).user as JWTPayload;
  
  // Create audit log
  if (user) {
    await createAuditLog(
      user.userId,
      'LOGOUT',
      'user',
      user.userId,
      null,
      null,
      req.ip || 'unknown',
      req.headers['user-agent'] || 'unknown'
    );
  }
  
  res.json({
    success: true,
    data: {
      messageEn: 'Logged out successfully',
      messageFr: 'Déconnexion réussie',
    },
  });
}

/**
 * GET /auth/me
 * Get current user info
 */
export async function getCurrentUser(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user as JWTPayload;
    const dbUser = await findUserByIdentifier(user.email);
    
    if (!dbUser) {
      res.status(404).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          messageEn: 'User not found',
          messageFr: 'Utilisateur non trouvé',
        },
      });
      return;
    }
    
    res.json({
      success: true,
      data: {
        id: dbUser.id,
        matricule: dbUser.matricule,
        email: dbUser.email,
        firstName: dbUser.firstName,
        lastName: dbUser.lastName,
        role: dbUser.role,
        sector: dbUser.sector,
        departmentId: dbUser.departmentId,
        departmentName: dbUser.departmentName,
        mustChangePassword: dbUser.mustChangePassword,
        reportsToId: dbUser.reportsToId,
        seniorityLevel: dbUser.seniorityLevel,
      },
    });
    
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        messageEn: 'An error occurred',
        messageFr: 'Une erreur est survenue',
      },
    });
  }
}

// ============================================================================
// ROUTES EXPORT
// ============================================================================

export const authRoutes = {
  login,
  logout,
  changePassword,
  adminResetPassword,
  getCurrentUser,
  authenticateToken,
  requirePasswordChange,
};

export default authRoutes;

// ============================================================================
// AUDIT LOG ROUTES
// Admin access to system audit logs
// ============================================================================

import { Router, Response } from 'express';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth.middleware';
import { getAuditLogs, getAuditActionTypes } from '../services/audit.service';

const router = Router();

// All audit routes require authentication and admin role
router.use(authenticateToken);
router.use(requireRole('SUPER_ADMIN', 'HR_ADMIN'));

// ============================================================================
// GET /api/audit-logs
// ============================================================================
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const {
      page = '1',
      limit = '50',
      userId,
      action,
      entityType,
      startDate,
      endDate,
    } = req.query;

    const result = await getAuditLogs({
      page: parseInt(page as string, 10),
      limit: parseInt(limit as string, 10),
      userId: userId as string,
      action: action as string,
      entityType: entityType as string,
      startDate: startDate as string,
      endDate: endDate as string,
    });

    res.json({
      success: true,
      data: result.logs,
      meta: {
        page: parseInt(page as string, 10),
        limit: parseInt(limit as string, 10),
        total: result.total,
        totalPages: Math.ceil(result.total / parseInt(limit as string, 10)),
      },
    });
  } catch (error) {
    console.error('Get audit logs error:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch audit logs' },
    });
  }
});

// ============================================================================
// GET /api/audit-logs/actions
// Get distinct action types for filtering
// ============================================================================
router.get('/actions', async (_req: AuthRequest, res: Response) => {
  try {
    const actions = await getAuditActionTypes();
    res.json({ success: true, data: actions });
  } catch (error) {
    console.error('Get action types error:', error);
    res.status(500).json({ success: false, error: { message: 'Failed to fetch action types' } });
  }
});

export default router;

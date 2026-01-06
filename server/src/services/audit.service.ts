// ============================================================================
// AUDIT LOG SERVICE
// Records all important actions for compliance and security
// ============================================================================

import { query } from '../database/db';
import { v4 as uuidv4 } from 'uuid';

export interface AuditLogEntry {
  userId: string | null;
  action: string;
  entityType: string;
  entityId: string;
  oldValues?: object | null;
  newValues?: object | null;
  ipAddress: string;
  userAgent: string;
}

/**
 * Create an audit log entry
 */
export async function createAuditLog(entry: AuditLogEntry): Promise<void> {
  try {
    await query(
      `INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, old_values, new_values, ip_address, user_agent, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP)`,
      [
        uuidv4(),
        entry.userId,
        entry.action,
        entry.entityType,
        entry.entityId,
        entry.oldValues ? JSON.stringify(entry.oldValues) : null,
        entry.newValues ? JSON.stringify(entry.newValues) : null,
        entry.ipAddress,
        entry.userAgent,
      ]
    );
  } catch (error) {
    // Log error but don't fail the main operation
    console.error('Failed to create audit log:', error);
  }
}

/**
 * Get audit logs with pagination and filters
 */
export async function getAuditLogs(options: {
  page?: number;
  limit?: number;
  userId?: string;
  action?: string;
  entityType?: string;
  startDate?: string;
  endDate?: string;
}): Promise<{ logs: any[]; total: number }> {
  const { page = 1, limit = 50, userId, action, entityType, startDate, endDate } = options;
  const offset = (page - 1) * limit;

  let whereClause = 'WHERE 1=1';
  const params: any[] = [];
  let paramIndex = 1;

  if (userId) {
    whereClause += ` AND al.user_id = $${paramIndex++}`;
    params.push(userId);
  }
  if (action) {
    whereClause += ` AND al.action = $${paramIndex++}`;
    params.push(action);
  }
  if (entityType) {
    whereClause += ` AND al.entity_type = $${paramIndex++}`;
    params.push(entityType);
  }
  if (startDate) {
    whereClause += ` AND al.created_at >= $${paramIndex++}`;
    params.push(startDate);
  }
  if (endDate) {
    whereClause += ` AND al.created_at <= $${paramIndex++}`;
    params.push(endDate);
  }

  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*) as count FROM audit_logs al ${whereClause}`,
    params
  );
  const total = parseInt(countResult[0]?.count || '0', 10);

  const logs = await query(
    `SELECT 
      al.*,
      u.first_name || ' ' || u.last_name as user_name,
      u.matricule as user_matricule,
      u.email as user_email
     FROM audit_logs al
     LEFT JOIN users u ON al.user_id = u.id
     ${whereClause}
     ORDER BY al.created_at DESC
     LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
    [...params, limit, offset]
  );

  return { logs, total };
}

/**
 * Get distinct action types for filtering
 */
export async function getAuditActionTypes(): Promise<string[]> {
  const result = await query<{ action: string }>(
    'SELECT DISTINCT action FROM audit_logs ORDER BY action'
  );
  return result.map(r => r.action);
}

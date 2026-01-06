// ============================================================================
// APPROVAL WORKFLOW SERVICE
// Three-Step Approval: Employee -> Manager -> HR
// ============================================================================

import { 
  User, 
  UserRole,
  LeaveRequest, 
  RequestStatus, 
  ApprovalAction,
  ApprovalHistory,
  Notification
} from '../../shared/types';
import { v4 as uuidv4 } from 'uuid';

// ============================================================================
// TYPES
// ============================================================================

interface WorkflowResult {
  success: boolean;
  request: LeaveRequest;
  error?: {
    code: string;
    messageEn: string;
    messageFr: string;
  };
  notification?: Notification;
}

interface ApprovalContext {
  request: LeaveRequest;
  actor: User;
  action: 'APPROVE' | 'REJECT';
  comments?: string;
}

// ============================================================================
// WORKFLOW STATE MACHINE
// ============================================================================

/**
 * Defines valid state transitions in the approval workflow
 */
const WORKFLOW_TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  [RequestStatus.DRAFT]: [RequestStatus.PENDING_MANAGER, RequestStatus.CANCELLED],
  [RequestStatus.PENDING_MANAGER]: [RequestStatus.PENDING_HR, RequestStatus.REJECTED_MANAGER, RequestStatus.CANCELLED],
  [RequestStatus.PENDING_HR]: [RequestStatus.APPROVED, RequestStatus.REJECTED_HR],
  [RequestStatus.APPROVED]: [], // Terminal state
  [RequestStatus.REJECTED_MANAGER]: [], // Terminal state
  [RequestStatus.REJECTED_HR]: [], // Terminal state
  [RequestStatus.CANCELLED]: [], // Terminal state
};

/**
 * Maps roles to the statuses they can act on
 */
const ROLE_PERMISSIONS: Record<UserRole, RequestStatus[]> = {
  [UserRole.EMPLOYEE]: [RequestStatus.DRAFT], // Can only submit/cancel own drafts
  [UserRole.MANAGER]: [RequestStatus.PENDING_MANAGER],
  [UserRole.HR_ADMIN]: [RequestStatus.PENDING_HR],
  [UserRole.SUPER_ADMIN]: [RequestStatus.PENDING_MANAGER, RequestStatus.PENDING_HR],
};

// ============================================================================
// MAIN WORKFLOW HANDLER
// ============================================================================

/**
 * Handle the approval workflow for a leave request
 * Implements the three-step hierarchy: Employee -> Manager -> HR
 */
export async function handleApprovalWorkflow(
  context: ApprovalContext,
  // These would be injected in a real implementation
  updateRequest: (request: LeaveRequest) => Promise<LeaveRequest>,
  createHistory: (history: Omit<ApprovalHistory, 'id' | 'performedAt'>) => Promise<ApprovalHistory>,
  createNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) => Promise<Notification>,
  updateBalance?: (userId: string, leaveType: string, days: number, operation: 'add' | 'subtract') => Promise<void>
): Promise<WorkflowResult> {
  const { request, actor, action, comments } = context;
  
  // -------------------------------------------------------------------------
  // Step 1: Validate Actor Permissions
  // -------------------------------------------------------------------------
  
  const permissionCheck = validateActorPermissions(actor, request);
  if (!permissionCheck.valid) {
    return {
      success: false,
      request,
      error: permissionCheck.error,
    };
  }
  
  // -------------------------------------------------------------------------
  // Step 2: Determine New Status Based on Current State and Action
  // -------------------------------------------------------------------------
  
  const newStatus = determineNewStatus(request.status, actor.role, action);
  if (!newStatus) {
    return {
      success: false,
      request,
      error: {
        code: 'INVALID_TRANSITION',
        messageEn: 'Invalid workflow transition',
        messageFr: 'Transition de workflow invalide',
      },
    };
  }
  
  // -------------------------------------------------------------------------
  // Step 3: Update Request
  // -------------------------------------------------------------------------
  
  const now = new Date();
  const updatedRequest: LeaveRequest = {
    ...request,
    status: newStatus,
    updatedAt: now,
  };
  
  // Add approval/rejection details based on actor role
  if (actor.role === UserRole.MANAGER || actor.role === UserRole.SUPER_ADMIN) {
    if (request.status === RequestStatus.PENDING_MANAGER) {
      updatedRequest.managerId = actor.id;
      updatedRequest.managerActionAt = now;
      updatedRequest.managerComments = comments;
    }
  }
  
  if (actor.role === UserRole.HR_ADMIN || actor.role === UserRole.SUPER_ADMIN) {
    if (request.status === RequestStatus.PENDING_HR) {
      updatedRequest.hrAdminId = actor.id;
      updatedRequest.hrActionAt = now;
      updatedRequest.hrComments = comments;
    }
  }
  
  // Set final status timestamp for terminal states
  if (isTerminalStatus(newStatus)) {
    updatedRequest.finalStatusAt = now;
  }
  
  // Persist the update
  const savedRequest = await updateRequest(updatedRequest);
  
  // -------------------------------------------------------------------------
  // Step 4: Create Audit History
  // -------------------------------------------------------------------------
  
  const historyAction = getHistoryAction(request.status, newStatus, action);
  
  await createHistory({
    leaveRequestId: request.id,
    action: historyAction,
    previousStatus: request.status,
    newStatus,
    performedBy: actor.id,
    comments,
  });
  
  // -------------------------------------------------------------------------
  // Step 5: Update Leave Balance (if approved)
  // -------------------------------------------------------------------------
  
  if (newStatus === RequestStatus.APPROVED && updateBalance) {
    // Move days from pending to used
    await updateBalance(request.userId, request.leaveType, request.totalDays, 'subtract');
  }
  
  // -------------------------------------------------------------------------
  // Step 6: Create Notifications
  // -------------------------------------------------------------------------
  
  const notification = await createWorkflowNotification(
    savedRequest,
    actor,
    newStatus,
    createNotification
  );
  
  return {
    success: true,
    request: savedRequest,
    notification,
  };
}

// ============================================================================
// SUBMISSION HANDLER
// ============================================================================

/**
 * Handle initial submission of a leave request by employee
 * Step 1 of the workflow
 */
export async function handleSubmission(
  request: LeaveRequest,
  employee: User,
  updateRequest: (request: LeaveRequest) => Promise<LeaveRequest>,
  createHistory: (history: Omit<ApprovalHistory, 'id' | 'performedAt'>) => Promise<ApprovalHistory>,
  createNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) => Promise<Notification>,
  updateBalance: (userId: string, leaveType: string, days: number) => Promise<void>
): Promise<WorkflowResult> {
  // Validate request is in draft state
  if (request.status !== RequestStatus.DRAFT) {
    return {
      success: false,
      request,
      error: {
        code: 'INVALID_STATUS',
        messageEn: 'Only draft requests can be submitted',
        messageFr: 'Seules les demandes brouillon peuvent être soumises',
      },
    };
  }
  
  // Validate employee owns the request
  if (request.userId !== employee.id) {
    return {
      success: false,
      request,
      error: {
        code: 'UNAUTHORIZED',
        messageEn: 'You can only submit your own requests',
        messageFr: 'Vous ne pouvez soumettre que vos propres demandes',
      },
    };
  }
  
  const now = new Date();
  const newStatus = RequestStatus.PENDING_MANAGER;
  
  // Update request
  const updatedRequest: LeaveRequest = {
    ...request,
    status: newStatus,
    submittedAt: now,
    updatedAt: now,
  };
  
  const savedRequest = await updateRequest(updatedRequest);
  
  // Create history entry
  await createHistory({
    leaveRequestId: request.id,
    action: 'SUBMITTED',
    previousStatus: RequestStatus.DRAFT,
    newStatus,
    performedBy: employee.id,
    comments: 'Request submitted for manager approval',
  });
  
  // Update pending balance
  await updateBalance(employee.id, request.leaveType, request.totalDays);
  
  // Notify manager
  if (employee.managerId) {
    await createNotification({
      userId: employee.managerId,
      titleEn: 'New Leave Request',
      titleFr: 'Nouvelle Demande de Congé',
      messageEn: `${employee.firstName} ${employee.lastName} has submitted a leave request requiring your approval.`,
      messageFr: `${employee.firstName} ${employee.lastName} a soumis une demande de congé nécessitant votre approbation.`,
      relatedEntityType: 'LEAVE_REQUEST',
      relatedEntityId: request.id,
    });
  }
  
  return {
    success: true,
    request: savedRequest,
  };
}

// ============================================================================
// CANCELLATION HANDLER
// ============================================================================

/**
 * Handle cancellation of a leave request by employee
 */
export async function handleCancellation(
  request: LeaveRequest,
  employee: User,
  updateRequest: (request: LeaveRequest) => Promise<LeaveRequest>,
  createHistory: (history: Omit<ApprovalHistory, 'id' | 'performedAt'>) => Promise<ApprovalHistory>,
  updateBalance?: (userId: string, leaveType: string, days: number, operation: 'add') => Promise<void>
): Promise<WorkflowResult> {
  // Validate employee owns the request
  if (request.userId !== employee.id) {
    return {
      success: false,
      request,
      error: {
        code: 'UNAUTHORIZED',
        messageEn: 'You can only cancel your own requests',
        messageFr: 'Vous ne pouvez annuler que vos propres demandes',
      },
    };
  }
  
  // Can only cancel draft or pending requests
  const cancellableStatuses = [RequestStatus.DRAFT, RequestStatus.PENDING_MANAGER, RequestStatus.PENDING_HR];
  if (!cancellableStatuses.includes(request.status)) {
    return {
      success: false,
      request,
      error: {
        code: 'CANNOT_CANCEL',
        messageEn: 'This request cannot be cancelled',
        messageFr: 'Cette demande ne peut pas être annulée',
      },
    };
  }
  
  const now = new Date();
  const previousStatus = request.status;
  
  // Update request
  const updatedRequest: LeaveRequest = {
    ...request,
    status: RequestStatus.CANCELLED,
    finalStatusAt: now,
    updatedAt: now,
  };
  
  const savedRequest = await updateRequest(updatedRequest);
  
  // Create history entry
  await createHistory({
    leaveRequestId: request.id,
    action: 'CANCELLED',
    previousStatus,
    newStatus: RequestStatus.CANCELLED,
    performedBy: employee.id,
    comments: 'Request cancelled by employee',
  });
  
  // Restore pending balance if request was submitted
  if (previousStatus !== RequestStatus.DRAFT && updateBalance) {
    await updateBalance(employee.id, request.leaveType, request.totalDays, 'add');
  }
  
  return {
    success: true,
    request: savedRequest,
  };
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Validate that the actor has permission to act on this request
 */
function validateActorPermissions(
  actor: User,
  request: LeaveRequest
): { valid: boolean; error?: { code: string; messageEn: string; messageFr: string } } {
  const allowedStatuses = ROLE_PERMISSIONS[actor.role];
  
  if (!allowedStatuses.includes(request.status)) {
    return {
      valid: false,
      error: {
        code: 'INSUFFICIENT_PERMISSIONS',
        messageEn: `Your role (${actor.role}) cannot act on requests in ${request.status} status`,
        messageFr: `Votre rôle (${actor.role}) ne peut pas agir sur les demandes en statut ${request.status}`,
      },
    };
  }
  
  // Manager can only approve their direct reports
  if (actor.role === UserRole.MANAGER) {
    // In a real implementation, check if actor is the manager of the requester
    // For now, we assume manager_id validation happens at the database level
  }
  
  return { valid: true };
}

/**
 * Determine the new status based on current status, actor role, and action
 */
function determineNewStatus(
  currentStatus: RequestStatus,
  actorRole: UserRole,
  action: 'APPROVE' | 'REJECT'
): RequestStatus | null {
  const transitions = WORKFLOW_TRANSITIONS[currentStatus];
  
  if (currentStatus === RequestStatus.PENDING_MANAGER) {
    if (action === 'APPROVE') {
      return RequestStatus.PENDING_HR;
    } else {
      return RequestStatus.REJECTED_MANAGER;
    }
  }
  
  if (currentStatus === RequestStatus.PENDING_HR) {
    if (action === 'APPROVE') {
      return RequestStatus.APPROVED;
    } else {
      return RequestStatus.REJECTED_HR;
    }
  }
  
  return null;
}

/**
 * Check if a status is terminal (no further transitions possible)
 */
function isTerminalStatus(status: RequestStatus): boolean {
  return WORKFLOW_TRANSITIONS[status].length === 0;
}

/**
 * Get the action string for history records
 */
function getHistoryAction(
  previousStatus: RequestStatus,
  newStatus: RequestStatus,
  action: 'APPROVE' | 'REJECT'
): string {
  if (previousStatus === RequestStatus.PENDING_MANAGER) {
    return action === 'APPROVE' ? 'MANAGER_APPROVED' : 'MANAGER_REJECTED';
  }
  
  if (previousStatus === RequestStatus.PENDING_HR) {
    return action === 'APPROVE' ? 'HR_APPROVED' : 'HR_REJECTED';
  }
  
  return action;
}

/**
 * Create appropriate notification based on workflow transition
 */
async function createWorkflowNotification(
  request: LeaveRequest,
  actor: User,
  newStatus: RequestStatus,
  createNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) => Promise<Notification>
): Promise<Notification> {
  const notifications: Record<RequestStatus, { titleEn: string; titleFr: string; messageEn: string; messageFr: string }> = {
    [RequestStatus.PENDING_HR]: {
      titleEn: 'Request Approved by Manager',
      titleFr: 'Demande Approuvée par le Responsable',
      messageEn: 'Your leave request has been approved by your manager and is now pending HR approval.',
      messageFr: 'Votre demande de congé a été approuvée par votre responsable et est en attente de validation RH.',
    },
    [RequestStatus.APPROVED]: {
      titleEn: 'Leave Request Approved',
      titleFr: 'Demande de Congé Approuvée',
      messageEn: 'Your leave request has been fully approved. Your leave is confirmed.',
      messageFr: 'Votre demande de congé a été entièrement approuvée. Votre congé est confirmé.',
    },
    [RequestStatus.REJECTED_MANAGER]: {
      titleEn: 'Leave Request Rejected',
      titleFr: 'Demande de Congé Refusée',
      messageEn: 'Your leave request has been rejected by your manager.',
      messageFr: 'Votre demande de congé a été refusée par votre responsable.',
    },
    [RequestStatus.REJECTED_HR]: {
      titleEn: 'Leave Request Rejected',
      titleFr: 'Demande de Congé Refusée',
      messageEn: 'Your leave request has been rejected by HR.',
      messageFr: 'Votre demande de congé a été refusée par les RH.',
    },
    [RequestStatus.DRAFT]: {
      titleEn: 'Request Status Update',
      titleFr: 'Mise à jour du statut',
      messageEn: 'Your request status has been updated.',
      messageFr: 'Le statut de votre demande a été mis à jour.',
    },
    [RequestStatus.PENDING_MANAGER]: {
      titleEn: 'Request Status Update',
      titleFr: 'Mise à jour du statut',
      messageEn: 'Your request status has been updated.',
      messageFr: 'Le statut de votre demande a été mis à jour.',
    },
    [RequestStatus.CANCELLED]: {
      titleEn: 'Request Cancelled',
      titleFr: 'Demande Annulée',
      messageEn: 'The leave request has been cancelled.',
      messageFr: 'La demande de congé a été annulée.',
    },
  };
  
  const notifContent = notifications[newStatus];
  
  // Notify the request owner
  return await createNotification({
    userId: request.userId,
    titleEn: notifContent.titleEn,
    titleFr: notifContent.titleFr,
    messageEn: notifContent.messageEn,
    messageFr: notifContent.messageFr,
    relatedEntityType: 'LEAVE_REQUEST',
    relatedEntityId: request.id,
  });
}

/**
 * Get pending requests for a specific approver
 */
export function getPendingRequestsForApprover(
  requests: LeaveRequest[],
  approver: User
): LeaveRequest[] {
  if (approver.role === UserRole.MANAGER) {
    return requests.filter(
      (r) => r.status === RequestStatus.PENDING_MANAGER
      // In real implementation: && r.user.managerId === approver.id
    );
  }
  
  if (approver.role === UserRole.HR_ADMIN || approver.role === UserRole.SUPER_ADMIN) {
    return requests.filter((r) => r.status === RequestStatus.PENDING_HR);
  }
  
  return [];
}

/**
 * Get workflow step information for UI display
 */
export function getWorkflowSteps(request: LeaveRequest): {
  step: number;
  steps: { number: number; labelEn: string; labelFr: string; status: 'completed' | 'current' | 'pending' }[];
} {
  const steps = [
    { number: 1, labelEn: 'Submission', labelFr: 'Soumission', status: 'completed' as const },
    { number: 2, labelEn: 'Manager Approval', labelFr: 'Validation Responsable', status: 'pending' as const },
    { number: 3, labelEn: 'HR Approval', labelFr: 'Validation RH', status: 'pending' as const },
  ];
  
  let currentStep = 1;
  
  switch (request.status) {
    case RequestStatus.DRAFT:
      steps[0].status = 'current';
      currentStep = 1;
      break;
    case RequestStatus.PENDING_MANAGER:
      steps[0].status = 'completed';
      steps[1].status = 'current';
      currentStep = 2;
      break;
    case RequestStatus.PENDING_HR:
      steps[0].status = 'completed';
      steps[1].status = 'completed';
      steps[2].status = 'current';
      currentStep = 3;
      break;
    case RequestStatus.APPROVED:
      steps[0].status = 'completed';
      steps[1].status = 'completed';
      steps[2].status = 'completed';
      currentStep = 3;
      break;
    case RequestStatus.REJECTED_MANAGER:
      steps[0].status = 'completed';
      steps[1].status = 'completed'; // Mark as completed but rejected
      currentStep = 2;
      break;
    case RequestStatus.REJECTED_HR:
      steps[0].status = 'completed';
      steps[1].status = 'completed';
      steps[2].status = 'completed'; // Mark as completed but rejected
      currentStep = 3;
      break;
    default:
      break;
  }
  
  return { step: currentStep, steps };
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  handleApprovalWorkflow,
  handleSubmission,
  handleCancellation,
  validateActorPermissions,
  getPendingRequestsForApprover,
  getWorkflowSteps,
  WORKFLOW_TRANSITIONS,
  ROLE_PERMISSIONS,
};

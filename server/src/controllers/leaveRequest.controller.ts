// ============================================================================
// LEAVE REQUEST CONTROLLER
// REST API Endpoints for Leave Management
// ============================================================================

import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { 
  LeaveRequest, 
  LeaveRequestCreateDTO, 
  RequestStatus,
  ApprovalAction,
  User,
  UserRole,
  ApiResponse
} from '../../shared/types';
import { calculateLeaveEligibility } from '../services/leaveEligibility.service';
import { 
  handleApprovalWorkflow, 
  handleSubmission, 
  handleCancellation,
  getWorkflowSteps 
} from '../services/approvalWorkflow.service';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface AuthenticatedRequest extends Request {
  user: User;
}

// ============================================================================
// CONTROLLER CLASS
// ============================================================================

export class LeaveRequestController {
  
  // -------------------------------------------------------------------------
  // GET /api/leave-requests
  // List all leave requests (filtered by role)
  // -------------------------------------------------------------------------
  
  async getAll(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { user } = req;
      const { status, leaveType, startDate, endDate, page = 1, limit = 10 } = req.query;
      
      // Build query filters based on user role
      const filters: Record<string, unknown> = {};
      
      // Employees can only see their own requests
      if (user.role === UserRole.EMPLOYEE) {
        filters.userId = user.id;
      }
      
      // Managers see their team's requests
      if (user.role === UserRole.MANAGER) {
        // In real implementation: fetch team member IDs
        filters.managerId = user.id;
      }
      
      // HR and Super Admin see all
      // No additional filters needed
      
      // Apply optional filters
      if (status) filters.status = status;
      if (leaveType) filters.leaveType = leaveType;
      if (startDate) filters.startDate = { gte: new Date(startDate as string) };
      if (endDate) filters.endDate = { lte: new Date(endDate as string) };
      
      // In real implementation: query database
      // const requests = await leaveRequestRepository.findMany(filters, { page, limit });
      
      const response: ApiResponse<LeaveRequest[]> = {
        success: true,
        data: [], // Would be populated from database
        meta: {
          page: Number(page),
          limit: Number(limit),
          total: 0,
          totalPages: 0,
        },
      };
      
      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An error occurred while fetching leave requests',
        },
      });
    }
  }
  
  // -------------------------------------------------------------------------
  // GET /api/leave-requests/:id
  // Get a specific leave request
  // -------------------------------------------------------------------------
  
  async getById(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { user } = req;
      
      // In real implementation: fetch from database
      // const request = await leaveRequestRepository.findById(id);
      
      const request: LeaveRequest | null = null; // Would be from database
      
      if (!request) {
        res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Leave request not found',
          },
        });
        return;
      }
      
      // Check authorization
      const canView = 
        request.userId === user.id ||  // Owner
        user.role === UserRole.HR_ADMIN ||
        user.role === UserRole.SUPER_ADMIN ||
        (user.role === UserRole.MANAGER && request.managerId === user.id);
      
      if (!canView) {
        res.status(403).json({
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to view this request',
          },
        });
        return;
      }
      
      // Add workflow steps for UI
      const workflowInfo = getWorkflowSteps(request);
      
      res.json({
        success: true,
        data: {
          ...request,
          workflow: workflowInfo,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An error occurred while fetching the leave request',
        },
      });
    }
  }
  
  // -------------------------------------------------------------------------
  // POST /api/leave-requests
  // Create a new leave request
  // -------------------------------------------------------------------------
  
  async create(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { user } = req;
      const requestData: LeaveRequestCreateDTO = req.body;
      
      // In real implementation: fetch user's balance and policy
      // const balance = await leaveBalanceRepository.findByUserAndType(user.id, requestData.leaveType);
      // const policy = await leavePolicyRepository.findByTypeAndSector(requestData.leaveType, user.sector);
      
      const balance = null; // Would be from database
      const policy = null; // Would be from database
      
      // Calculate eligibility
      const eligibility = calculateLeaveEligibility(user, requestData, balance, policy);
      
      if (!eligibility.isEligible) {
        res.status(400).json({
          success: false,
          error: {
            code: 'ELIGIBILITY_FAILED',
            message: 'Leave request does not meet eligibility requirements',
          },
          data: {
            eligibility,
          },
        });
        return;
      }
      
      // Create the leave request
      const newRequest: LeaveRequest = {
        id: uuidv4(),
        userId: user.id,
        leaveType: requestData.leaveType,
        startDate: new Date(requestData.startDate),
        endDate: new Date(requestData.endDate),
        totalDays: eligibility.requestedDays,
        isHalfDayStart: requestData.isHalfDayStart || false,
        isHalfDayEnd: requestData.isHalfDayEnd || false,
        reason: requestData.reason,
        status: RequestStatus.DRAFT,
        expectedDueDate: requestData.expectedDueDate ? new Date(requestData.expectedDueDate) : undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      // In real implementation: save to database
      // const savedRequest = await leaveRequestRepository.create(newRequest);
      
      res.status(201).json({
        success: true,
        data: newRequest,
        meta: {
          eligibility,
          requiredDocuments: eligibility.requiresDocuments,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An error occurred while creating the leave request',
        },
      });
    }
  }
  
  // -------------------------------------------------------------------------
  // POST /api/leave-requests/:id/submit
  // Submit a draft leave request for approval
  // -------------------------------------------------------------------------
  
  async submit(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { user } = req;
      
      // In real implementation: fetch from database
      // const request = await leaveRequestRepository.findById(id);
      
      const request: LeaveRequest | null = null; // Would be from database
      
      if (!request) {
        res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Leave request not found',
          },
        });
        return;
      }
      
      // Mock repository functions (would be real in implementation)
      const updateRequest = async (r: LeaveRequest) => r;
      const createHistory = async (h: unknown) => h;
      const createNotification = async (n: unknown) => n;
      const updateBalance = async () => {};
      
      const result = await handleSubmission(
        request,
        user,
        updateRequest,
        createHistory as any,
        createNotification as any,
        updateBalance
      );
      
      if (!result.success) {
        res.status(400).json({
          success: false,
          error: result.error,
        });
        return;
      }
      
      res.json({
        success: true,
        data: result.request,
        message: {
          en: 'Leave request submitted successfully',
          fr: 'Demande de congé soumise avec succès',
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An error occurred while submitting the leave request',
        },
      });
    }
  }
  
  // -------------------------------------------------------------------------
  // POST /api/leave-requests/:id/approve
  // Approve a leave request (Manager or HR)
  // -------------------------------------------------------------------------
  
  async approve(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { user } = req;
      const { comments } = req.body;
      
      // In real implementation: fetch from database
      const request: LeaveRequest | null = null;
      
      if (!request) {
        res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Leave request not found',
          },
        });
        return;
      }
      
      // Mock repository functions
      const updateRequest = async (r: LeaveRequest) => r;
      const createHistory = async (h: unknown) => h;
      const createNotification = async (n: unknown) => n;
      const updateBalance = async () => {};
      
      const result = await handleApprovalWorkflow(
        {
          request,
          actor: user,
          action: 'APPROVE',
          comments,
        },
        updateRequest,
        createHistory as any,
        createNotification as any,
        updateBalance
      );
      
      if (!result.success) {
        res.status(400).json({
          success: false,
          error: result.error,
        });
        return;
      }
      
      res.json({
        success: true,
        data: result.request,
        message: {
          en: 'Leave request approved',
          fr: 'Demande de congé approuvée',
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An error occurred while approving the leave request',
        },
      });
    }
  }
  
  // -------------------------------------------------------------------------
  // POST /api/leave-requests/:id/reject
  // Reject a leave request (Manager or HR)
  // -------------------------------------------------------------------------
  
  async reject(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { user } = req;
      const { comments } = req.body;
      
      // Comments are required for rejection
      if (!comments || comments.trim() === '') {
        res.status(400).json({
          success: false,
          error: {
            code: 'COMMENTS_REQUIRED',
            message: 'Comments are required when rejecting a request',
          },
        });
        return;
      }
      
      // In real implementation: fetch from database
      const request: LeaveRequest | null = null;
      
      if (!request) {
        res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Leave request not found',
          },
        });
        return;
      }
      
      // Mock repository functions
      const updateRequest = async (r: LeaveRequest) => r;
      const createHistory = async (h: unknown) => h;
      const createNotification = async (n: unknown) => n;
      
      const result = await handleApprovalWorkflow(
        {
          request,
          actor: user,
          action: 'REJECT',
          comments,
        },
        updateRequest,
        createHistory as any,
        createNotification as any
      );
      
      if (!result.success) {
        res.status(400).json({
          success: false,
          error: result.error,
        });
        return;
      }
      
      res.json({
        success: true,
        data: result.request,
        message: {
          en: 'Leave request rejected',
          fr: 'Demande de congé refusée',
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An error occurred while rejecting the leave request',
        },
      });
    }
  }
  
  // -------------------------------------------------------------------------
  // POST /api/leave-requests/:id/cancel
  // Cancel a leave request (Employee only)
  // -------------------------------------------------------------------------
  
  async cancel(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { user } = req;
      
      // In real implementation: fetch from database
      const request: LeaveRequest | null = null;
      
      if (!request) {
        res.status(404).json({
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Leave request not found',
          },
        });
        return;
      }
      
      // Mock repository functions
      const updateRequest = async (r: LeaveRequest) => r;
      const createHistory = async (h: unknown) => h;
      const updateBalance = async () => {};
      
      const result = await handleCancellation(
        request,
        user,
        updateRequest,
        createHistory as any,
        updateBalance
      );
      
      if (!result.success) {
        res.status(400).json({
          success: false,
          error: result.error,
        });
        return;
      }
      
      res.json({
        success: true,
        data: result.request,
        message: {
          en: 'Leave request cancelled',
          fr: 'Demande de congé annulée',
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An error occurred while cancelling the leave request',
        },
      });
    }
  }
  
  // -------------------------------------------------------------------------
  // GET /api/leave-requests/:id/eligibility
  // Check eligibility for a leave request
  // -------------------------------------------------------------------------
  
  async checkEligibility(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { user } = req;
      const requestData: LeaveRequestCreateDTO = req.body;
      
      // In real implementation: fetch balance and policy
      const balance = null;
      const policy = null;
      
      const eligibility = calculateLeaveEligibility(user, requestData, balance, policy);
      
      res.json({
        success: true,
        data: eligibility,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An error occurred while checking eligibility',
        },
      });
    }
  }
}

// ============================================================================
// EXPORT SINGLETON INSTANCE
// ============================================================================

export const leaveRequestController = new LeaveRequestController();
export default leaveRequestController;

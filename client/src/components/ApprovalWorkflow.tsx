// ============================================================================
// APPROVAL WORKFLOW COMPONENT
// Visual representation of the three-step approval process
// ============================================================================

import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  UserIcon,
  BuildingOfficeIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';
import { LeaveRequest, RequestStatus, User } from '../../../shared/types';
import { usePreferencesStore } from '@/stores';
import { Language } from '../../../shared/types';

// ============================================================================
// TYPES
// ============================================================================

interface ApprovalWorkflowProps {
  request: LeaveRequest;
  onApprove?: (comments: string) => Promise<void>;
  onReject?: (comments: string) => Promise<void>;
  canApprove?: boolean;
  isLoading?: boolean;
}

interface WorkflowStep {
  number: number;
  labelEn: string;
  labelFr: string;
  icon: React.ComponentType<{ className?: string }>;
  status: 'completed' | 'current' | 'pending' | 'rejected';
  actor?: User;
  actionDate?: Date;
  comments?: string;
}

// ============================================================================
// COMPONENT
// ============================================================================

export const ApprovalWorkflow: React.FC<ApprovalWorkflowProps> = ({
  request,
  onApprove,
  onReject,
  canApprove = false,
  isLoading = false,
}) => {
  const { t } = useTranslation();
  const { language } = usePreferencesStore();
  const [comments, setComments] = React.useState('');
  const [showRejectConfirm, setShowRejectConfirm] = React.useState(false);
  
  // -------------------------------------------------------------------------
  // CALCULATE WORKFLOW STEPS
  // -------------------------------------------------------------------------
  
  const getWorkflowSteps = (): WorkflowStep[] => {
    const steps: WorkflowStep[] = [
      {
        number: 1,
        labelEn: 'Submission',
        labelFr: 'Soumission',
        icon: DocumentTextIcon,
        status: 'completed',
        actionDate: request.submittedAt,
      },
      {
        number: 2,
        labelEn: 'Manager Approval',
        labelFr: 'Validation Responsable',
        icon: UserIcon,
        status: 'pending',
        actor: request.manager,
        actionDate: request.managerActionAt,
        comments: request.managerComments,
      },
      {
        number: 3,
        labelEn: 'HR Approval',
        labelFr: 'Validation RH',
        icon: BuildingOfficeIcon,
        status: 'pending',
        actor: request.hrAdmin,
        actionDate: request.hrActionAt,
        comments: request.hrComments,
      },
    ];
    
    // Update statuses based on request status
    switch (request.status) {
      case RequestStatus.DRAFT:
        steps[0].status = 'current';
        break;
        
      case RequestStatus.PENDING_MANAGER:
        steps[0].status = 'completed';
        steps[1].status = 'current';
        break;
        
      case RequestStatus.PENDING_HR:
        steps[0].status = 'completed';
        steps[1].status = 'completed';
        steps[2].status = 'current';
        break;
        
      case RequestStatus.APPROVED:
        steps[0].status = 'completed';
        steps[1].status = 'completed';
        steps[2].status = 'completed';
        break;
        
      case RequestStatus.REJECTED_MANAGER:
        steps[0].status = 'completed';
        steps[1].status = 'rejected';
        break;
        
      case RequestStatus.REJECTED_HR:
        steps[0].status = 'completed';
        steps[1].status = 'completed';
        steps[2].status = 'rejected';
        break;
        
      case RequestStatus.CANCELLED:
        steps[0].status = 'rejected';
        break;
    }
    
    return steps;
  };
  
  const steps = getWorkflowSteps();
  
  // -------------------------------------------------------------------------
  // STATUS BADGE
  // -------------------------------------------------------------------------
  
  const getStatusBadge = () => {
    const statusConfig: Record<RequestStatus, { class: string; labelEn: string; labelFr: string }> = {
      [RequestStatus.DRAFT]: { class: 'badge-gray', labelEn: 'Draft', labelFr: 'Brouillon' },
      [RequestStatus.PENDING_MANAGER]: { class: 'badge-warning', labelEn: 'Pending Manager', labelFr: 'En attente du Responsable' },
      [RequestStatus.PENDING_HR]: { class: 'badge-primary', labelEn: 'Pending HR', labelFr: 'En attente des RH' },
      [RequestStatus.APPROVED]: { class: 'badge-success', labelEn: 'Approved', labelFr: 'Approuvé' },
      [RequestStatus.REJECTED_MANAGER]: { class: 'badge-error', labelEn: 'Rejected by Manager', labelFr: 'Refusé par le Responsable' },
      [RequestStatus.REJECTED_HR]: { class: 'badge-error', labelEn: 'Rejected by HR', labelFr: 'Refusé par les RH' },
      [RequestStatus.CANCELLED]: { class: 'badge-gray', labelEn: 'Cancelled', labelFr: 'Annulé' },
    };
    
    const config = statusConfig[request.status];
    return (
      <span className={config.class}>
        {language === Language.FR ? config.labelFr : config.labelEn}
      </span>
    );
  };
  
  // -------------------------------------------------------------------------
  // HANDLERS
  // -------------------------------------------------------------------------
  
  const handleApprove = async () => {
    if (onApprove) {
      await onApprove(comments);
      setComments('');
    }
  };
  
  const handleReject = async () => {
    if (!comments.trim()) {
      // Comments required for rejection
      return;
    }
    
    if (onReject) {
      await onReject(comments);
      setComments('');
      setShowRejectConfirm(false);
    }
  };
  
  // -------------------------------------------------------------------------
  // RENDER
  // -------------------------------------------------------------------------
  
  return (
    <div className="card">
      <div className="card-header flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          {t('approval.title')}
        </h3>
        {getStatusBadge()}
      </div>
      
      <div className="card-body">
        {/* Workflow Steps */}
        <div className="relative">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-start mb-8 last:mb-0">
              {/* Step Icon */}
              <div className="flex-shrink-0 relative z-10">
                <div
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center
                    ${step.status === 'completed' ? 'bg-success-100 dark:bg-success-900/30' : ''}
                    ${step.status === 'current' ? 'bg-primary-100 dark:bg-primary-900/30 ring-2 ring-primary-500' : ''}
                    ${step.status === 'pending' ? 'bg-gray-100 dark:bg-gray-700' : ''}
                    ${step.status === 'rejected' ? 'bg-error-100 dark:bg-error-900/30' : ''}
                  `}
                >
                  {step.status === 'completed' && (
                    <CheckCircleIcon className="w-6 h-6 text-success-600 dark:text-success-400" />
                  )}
                  {step.status === 'current' && (
                    <ClockIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  )}
                  {step.status === 'pending' && (
                    <step.icon className="w-6 h-6 text-gray-400" />
                  )}
                  {step.status === 'rejected' && (
                    <XCircleIcon className="w-6 h-6 text-error-600 dark:text-error-400" />
                  )}
                </div>
                
                {/* Connecting Line */}
                {index < steps.length - 1 && (
                  <div
                    className={`
                      absolute top-10 left-5 w-0.5 h-16 -translate-x-1/2
                      ${step.status === 'completed' ? 'bg-success-300 dark:bg-success-700' : 'bg-gray-200 dark:bg-gray-700'}
                    `}
                  />
                )}
              </div>
              
              {/* Step Content */}
              <div className="ml-4 flex-1">
                <div className="flex items-center justify-between">
                  <h4
                    className={`
                      font-medium
                      ${step.status === 'completed' ? 'text-success-700 dark:text-success-400' : ''}
                      ${step.status === 'current' ? 'text-primary-700 dark:text-primary-400' : ''}
                      ${step.status === 'pending' ? 'text-gray-500 dark:text-gray-400' : ''}
                      ${step.status === 'rejected' ? 'text-error-700 dark:text-error-400' : ''}
                    `}
                  >
                    {t(`approval.step${step.number}`)}
                  </h4>
                  
                  {step.actionDate && (
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(step.actionDate).toLocaleDateString(language === Language.FR ? 'fr-FR' : 'en-US', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                </div>
                
                {/* Actor Info */}
                {step.actor && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {step.actor.firstName} {step.actor.lastName}
                  </p>
                )}
                
                {/* Comments */}
                {step.comments && (
                  <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <p className="text-sm text-gray-700 dark:text-gray-300 italic">
                      "{step.comments}"
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        
        {/* Approval Actions */}
        {canApprove && (request.status === RequestStatus.PENDING_MANAGER || request.status === RequestStatus.PENDING_HR) && (
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-4">
              {t('approval.pendingApproval')}
            </h4>
            
            {/* Comments Input */}
            <div className="mb-4">
              <label className="form-label">{t('approval.comments')}</label>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder={t('approval.commentsPlaceholder')}
                className="form-input min-h-[80px]"
              />
              {showRejectConfirm && !comments.trim() && (
                <p className="form-error">{t('approval.commentsRequiredForRejection')}</p>
              )}
            </div>
            
            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              {!showRejectConfirm ? (
                <>
                  <button
                    onClick={handleApprove}
                    disabled={isLoading}
                    className="btn-success flex-1"
                  >
                    {isLoading ? (
                      <div className="spinner spinner-sm mr-2" />
                    ) : (
                      <CheckCircleIcon className="w-5 h-5 mr-2" />
                    )}
                    {t('approval.approve')}
                  </button>
                  
                  <button
                    onClick={() => setShowRejectConfirm(true)}
                    disabled={isLoading}
                    className="btn-danger flex-1"
                  >
                    <XCircleIcon className="w-5 h-5 mr-2" />
                    {t('approval.reject')}
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setShowRejectConfirm(false)}
                    className="btn-secondary flex-1"
                  >
                    {t('common.cancel')}
                  </button>
                  
                  <button
                    onClick={handleReject}
                    disabled={isLoading || !comments.trim()}
                    className="btn-danger flex-1"
                  >
                    {isLoading ? (
                      <div className="spinner spinner-sm mr-2" />
                    ) : (
                      <XCircleIcon className="w-5 h-5 mr-2" />
                    )}
                    {t('approval.confirmReject')}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApprovalWorkflow;

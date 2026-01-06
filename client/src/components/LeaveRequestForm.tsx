// ============================================================================
// LEAVE REQUEST FORM COMPONENT
// React Component with Full Form Logic
// ============================================================================

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm, Controller } from 'react-hook-form';
import { 
  CalendarIcon, 
  DocumentArrowUpIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { 
  LeaveType, 
  LeaveRequestCreateDTO, 
  LeaveEligibility,
  SectorType 
} from '../../../shared/types';
import { useAuthStore } from '@/stores';

// ============================================================================
// TYPES
// ============================================================================

interface LeaveRequestFormProps {
  onSubmit: (data: LeaveRequestCreateDTO) => Promise<void>;
  onSaveDraft: (data: LeaveRequestCreateDTO) => Promise<void>;
  onCheckEligibility: (data: LeaveRequestCreateDTO) => Promise<LeaveEligibility>;
  initialData?: Partial<LeaveRequestCreateDTO>;
  isLoading?: boolean;
}

interface FormData {
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  isHalfDayStart: boolean;
  isHalfDayEnd: boolean;
  reason: string;
  expectedDueDate?: string;
}

// ============================================================================
// COMPONENT
// ============================================================================

export const LeaveRequestForm: React.FC<LeaveRequestFormProps> = ({
  onSubmit,
  onSaveDraft,
  onCheckEligibility,
  initialData,
  isLoading = false,
}) => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  
  // State
  const [eligibility, setEligibility] = useState<LeaveEligibility | null>(null);
  const [isCheckingEligibility, setIsCheckingEligibility] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  
  // Form setup
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<FormData>({
    defaultValues: {
      leaveType: initialData?.leaveType || LeaveType.ANNUAL,
      startDate: initialData?.startDate ? new Date(initialData.startDate).toISOString().split('T')[0] : '',
      endDate: initialData?.endDate ? new Date(initialData.endDate).toISOString().split('T')[0] : '',
      isHalfDayStart: initialData?.isHalfDayStart || false,
      isHalfDayEnd: initialData?.isHalfDayEnd || false,
      reason: initialData?.reason || '',
      expectedDueDate: initialData?.expectedDueDate ? new Date(initialData.expectedDueDate).toISOString().split('T')[0] : '',
    },
  });
  
  // Watch form values for eligibility check
  const watchedLeaveType = watch('leaveType');
  const watchedStartDate = watch('startDate');
  const watchedEndDate = watch('endDate');
  const watchedIsHalfDayStart = watch('isHalfDayStart');
  const watchedIsHalfDayEnd = watch('isHalfDayEnd');
  
  // -------------------------------------------------------------------------
  // LEAVE TYPE OPTIONS (filtered by sector and gender)
  // -------------------------------------------------------------------------
  
  const getAvailableLeaveTypes = (): { value: LeaveType; labelKey: string; disabled: boolean; reason?: string }[] => {
    const allTypes = [
      { value: LeaveType.ANNUAL, labelKey: 'leaveTypes.ANNUAL', disabled: false },
      { value: LeaveType.SICK, labelKey: 'leaveTypes.SICK', disabled: false },
      { value: LeaveType.MATERNITY, labelKey: 'leaveTypes.MATERNITY', disabled: user?.gender !== 'FEMALE', reason: 'GENDER_RESTRICTION' },
      { value: LeaveType.PATERNITY, labelKey: 'leaveTypes.PATERNITY', disabled: user?.gender !== 'MALE' || user?.sector === SectorType.PRIVATE, reason: user?.sector === SectorType.PRIVATE ? 'PRIVATE_SECTOR' : 'GENDER_RESTRICTION' },
      { value: LeaveType.BEREAVEMENT, labelKey: 'leaveTypes.BEREAVEMENT', disabled: false },
      { value: LeaveType.MARRIAGE, labelKey: 'leaveTypes.MARRIAGE', disabled: false },
      { value: LeaveType.UNPAID, labelKey: 'leaveTypes.UNPAID', disabled: false },
    ];
    
    return allTypes;
  };
  
  // -------------------------------------------------------------------------
  // ELIGIBILITY CHECK
  // -------------------------------------------------------------------------
  
  useEffect(() => {
    const checkEligibility = async () => {
      if (!watchedLeaveType || !watchedStartDate || !watchedEndDate) {
        setEligibility(null);
        return;
      }
      
      setIsCheckingEligibility(true);
      
      try {
        const result = await onCheckEligibility({
          leaveType: watchedLeaveType,
          startDate: new Date(watchedStartDate),
          endDate: new Date(watchedEndDate),
          isHalfDayStart: watchedIsHalfDayStart,
          isHalfDayEnd: watchedIsHalfDayEnd,
        });
        setEligibility(result);
      } catch (error) {
        console.error('Eligibility check failed:', error);
      } finally {
        setIsCheckingEligibility(false);
      }
    };
    
    const debounceTimer = setTimeout(checkEligibility, 500);
    return () => clearTimeout(debounceTimer);
  }, [watchedLeaveType, watchedStartDate, watchedEndDate, watchedIsHalfDayStart, watchedIsHalfDayEnd]);
  
  // -------------------------------------------------------------------------
  // HANDLERS
  // -------------------------------------------------------------------------
  
  const handleFormSubmit = async (data: FormData) => {
    const requestData: LeaveRequestCreateDTO = {
      leaveType: data.leaveType,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      isHalfDayStart: data.isHalfDayStart,
      isHalfDayEnd: data.isHalfDayEnd,
      reason: data.reason,
      expectedDueDate: data.expectedDueDate ? new Date(data.expectedDueDate) : undefined,
    };
    
    await onSubmit(requestData);
  };
  
  const handleSaveDraft = async () => {
    const data = watch();
    const requestData: LeaveRequestCreateDTO = {
      leaveType: data.leaveType,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      isHalfDayStart: data.isHalfDayStart,
      isHalfDayEnd: data.isHalfDayEnd,
      reason: data.reason,
      expectedDueDate: data.expectedDueDate ? new Date(data.expectedDueDate) : undefined,
    };
    
    await onSaveDraft(requestData);
  };
  
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      setUploadedFiles((prev) => [...prev, ...Array.from(files)]);
    }
  };
  
  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };
  
  // -------------------------------------------------------------------------
  // RENDER
  // -------------------------------------------------------------------------
  
  const isMaternityLeave = watchedLeaveType === LeaveType.MATERNITY;
  const requiresDocuments = eligibility?.requiresDocuments && eligibility.requiresDocuments.length > 0;
  
  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Leave Type Selection */}
      <div>
        <label className="form-label">{t('leaveRequest.leaveType')} *</label>
        <select
          {...register('leaveType', { required: t('validation.required') })}
          className="form-select"
        >
          <option value="">{t('leaveRequest.selectLeaveType')}</option>
          {getAvailableLeaveTypes().map((type) => (
            <option 
              key={type.value} 
              value={type.value}
              disabled={type.disabled}
            >
              {t(type.labelKey)} {type.disabled && `(${t(`validation.${type.reason?.toLowerCase()}`)})`}
            </option>
          ))}
        </select>
        {errors.leaveType && (
          <p className="form-error">{errors.leaveType.message}</p>
        )}
        
        {/* Leave Type Description */}
        {watchedLeaveType && (
          <p className="form-helper">
            {t(`leaveTypeDescriptions.${watchedLeaveType}`)}
          </p>
        )}
      </div>
      
      {/* Date Range */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="form-label">{t('leaveRequest.startDate')} *</label>
          <div className="relative">
            <input
              type="date"
              {...register('startDate', { required: t('validation.required') })}
              className="form-input pl-10"
              min={new Date().toISOString().split('T')[0]}
            />
            <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
          {errors.startDate && (
            <p className="form-error">{errors.startDate.message}</p>
          )}
          
          {/* Half Day Start */}
          <label className="flex items-center gap-2 mt-2">
            <input
              type="checkbox"
              {...register('isHalfDayStart')}
              className="form-checkbox"
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {t('leaveRequest.halfDayStart')}
            </span>
          </label>
        </div>
        
        <div>
          <label className="form-label">{t('leaveRequest.endDate')} *</label>
          <div className="relative">
            <input
              type="date"
              {...register('endDate', { 
                required: t('validation.required'),
                validate: (value) => {
                  if (watchedStartDate && value < watchedStartDate) {
                    return t('validation.endDateBeforeStart');
                  }
                  return true;
                }
              })}
              className="form-input pl-10"
              min={watchedStartDate || new Date().toISOString().split('T')[0]}
            />
            <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
          {errors.endDate && (
            <p className="form-error">{errors.endDate.message}</p>
          )}
          
          {/* Half Day End */}
          <label className="flex items-center gap-2 mt-2">
            <input
              type="checkbox"
              {...register('isHalfDayEnd')}
              className="form-checkbox"
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {t('leaveRequest.halfDayEnd')}
            </span>
          </label>
        </div>
      </div>
      
      {/* Maternity Leave: Expected Due Date */}
      {isMaternityLeave && (
        <div>
          <label className="form-label">{t('leaveRequest.expectedDueDate')} *</label>
          <div className="relative">
            <input
              type="date"
              {...register('expectedDueDate', { 
                required: isMaternityLeave ? t('validation.required') : false 
              })}
              className="form-input pl-10"
            />
            <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
          {errors.expectedDueDate && (
            <p className="form-error">{errors.expectedDueDate.message}</p>
          )}
        </div>
      )}
      
      {/* Reason */}
      <div>
        <label className="form-label">{t('leaveRequest.reason')}</label>
        <textarea
          {...register('reason')}
          className="form-input min-h-[100px]"
          placeholder={t('leaveRequest.reasonPlaceholder')}
        />
      </div>
      
      {/* Eligibility Status */}
      {eligibility && (
        <div className={`p-4 rounded-lg border ${
          eligibility.isEligible 
            ? 'bg-success-50 border-success-200 dark:bg-success-900/20 dark:border-success-800' 
            : 'bg-error-50 border-error-200 dark:bg-error-900/20 dark:border-error-800'
        }`}>
          <div className="flex items-start gap-3">
            {eligibility.isEligible ? (
              <CheckCircleIcon className="w-5 h-5 text-success-600 dark:text-success-400 flex-shrink-0 mt-0.5" />
            ) : (
              <ExclamationTriangleIcon className="w-5 h-5 text-error-600 dark:text-error-400 flex-shrink-0 mt-0.5" />
            )}
            
            <div className="flex-1">
              <p className={`font-medium ${
                eligibility.isEligible 
                  ? 'text-success-800 dark:text-success-300' 
                  : 'text-error-800 dark:text-error-300'
              }`}>
                {eligibility.isEligible 
                  ? t('common.success') 
                  : t('validation.insufficientBalance')
                }
              </p>
              
              <p className="text-sm mt-1 text-gray-600 dark:text-gray-400">
                {t('leaveRequest.totalDays')}: <strong>{eligibility.requestedDays}</strong> | 
                {t('balance.available')}: <strong>{eligibility.availableDays}</strong>
              </p>
              
              {/* Errors */}
              {eligibility.errors.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {eligibility.errors.map((error, index) => (
                    <li key={index} className="text-sm text-error-700 dark:text-error-400">
                      • {user?.preferredLanguage === 'fr' ? error.messageFr : error.messageEn}
                    </li>
                  ))}
                </ul>
              )}
              
              {/* Warnings */}
              {eligibility.warnings.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {eligibility.warnings.map((warning, index) => (
                    <li key={index} className="text-sm text-warning-700 dark:text-warning-400 flex items-start gap-1">
                      <InformationCircleIcon className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      {user?.preferredLanguage === 'fr' ? warning.messageFr : warning.messageEn}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Document Upload */}
      {requiresDocuments && (
        <div>
          <label className="form-label">
            {t('leaveRequest.attachments')} *
          </label>
          
          <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
            <DocumentArrowUpIcon className="w-10 h-10 mx-auto text-gray-400" />
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {t('leaveRequest.uploadDocument')}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {eligibility?.requiresDocuments?.map((doc) => t(`leaveRequest.${doc.toLowerCase()}`)).join(', ')}
            </p>
            
            <input
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileUpload}
              className="mt-4"
            />
          </div>
          
          {/* Uploaded Files List */}
          {uploadedFiles.length > 0 && (
            <ul className="mt-3 space-y-2">
              {uploadedFiles.map((file, index) => (
                <li 
                  key={index}
                  className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded"
                >
                  <span className="text-sm truncate">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="text-error-500 hover:text-error-700 text-sm"
                  >
                    {t('common.delete')}
                  </button>
                </li>
              ))}
            </ul>
          )}
          
          {/* Medical Certificate Warning */}
          {(watchedLeaveType === LeaveType.SICK || watchedLeaveType === LeaveType.MATERNITY) && (
            <p className="form-helper text-warning-600 dark:text-warning-400">
              <InformationCircleIcon className="inline w-4 h-4 mr-1" />
              {t('leaveRequest.medicalCertificateRequired')}
            </p>
          )}
        </div>
      )}
      
      {/* Form Actions */}
      <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
        <button
          type="button"
          onClick={handleSaveDraft}
          disabled={isLoading || !isDirty}
          className="btn-secondary flex-1"
        >
          {t('leaveRequest.saveDraft')}
        </button>
        
        <button
          type="submit"
          disabled={isLoading || !eligibility?.isEligible}
          className="btn-primary flex-1"
        >
          {isLoading ? (
            <>
              <div className="spinner spinner-sm mr-2" />
              {t('common.loading')}
            </>
          ) : (
            t('leaveRequest.submitRequest')
          )}
        </button>
      </div>
    </form>
  );
};

export default LeaveRequestForm;

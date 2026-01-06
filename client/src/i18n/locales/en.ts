// ============================================================================
// ENGLISH TRANSLATIONS - Leave Management Application
// Techie Theo
// ============================================================================

import { TranslationKeys } from './fr';

export const en: TranslationKeys = {
  // -------------------------------------------------------------------------
  // Common
  // -------------------------------------------------------------------------
  common: {
    appName: 'Leave Management',
    appTagline: 'Techie Theo',
    loading: 'Loading...',
    save: 'Save',
    cancel: 'Cancel',
    submit: 'Submit',
    delete: 'Delete',
    edit: 'Edit',
    view: 'View',
    search: 'Search',
    filter: 'Filter',
    reset: 'Reset',
    confirm: 'Confirm',
    yes: 'Yes',
    no: 'No',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
    close: 'Close',
    actions: 'Actions',
    status: 'Status',
    date: 'Date',
    from: 'From',
    to: 'To',
    days: 'days',
    day: 'day',
    required: 'Required',
    optional: 'Optional',
    noData: 'No data available',
    error: 'Error',
    success: 'Success',
    warning: 'Warning',
    info: 'Information',
  },

  // -------------------------------------------------------------------------
  // Navigation
  // -------------------------------------------------------------------------
  nav: {
    dashboard: 'Dashboard',
    myLeaves: 'My Leaves',
    newRequest: 'New Request',
    calendar: 'Calendar',
    team: 'My Team',
    approvals: 'Approvals',
    reports: 'Reports',
    settings: 'Settings',
    profile: 'My Profile',
    logout: 'Logout',
    help: 'Help',
  },

  // -------------------------------------------------------------------------
  // Authentication
  // -------------------------------------------------------------------------
  auth: {
    login: 'Login',
    logout: 'Logout',
    email: 'Email Address',
    password: 'Password',
    rememberMe: 'Remember me',
    forgotPassword: 'Forgot password?',
    resetPassword: 'Reset Password',
    loginButton: 'Sign In',
    loginError: 'Invalid email or password',
    sessionExpired: 'Your session has expired. Please log in again.',
    unauthorized: 'You do not have access to this resource.',
  },

  // -------------------------------------------------------------------------
  // Dashboard
  // -------------------------------------------------------------------------
  dashboard: {
    welcome: 'Welcome',
    overview: 'Overview',
    quickActions: 'Quick Actions',
    pendingRequests: 'Pending Requests',
    approvedThisMonth: 'Approved This Month',
    rejectedThisMonth: 'Rejected This Month',
    upcomingLeaves: 'Upcoming Leaves',
    recentActivity: 'Recent Activity',
    myBalance: 'My Leave Balance',
    teamOnLeave: 'Team On Leave',
    pendingApprovals: 'Pending Approvals',
    noUpcomingLeaves: 'No upcoming leaves',
    noPendingRequests: 'No pending requests',
  },

  // -------------------------------------------------------------------------
  // Leave Types (Haitian Labor Code)
  // -------------------------------------------------------------------------
  leaveTypes: {
    ANNUAL: 'Annual Leave',
    SICK: 'Sick Leave',
    MATERNITY: 'Maternity Leave',
    PATERNITY: 'Paternity Leave',
    UNPAID: 'Unpaid Leave',
    BEREAVEMENT: 'Bereavement Leave',
    MARRIAGE: 'Marriage Leave',
    SPECIAL: 'Special Leave',
  },

  leaveTypeDescriptions: {
    ANNUAL: 'Minimum 15 days per year after 1 year of service',
    SICK: '15 days per year with mandatory medical certificate',
    MATERNITY: '12 weeks - must start at least 4 weeks before due date',
    PATERNITY: '5 days for new fathers',
    UNPAID: 'Unpaid leave subject to employer approval',
    BEREAVEMENT: 'Death of a family member',
    MARRIAGE: 'For your wedding',
    SPECIAL: 'Special circumstances',
  },

  // -------------------------------------------------------------------------
  // Request Status
  // -------------------------------------------------------------------------
  status: {
    DRAFT: 'Draft',
    PENDING_MANAGER: 'Pending Manager Approval',
    PENDING_HR: 'Pending HR Approval',
    APPROVED: 'Approved',
    REJECTED_MANAGER: 'Rejected by Manager',
    REJECTED_HR: 'Rejected by HR',
    CANCELLED: 'Cancelled',
  },

  statusDescriptions: {
    DRAFT: 'Request saved but not submitted',
    PENDING_MANAGER: 'Awaiting approval from your direct supervisor',
    PENDING_HR: 'Manager approved, awaiting HR validation',
    APPROVED: 'Request approved - Leave confirmed',
    REJECTED_MANAGER: 'Request rejected by your manager',
    REJECTED_HR: 'Request rejected by Human Resources',
    CANCELLED: 'Request cancelled by employee',
  },

  // -------------------------------------------------------------------------
  // Leave Request Form
  // -------------------------------------------------------------------------
  leaveRequest: {
    title: 'New Leave Request',
    editTitle: 'Edit Request',
    viewTitle: 'Request Details',
    
    // Form fields
    leaveType: 'Leave Type',
    selectLeaveType: 'Select leave type',
    startDate: 'Start Date',
    endDate: 'End Date',
    halfDayStart: 'Half-day (start)',
    halfDayEnd: 'Half-day (end)',
    reason: 'Reason for request',
    reasonPlaceholder: 'Describe the reason for your request...',
    totalDays: 'Total days',
    
    // Maternity specific
    expectedDueDate: 'Expected Due Date',
    
    // Documents
    attachments: 'Attachments',
    uploadDocument: 'Upload Document',
    medicalCertificate: 'Medical Certificate',
    medicalCertificateRequired: 'A medical certificate is required for this leave type',
    pregnancyConfirmation: 'Pregnancy Confirmation',
    
    // Actions
    saveDraft: 'Save as Draft',
    submitRequest: 'Submit Request',
    cancelRequest: 'Cancel Request',
    
    // Messages
    submitSuccess: 'Request submitted successfully',
    submitError: 'Error submitting request',
    draftSaved: 'Draft saved',
    requestCancelled: 'Request cancelled',
  },

  // -------------------------------------------------------------------------
  // Approval Workflow
  // -------------------------------------------------------------------------
  approval: {
    title: 'Request Approvals',
    pendingApproval: 'Pending Approval',
    
    // Steps
    step1: 'Step 1: Submission',
    step2: 'Step 2: Manager Validation',
    step3: 'Step 3: HR Validation',
    
    // Actions
    approve: 'Approve',
    reject: 'Reject',
    comments: 'Comments',
    commentsPlaceholder: 'Add a comment (optional)...',
    commentsRequiredForRejection: 'A comment is required for rejection',
    
    // Confirmations
    confirmApprove: 'Are you sure you want to approve this request?',
    confirmReject: 'Are you sure you want to reject this request?',
    
    // Messages
    approveSuccess: 'Request approved',
    rejectSuccess: 'Request rejected',
    approveError: 'Error approving request',
    rejectError: 'Error rejecting request',
    
    // Info
    managerApprovedOn: 'Manager approved on',
    hrApprovedOn: 'HR approved on',
    managerRejectedOn: 'Manager rejected on',
    hrRejectedOn: 'HR rejected on',
  },

  // -------------------------------------------------------------------------
  // Leave Balance
  // -------------------------------------------------------------------------
  balance: {
    title: 'Leave Balance',
    available: 'Available',
    entitled: 'Entitled',
    used: 'Used',
    pending: 'Pending',
    carriedOver: 'Carried Over',
    year: 'Year',
    
    // Force Majeure
    forceMajeure: 'Force Majeure',
    forceMajeureEnabled: 'Accumulation allowed (Force Majeure)',
    forceMajeureReason: 'Force majeure reason',
    
    // Warnings
    lowBalance: 'Low balance',
    noBalance: 'No balance remaining',
    insufficientBalance: 'Insufficient balance for this request',
  },

  // -------------------------------------------------------------------------
  // User & Profile
  // -------------------------------------------------------------------------
  user: {
    profile: 'Profile',
    personalInfo: 'Personal Information',
    employmentInfo: 'Employment Information',
    preferences: 'Preferences',
    
    // Fields
    firstName: 'First Name',
    lastName: 'Last Name',
    email: 'Email',
    phone: 'Phone',
    employeeId: 'Employee ID',
    department: 'Department',
    manager: 'Manager',
    jobTitle: 'Job Title',
    hireDate: 'Hire Date',
    yearsOfService: 'Years of Service',
    
    // Roles
    role: 'Role',
    roles: {
      EMPLOYEE: 'Employee',
      MANAGER: 'Manager',
      HR_ADMIN: 'HR Administrator',
      SUPER_ADMIN: 'Super Administrator',
    },
  },

  // -------------------------------------------------------------------------
  // Settings
  // -------------------------------------------------------------------------
  settings: {
    title: 'Settings',
    
    // Language
    language: 'Language',
    languageDescription: 'Choose interface language',
    french: 'French',
    english: 'English',
    
    // Theme
    theme: 'Theme',
    themeDescription: 'Choose interface theme',
    lightMode: 'Light Mode',
    darkMode: 'Dark Mode',
    
    // Notifications
    notifications: 'Notifications',
    emailNotifications: 'Email Notifications',
    
    // Save
    saveSettings: 'Save Settings',
    settingsSaved: 'Settings saved',
  },

  // -------------------------------------------------------------------------
  // Validation Messages
  // -------------------------------------------------------------------------
  validation: {
    required: 'This field is required',
    invalidEmail: 'Invalid email address',
    invalidDate: 'Invalid date',
    endDateBeforeStart: 'End date must be after start date',
    insufficientBalance: 'Insufficient leave balance',
    medicalCertificateRequired: 'A medical certificate is required',
    minServiceRequired: 'Minimum service required: {months} months',
    maternityDateConstraint: 'Maternity leave must start at least 4 weeks before due date',
    paternityNotAvailable: 'Paternity leave is not available in the private sector',
    documentRequired: 'Document required: {type}',
    dateInPast: 'Date cannot be in the past',
    maxDaysExceeded: 'Maximum number of days exceeded',
  },

  // -------------------------------------------------------------------------
  // Legal Information (Haitian Labor Code)
  // -------------------------------------------------------------------------
  legal: {
    title: 'Legal Information',
    laborCode: 'Haitian Labor Code',
    
    annualLeaveInfo: 
      'In accordance with Articles 148-165 of the Labor Code, every worker is entitled to ' +
      'paid annual leave of at least 15 working days after one year of service.',
    
    sickLeaveInfo:
      'Sick leave is granted for a maximum of 15 days per year, ' +
      'upon presentation of a medical certificate.',
    
    maternityLeaveInfo:
      'Pregnant workers are entitled to 12 weeks of maternity leave, ' +
      'including 4 mandatory weeks before the expected delivery date.',
    
    publicSectorBonuses:
      'For public servants:\n' +
      '• 0-5 years of service: 15 days\n' +
      '• 6-10 years of service: 20 days\n' +
      '• 11+ years of service: 25 days',
    
    nonCumulative:
      'Important: Annual leave is NON-cumulative and must be taken within the year, ' +
      'except in cases of duly justified force majeure (maximum 2 years accumulation).',
  },

  // -------------------------------------------------------------------------
  // Error Messages
  // -------------------------------------------------------------------------
  errors: {
    generic: 'An error occurred. Please try again.',
    network: 'Connection error. Check your internet connection.',
    notFound: 'Resource not found.',
    unauthorized: 'Unauthorized access.',
    forbidden: 'Action not permitted.',
    serverError: 'Server error. Please try again later.',
    validationError: 'Please correct the errors below.',
  },

  // -------------------------------------------------------------------------
  // Notifications
  // -------------------------------------------------------------------------
  notifications: {
    title: 'Notifications',
    markAsRead: 'Mark as read',
    markAllAsRead: 'Mark all as read',
    noNotifications: 'No notifications',
    
    // Notification types
    requestSubmitted: 'Your request has been submitted',
    requestApproved: 'Your request has been approved',
    requestRejected: 'Your request has been rejected',
    pendingApproval: 'New request pending approval',
    leaveReminder: 'Reminder: Your leave starts soon',
  },

  // -------------------------------------------------------------------------
  // Calendar
  // -------------------------------------------------------------------------
  calendar: {
    title: 'Calendar',
    myLeaves: 'My Leaves',
    teamLeaves: 'Team Leaves',
    publicHolidays: 'Public Holidays',
    today: 'Today',
    month: 'Month',
    week: 'Week',
    
    // Months
    months: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ],
    
    // Days
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  },

  // -------------------------------------------------------------------------
  // Reports
  // -------------------------------------------------------------------------
  reports: {
    title: 'Reports',
    leaveReport: 'Leave Report',
    balanceReport: 'Balance Report',
    departmentReport: 'Department Report',
    exportPDF: 'Export to PDF',
    exportExcel: 'Export to Excel',
    dateRange: 'Date Range',
    selectDepartment: 'Select department',
    allDepartments: 'All departments',
  },
};

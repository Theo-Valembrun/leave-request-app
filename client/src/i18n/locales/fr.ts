// ============================================================================
// FRENCH TRANSLATIONS - Leave Management Application
// Système de Gestion des Congés - Techie Theo
// ============================================================================

export const fr = {
  // -------------------------------------------------------------------------
  // Common
  // -------------------------------------------------------------------------
  common: {
    appName: 'Gestion des Congés',
    appTagline: 'Techie Theo',
    loading: 'Chargement...',
    save: 'Enregistrer',
    cancel: 'Annuler',
    submit: 'Soumettre',
    delete: 'Supprimer',
    edit: 'Modifier',
    view: 'Voir',
    search: 'Rechercher',
    filter: 'Filtrer',
    reset: 'Réinitialiser',
    confirm: 'Confirmer',
    yes: 'Oui',
    no: 'Non',
    back: 'Retour',
    next: 'Suivant',
    previous: 'Précédent',
    close: 'Fermer',
    actions: 'Actions',
    status: 'Statut',
    date: 'Date',
    from: 'Du',
    to: 'Au',
    days: 'jours',
    day: 'jour',
    required: 'Requis',
    optional: 'Optionnel',
    noData: 'Aucune donnée disponible',
    error: 'Erreur',
    success: 'Succès',
    warning: 'Avertissement',
    info: 'Information',
  },

  // -------------------------------------------------------------------------
  // Navigation
  // -------------------------------------------------------------------------
  nav: {
    dashboard: 'Tableau de Bord',
    myLeaves: 'Mes Congés',
    newRequest: 'Nouvelle Demande',
    calendar: 'Calendrier',
    team: 'Mon Équipe',
    approvals: 'Approbations',
    reports: 'Rapports',
    settings: 'Paramètres',
    profile: 'Mon Profil',
    logout: 'Déconnexion',
    help: 'Aide',
  },

  // -------------------------------------------------------------------------
  // Authentication
  // -------------------------------------------------------------------------
  auth: {
    login: 'Connexion',
    logout: 'Déconnexion',
    email: 'Adresse e-mail',
    password: 'Mot de passe',
    rememberMe: 'Se souvenir de moi',
    forgotPassword: 'Mot de passe oublié?',
    resetPassword: 'Réinitialiser le mot de passe',
    loginButton: 'Se Connecter',
    loginError: 'Email ou mot de passe incorrect',
    sessionExpired: 'Votre session a expiré. Veuillez vous reconnecter.',
    unauthorized: 'Vous n\'avez pas accès à cette ressource.',
  },

  // -------------------------------------------------------------------------
  // Dashboard
  // -------------------------------------------------------------------------
  dashboard: {
    welcome: 'Bienvenue',
    overview: 'Vue d\'ensemble',
    quickActions: 'Actions Rapides',
    pendingRequests: 'Demandes en attente',
    approvedThisMonth: 'Approuvés ce mois',
    rejectedThisMonth: 'Refusés ce mois',
    upcomingLeaves: 'Congés à venir',
    recentActivity: 'Activité récente',
    myBalance: 'Mon Solde de Congés',
    teamOnLeave: 'Équipe en congé',
    pendingApprovals: 'En attente d\'approbation',
    noUpcomingLeaves: 'Aucun congé prévu',
    noPendingRequests: 'Aucune demande en attente',
  },

  // -------------------------------------------------------------------------
  // Leave Types (Haitian Labor Code)
  // -------------------------------------------------------------------------
  leaveTypes: {
    ANNUAL: 'Congé Annuel',
    SICK: 'Congé Maladie',
    MATERNITY: 'Congé Maternité',
    PATERNITY: 'Congé Paternité',
    UNPAID: 'Congé Sans Solde',
    BEREAVEMENT: 'Congé de Deuil',
    MARRIAGE: 'Congé de Mariage',
    SPECIAL: 'Congé Spécial',
  },

  leaveTypeDescriptions: {
    ANNUAL: 'Minimum 15 jours par an après 1 an de service',
    SICK: '15 jours par an avec certificat médical obligatoire',
    MATERNITY: '12 semaines - doit commencer au moins 4 semaines avant la date prévue',
    PATERNITY: '5 jours pour les nouveaux pères',
    UNPAID: 'Congé non rémunéré sur accord de l\'employeur',
    BEREAVEMENT: 'Décès d\'un membre de la famille',
    MARRIAGE: 'Pour votre mariage',
    SPECIAL: 'Circonstances spéciales',
  },

  // -------------------------------------------------------------------------
  // Request Status
  // -------------------------------------------------------------------------
  status: {
    DRAFT: 'Brouillon',
    PENDING_MANAGER: 'En attente du Responsable',
    PENDING_HR: 'En attente des RH',
    APPROVED: 'Approuvé',
    REJECTED_MANAGER: 'Refusé par le Responsable',
    REJECTED_HR: 'Refusé par les RH',
    CANCELLED: 'Annulé',
  },

  statusDescriptions: {
    DRAFT: 'Demande sauvegardée mais non soumise',
    PENDING_MANAGER: 'En attente de validation par votre responsable direct',
    PENDING_HR: 'Approuvé par le responsable, en attente de validation RH',
    APPROVED: 'Demande approuvée - Congé confirmé',
    REJECTED_MANAGER: 'Demande refusée par votre responsable',
    REJECTED_HR: 'Demande refusée par les Ressources Humaines',
    CANCELLED: 'Demande annulée par l\'employé',
  },

  // -------------------------------------------------------------------------
  // Leave Request Form
  // -------------------------------------------------------------------------
  leaveRequest: {
    title: 'Nouvelle Demande de Congé',
    editTitle: 'Modifier la Demande',
    viewTitle: 'Détails de la Demande',
    
    // Form fields
    leaveType: 'Type de Congé',
    selectLeaveType: 'Sélectionnez le type de congé',
    startDate: 'Date de Début',
    endDate: 'Date de Fin',
    halfDayStart: 'Demi-journée (début)',
    halfDayEnd: 'Demi-journée (fin)',
    reason: 'Motif de la demande',
    reasonPlaceholder: 'Décrivez la raison de votre demande...',
    totalDays: 'Nombre total de jours',
    
    // Maternity specific
    expectedDueDate: 'Date d\'accouchement prévue',
    
    // Documents
    attachments: 'Pièces Jointes',
    uploadDocument: 'Télécharger un document',
    medicalCertificate: 'Certificat Médical',
    medicalCertificateRequired: 'Un certificat médical est requis pour ce type de congé',
    pregnancyConfirmation: 'Confirmation de Grossesse',
    
    // Actions
    saveDraft: 'Sauvegarder comme brouillon',
    submitRequest: 'Soumettre la demande',
    cancelRequest: 'Annuler la demande',
    
    // Messages
    submitSuccess: 'Demande soumise avec succès',
    submitError: 'Erreur lors de la soumission',
    draftSaved: 'Brouillon enregistré',
    requestCancelled: 'Demande annulée',
  },

  // -------------------------------------------------------------------------
  // Approval Workflow
  // -------------------------------------------------------------------------
  approval: {
    title: 'Approbation des Demandes',
    pendingApproval: 'En attente d\'approbation',
    
    // Steps
    step1: 'Étape 1: Soumission',
    step2: 'Étape 2: Validation Responsable',
    step3: 'Étape 3: Validation RH',
    
    // Actions
    approve: 'Approuver',
    reject: 'Refuser',
    comments: 'Commentaires',
    commentsPlaceholder: 'Ajoutez un commentaire (optionnel)...',
    commentsRequiredForRejection: 'Un commentaire est requis pour un refus',
    
    // Confirmations
    confirmApprove: 'Êtes-vous sûr de vouloir approuver cette demande?',
    confirmReject: 'Êtes-vous sûr de vouloir refuser cette demande?',
    
    // Messages
    approveSuccess: 'Demande approuvée',
    rejectSuccess: 'Demande refusée',
    approveError: 'Erreur lors de l\'approbation',
    rejectError: 'Erreur lors du refus',
    
    // Info
    managerApprovedOn: 'Approuvé par le responsable le',
    hrApprovedOn: 'Approuvé par les RH le',
    managerRejectedOn: 'Refusé par le responsable le',
    hrRejectedOn: 'Refusé par les RH le',
  },

  // -------------------------------------------------------------------------
  // Leave Balance
  // -------------------------------------------------------------------------
  balance: {
    title: 'Solde de Congés',
    available: 'Disponible',
    entitled: 'Acquis',
    used: 'Utilisé',
    pending: 'En attente',
    carriedOver: 'Reporté',
    year: 'Année',
    
    // Force Majeure
    forceMajeure: 'Force Majeure',
    forceMajeureEnabled: 'Accumulation autorisée (Force Majeure)',
    forceMajeureReason: 'Raison de la force majeure',
    
    // Warnings
    lowBalance: 'Solde faible',
    noBalance: 'Solde épuisé',
    insufficientBalance: 'Solde insuffisant pour cette demande',
  },

  // -------------------------------------------------------------------------
  // User & Profile
  // -------------------------------------------------------------------------
  user: {
    profile: 'Profil',
    personalInfo: 'Informations Personnelles',
    employmentInfo: 'Informations Professionnelles',
    preferences: 'Préférences',
    
    // Fields
    firstName: 'Prénom',
    lastName: 'Nom',
    email: 'E-mail',
    phone: 'Téléphone',
    employeeId: 'Matricule',
    department: 'Département',
    manager: 'Responsable',
    jobTitle: 'Poste',
    hireDate: 'Date d\'embauche',
    yearsOfService: 'Années de service',
    
    // Roles
    role: 'Rôle',
    roles: {
      EMPLOYEE: 'Employé',
      MANAGER: 'Responsable',
      HR_ADMIN: 'Administrateur RH',
      SUPER_ADMIN: 'Super Administrateur',
    },
  },

  // -------------------------------------------------------------------------
  // Settings
  // -------------------------------------------------------------------------
  settings: {
    title: 'Paramètres',
    
    // Language
    language: 'Langue',
    languageDescription: 'Choisissez la langue de l\'interface',
    french: 'Français',
    english: 'Anglais',
    
    // Theme
    theme: 'Thème',
    themeDescription: 'Choisissez le thème de l\'interface',
    lightMode: 'Mode Clair',
    darkMode: 'Mode Sombre',
    
    // Notifications
    notifications: 'Notifications',
    emailNotifications: 'Notifications par e-mail',
    
    // Save
    saveSettings: 'Enregistrer les paramètres',
    settingsSaved: 'Paramètres enregistrés',
  },

  // -------------------------------------------------------------------------
  // Validation Messages
  // -------------------------------------------------------------------------
  validation: {
    required: 'Ce champ est requis',
    invalidEmail: 'Adresse e-mail invalide',
    invalidDate: 'Date invalide',
    endDateBeforeStart: 'La date de fin doit être après la date de début',
    insufficientBalance: 'Solde de congés insuffisant',
    medicalCertificateRequired: 'Un certificat médical est requis',
    minServiceRequired: 'Ancienneté minimale requise: {months} mois',
    maternityDateConstraint: 'Le congé maternité doit commencer au moins 4 semaines avant la date prévue',
    paternityNotAvailable: 'Le congé paternité n\'est pas disponible dans le secteur privé',
    documentRequired: 'Document requis: {type}',
    dateInPast: 'La date ne peut pas être dans le passé',
    maxDaysExceeded: 'Nombre maximum de jours dépassé',
  },

  // -------------------------------------------------------------------------
  // Legal Information (Haitian Labor Code)
  // -------------------------------------------------------------------------
  legal: {
    title: 'Informations Légales',
    laborCode: 'Code du Travail Haïtien',
    
    annualLeaveInfo: 
      'Conformément aux articles 148-165 du Code du Travail, tout travailleur a droit à un ' +
      'congé annuel payé d\'au moins 15 jours ouvrables après une année de service.',
    
    sickLeaveInfo:
      'Le congé maladie est accordé pour une durée maximale de 15 jours par an, ' +
      'sous présentation d\'un certificat médical.',
    
    maternityLeaveInfo:
      'La travailleuse enceinte a droit à 12 semaines de congé de maternité, ' +
      'dont 4 semaines obligatoires avant la date présumée de l\'accouchement.',
    
    publicSectorBonuses:
      'Pour les fonctionnaires publics:\n' +
      '• 0-5 ans de service: 15 jours\n' +
      '• 6-10 ans de service: 20 jours\n' +
      '• 11+ ans de service: 25 jours',
    
    nonCumulative:
      'Important: Les congés annuels sont NON cumulatifs et doivent être pris dans l\'année, ' +
      'sauf en cas de force majeure dûment justifiée (maximum 2 ans d\'accumulation).',
  },

  // -------------------------------------------------------------------------
  // Error Messages
  // -------------------------------------------------------------------------
  errors: {
    generic: 'Une erreur est survenue. Veuillez réessayer.',
    network: 'Erreur de connexion. Vérifiez votre connexion internet.',
    notFound: 'Ressource non trouvée.',
    unauthorized: 'Accès non autorisé.',
    forbidden: 'Action non permise.',
    serverError: 'Erreur serveur. Veuillez réessayer plus tard.',
    validationError: 'Veuillez corriger les erreurs ci-dessous.',
  },

  // -------------------------------------------------------------------------
  // Notifications
  // -------------------------------------------------------------------------
  notifications: {
    title: 'Notifications',
    markAsRead: 'Marquer comme lu',
    markAllAsRead: 'Tout marquer comme lu',
    noNotifications: 'Aucune notification',
    
    // Notification types
    requestSubmitted: 'Votre demande a été soumise',
    requestApproved: 'Votre demande a été approuvée',
    requestRejected: 'Votre demande a été refusée',
    pendingApproval: 'Nouvelle demande en attente d\'approbation',
    leaveReminder: 'Rappel: Votre congé commence bientôt',
  },

  // -------------------------------------------------------------------------
  // Calendar
  // -------------------------------------------------------------------------
  calendar: {
    title: 'Calendrier',
    myLeaves: 'Mes Congés',
    teamLeaves: 'Congés de l\'équipe',
    publicHolidays: 'Jours Fériés',
    today: 'Aujourd\'hui',
    month: 'Mois',
    week: 'Semaine',
    
    // Months
    months: [
      'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
      'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ],
    
    // Days
    days: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
    daysShort: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
  },

  // -------------------------------------------------------------------------
  // Reports
  // -------------------------------------------------------------------------
  reports: {
    title: 'Rapports',
    leaveReport: 'Rapport des Congés',
    balanceReport: 'Rapport des Soldes',
    departmentReport: 'Rapport par Département',
    exportPDF: 'Exporter en PDF',
    exportExcel: 'Exporter en Excel',
    dateRange: 'Période',
    selectDepartment: 'Sélectionner un département',
    allDepartments: 'Tous les départements',
  },
};

export type TranslationKeys = typeof fr;

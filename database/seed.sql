-- ============================================================================
-- SEED DATA: Techie Theo
-- Demo Organization for Haitian Leave Management Application
-- ============================================================================
-- 
-- This seed script creates a realistic organizational structure with:
-- - 4 Departments: Engineering, IT, HR, Administration
-- - 5 Demo Users with specific test credentials
-- - 3-4 months of leave request history
-- - Configured leave policies per Haitian Labor Code
-- 
-- IMPORTANT: All demo users have must_change_password = FALSE for testing
-- ============================================================================

-- ============================================================================
-- CLEAR EXISTING DATA (for fresh seeding)
-- ============================================================================

TRUNCATE TABLE approval_history CASCADE;
TRUNCATE TABLE leave_requests CASCADE;
TRUNCATE TABLE leave_balances CASCADE;
TRUNCATE TABLE leave_policies CASCADE;
TRUNCATE TABLE public_holidays CASCADE;
TRUNCATE TABLE users CASCADE;
TRUNCATE TABLE departments CASCADE;

-- ============================================================================
-- DEPARTMENTS - Techie Theo
-- ============================================================================

INSERT INTO departments (id, name_en, name_fr, code, is_active) VALUES
  ('dept-log-001', 'Engineering', 'Ingénierie', 'ENG', TRUE),
  ('dept-it-001', 'Information Technology', 'Technologies de l''Information', 'IT', TRUE),
  ('dept-hr-001', 'Human Resources', 'Ressources Humaines', 'RH', TRUE),
  ('dept-adm-001', 'Administration', 'Administration', 'ADM', TRUE);

-- ============================================================================
-- DEMO USERS
-- All passwords are hashed: "password123" -> bcrypt hash
-- must_change_password = FALSE for immediate demo access
-- ============================================================================

-- Password hash for "password123" (bcrypt, 12 rounds)
-- $2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4eGq8jLqNqL7K

-- 1. Super Admin - Admin Root
INSERT INTO users (
  id, matricule, email, password_hash, first_name, last_name, phone,
  department_id, role, sector, job_title, hire_date, gender,
  must_change_password, is_active, preferred_language
) VALUES (
  'usr-adm-000',
  'ADM-000',
  'admin@techietheo.ht',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4eGq8jLqNqL7K',
  'Admin',
  'Root',
  '+509 3700-0000',
  'dept-adm-001',
  'SUPER_ADMIN',
  'PRIVATE',
  'System Administrator',
  '2020-01-01',
  'MALE',
  FALSE,  -- Demo: No password change required
  TRUE,
  'fr'
);

-- 2. HR Admin - Sarah Cadet
INSERT INTO users (
  id, matricule, email, password_hash, first_name, last_name, phone,
  department_id, role, sector, job_title, hire_date, gender,
  must_change_password, is_active, preferred_language
) VALUES (
  'usr-hr-001',
  'HR-001',
  'sarah.hr@techietheo.ht',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4eGq8jLqNqL7K',
  'Sarah',
  'Cadet',
  '+509 3700-0001',
  'dept-hr-001',
  'HR_ADMIN',
  'PRIVATE',
  'HR Manager',
  '2021-03-15',
  'FEMALE',
  FALSE,
  TRUE,
  'fr'
);

-- 3. Manager - Paul Saint-Fleur (IT Head)
INSERT INTO users (
  id, matricule, email, password_hash, first_name, last_name, phone,
  department_id, role, sector, job_title, hire_date, gender,
  must_change_password, is_active, preferred_language
) VALUES (
  'usr-mgr-001',
  'MGR-001',
  'paul.manager@techietheo.ht',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4eGq8jLqNqL7K',
  'Paul',
  'Saint-Fleur',
  '+509 3700-0002',
  'dept-it-001',
  'MANAGER',
  'PRIVATE',
  'IT Department Head',
  '2019-06-01',
  'MALE',
  FALSE,
  TRUE,
  'fr'
);

-- 4. Standard Employee - Jean Baptiste (IT Support)
INSERT INTO users (
  id, matricule, email, password_hash, first_name, last_name, phone,
  department_id, manager_id, reports_to_id, role, sector, job_title, hire_date, gender,
  must_change_password, is_active, preferred_language
) VALUES (
  'usr-emp-004',
  'EMP-004',
  'jean.user@techietheo.ht',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4eGq8jLqNqL7K',
  'Jean',
  'Baptiste',
  '+509 3700-0004',
  'dept-it-001',
  'usr-mgr-001',  -- Reports to Paul Saint-Fleur
  'usr-mgr-001',
  'EMPLOYEE',
  'PRIVATE',
  'IT Support Technician',
  '2024-01-15',  -- 2 years tenure
  'MALE',
  FALSE,
  TRUE,
  'fr'
);

-- Additional employees for realistic team structure
INSERT INTO users (
  id, matricule, email, password_hash, first_name, last_name, phone,
  department_id, manager_id, reports_to_id, role, sector, job_title, hire_date, gender,
  must_change_password, is_active, preferred_language
) VALUES
  -- Engineering team
  ('usr-emp-006', 'EMP-006', 'pierre.eng@techietheo.ht',
   '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4eGq8jLqNqL7K',
   'Pierre', 'Joseph', '+509 3700-0006', 'dept-log-001', NULL, NULL,
   'EMPLOYEE', 'PRIVATE', 'Software Engineer', '2022-08-10', 'MALE',
   FALSE, TRUE, 'fr'),
  
  ('usr-emp-007', 'EMP-007', 'rose.eng@techietheo.ht',
   '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4eGq8jLqNqL7K',
   'Rose', 'Desrosiers', '+509 3700-0007', 'dept-log-001', NULL, NULL,
   'EMPLOYEE', 'PRIVATE', 'QA Lead', '2021-04-20', 'FEMALE',
   FALSE, TRUE, 'fr'),
   
  -- IT team member
  ('usr-emp-008', 'EMP-008', 'marc.it@techietheo.ht',
   '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G4eGq8jLqNqL7K',
   'Marc', 'Antoine', '+509 3700-0008', 'dept-it-001', 'usr-mgr-001', 'usr-mgr-001',
   'EMPLOYEE', 'PRIVATE', 'Network Administrator', '2023-01-10', 'MALE',
   FALSE, TRUE, 'en');

-- ============================================================================
-- LEAVE POLICIES - Per Haitian Labor Code
-- ============================================================================

INSERT INTO leave_policies (
  id, leave_type, sector, base_quota_days, min_service_months,
  seniority_bonus_5_years, seniority_bonus_10_years,
  is_cumulative, max_accumulation_years, force_majeure_enabled,
  requires_medical_certificate, requires_document_upload, min_days_before_start,
  effective_date
) VALUES
  -- Annual Leave - Private Sector
  ('pol-ann-priv', 'ANNUAL', 'PRIVATE', 15, 12, 0, 0, FALSE, 1, TRUE, FALSE, FALSE, 7, '2024-01-01'),
  
  -- Annual Leave - Public Sector (with seniority bonuses)
  ('pol-ann-pub', 'ANNUAL', 'PUBLIC', 15, 12, 5, 10, FALSE, 2, TRUE, FALSE, FALSE, 7, '2024-01-01'),
  
  -- Sick Leave - Both sectors
  ('pol-sick-priv', 'SICK', 'PRIVATE', 15, 0, 0, 0, FALSE, 1, FALSE, TRUE, TRUE, 0, '2024-01-01'),
  ('pol-sick-pub', 'SICK', 'PUBLIC', 15, 0, 0, 0, FALSE, 1, FALSE, TRUE, TRUE, 0, '2024-01-01'),
  
  -- Maternity Leave - 12 weeks (84 days)
  ('pol-mat-priv', 'MATERNITY', 'PRIVATE', 84, 0, 0, 0, FALSE, 1, FALSE, TRUE, TRUE, 30, '2024-01-01'),
  ('pol-mat-pub', 'MATERNITY', 'PUBLIC', 84, 0, 0, 0, FALSE, 1, FALSE, TRUE, TRUE, 30, '2024-01-01'),
  
  -- Paternity Leave - Public sector only (5 days)
  ('pol-pat-pub', 'PATERNITY', 'PUBLIC', 5, 0, 0, 0, FALSE, 1, FALSE, TRUE, TRUE, 0, '2024-01-01'),
  
  -- Bereavement Leave
  ('pol-ber-priv', 'BEREAVEMENT', 'PRIVATE', 5, 0, 0, 0, FALSE, 1, FALSE, FALSE, TRUE, 0, '2024-01-01'),
  ('pol-ber-pub', 'BEREAVEMENT', 'PUBLIC', 5, 0, 0, 0, FALSE, 1, FALSE, FALSE, TRUE, 0, '2024-01-01'),
  
  -- Marriage Leave
  ('pol-mar-priv', 'MARRIAGE', 'PRIVATE', 3, 0, 0, 0, FALSE, 1, FALSE, FALSE, TRUE, 7, '2024-01-01'),
  ('pol-mar-pub', 'MARRIAGE', 'PUBLIC', 3, 0, 0, 0, FALSE, 1, FALSE, FALSE, TRUE, 7, '2024-01-01');

-- ============================================================================
-- HAITIAN PUBLIC HOLIDAYS 2026
-- ============================================================================

INSERT INTO public_holidays (id, holiday_date, name_en, name_fr, is_recurring, year) VALUES
  ('hol-2026-001', '2026-01-01', 'New Year''s Day / Independence Day', 'Jour de l''An / Fête de l''Indépendance', TRUE, 2026),
  ('hol-2026-002', '2026-01-02', 'Ancestors'' Day', 'Jour des Aïeux', TRUE, 2026),
  ('hol-2026-003', '2026-02-16', 'Carnival Monday', 'Lundi Gras', FALSE, 2026),
  ('hol-2026-004', '2026-02-17', 'Carnival Tuesday', 'Mardi Gras', FALSE, 2026),
  ('hol-2026-005', '2026-04-03', 'Good Friday', 'Vendredi Saint', FALSE, 2026),
  ('hol-2026-006', '2026-04-14', 'Americas Day', 'Jour des Amériques', TRUE, 2026),
  ('hol-2026-007', '2026-05-01', 'Labor Day', 'Fête du Travail', TRUE, 2026),
  ('hol-2026-008', '2026-05-18', 'Flag Day / University Day', 'Jour du Drapeau', TRUE, 2026),
  ('hol-2026-009', '2026-06-04', 'Corpus Christi', 'Fête-Dieu', FALSE, 2026),
  ('hol-2026-010', '2026-08-15', 'Assumption Day', 'Assomption', TRUE, 2026),
  ('hol-2026-011', '2026-10-17', 'Dessalines Day', 'Anniversaire de la mort de Dessalines', TRUE, 2026),
  ('hol-2026-012', '2026-11-01', 'All Saints'' Day', 'Toussaint', TRUE, 2026),
  ('hol-2026-013', '2026-11-02', 'All Souls'' Day', 'Jour des Morts', TRUE, 2026),
  ('hol-2026-014', '2026-11-18', 'Battle of Vertières Day', 'Bataille de Vertières', TRUE, 2026),
  ('hol-2026-015', '2026-12-25', 'Christmas Day', 'Noël', TRUE, 2026);

-- ============================================================================
-- LEAVE BALANCES FOR 2026
-- ============================================================================

-- Jean Baptiste (EMP-004) - 2 years tenure, Private sector = 15 days annual
INSERT INTO leave_balances (id, user_id, leave_type, year, entitled_days, used_days, pending_days, carried_over_days) VALUES
  ('bal-emp4-ann', 'usr-emp-004', 'ANNUAL', 2026, 15, 3, 2, 0),
  ('bal-emp4-sick', 'usr-emp-004', 'SICK', 2026, 15, 1, 0, 0);

-- Marie Pierre (GOV-002) - 8 years tenure, Public sector = 20 days annual (TIER_6_10)
INSERT INTO leave_balances (id, user_id, leave_type, year, entitled_days, used_days, pending_days, carried_over_days) VALUES
  ('bal-gov2-ann', 'usr-gov-002', 'ANNUAL', 2026, 20, 5, 0, 2),
  ('bal-gov2-sick', 'usr-gov-002', 'SICK', 2026, 15, 0, 0, 0);

-- Paul Saint-Fleur (MGR-001)
INSERT INTO leave_balances (id, user_id, leave_type, year, entitled_days, used_days, pending_days, carried_over_days) VALUES
  ('bal-mgr1-ann', 'usr-mgr-001', 'ANNUAL', 2026, 15, 2, 3, 0),
  ('bal-mgr1-sick', 'usr-mgr-001', 'SICK', 2026, 15, 0, 0, 0);

-- Sarah Cadet (HR-001)
INSERT INTO leave_balances (id, user_id, leave_type, year, entitled_days, used_days, pending_days, carried_over_days) VALUES
  ('bal-hr1-ann', 'usr-hr-001', 'ANNUAL', 2026, 15, 4, 0, 0),
  ('bal-hr1-sick', 'usr-hr-001', 'SICK', 2026, 15, 2, 0, 0);

-- Other employees
INSERT INTO leave_balances (id, user_id, leave_type, year, entitled_days, used_days, pending_days, carried_over_days) VALUES
  ('bal-emp6-ann', 'usr-emp-006', 'ANNUAL', 2026, 15, 6, 0, 0),
  ('bal-emp7-ann', 'usr-emp-007', 'ANNUAL', 2026, 15, 3, 0, 0),
  ('bal-emp8-ann', 'usr-emp-008', 'ANNUAL', 2026, 15, 0, 0, 0);

-- ============================================================================
-- LEAVE REQUEST HISTORY (3-4 months: October 2025 - January 2026)
-- ============================================================================

-- Jean Baptiste requests
INSERT INTO leave_requests (
  id, user_id, leave_type, start_date, end_date, total_days,
  reason, status, submitted_at, manager_id, manager_action_at, manager_comments,
  hr_admin_id, hr_action_at, final_status_at, created_at
) VALUES
  -- Approved annual leave (October 2025)
  ('req-emp4-001', 'usr-emp-004', 'ANNUAL', '2025-10-21', '2025-10-23', 3,
   'Vacances familiales à Jacmel', 'APPROVED', '2025-10-10 09:00:00',
   'usr-mgr-001', '2025-10-11 14:30:00', 'Approuvé. Bon repos!',
   'usr-hr-001', '2025-10-12 10:00:00', '2025-10-12 10:00:00', '2025-10-10 09:00:00'),
   
  -- Approved sick leave (November 2025)
  ('req-emp4-002', 'usr-emp-004', 'SICK', '2025-11-15', '2025-11-15', 1,
   'Grippe', 'APPROVED', '2025-11-15 08:00:00',
   'usr-mgr-001', '2025-11-15 09:00:00', NULL,
   'usr-hr-001', '2025-11-15 10:00:00', '2025-11-15 10:00:00', '2025-11-15 08:00:00'),
   
  -- Pending manager approval (current)
  ('req-emp4-003', 'usr-emp-004', 'ANNUAL', '2026-02-10', '2026-02-11', 2,
   'Rendez-vous personnel', 'PENDING_MANAGER', '2026-01-05 11:00:00',
   NULL, NULL, NULL, NULL, NULL, NULL, '2026-01-05 11:00:00');

-- Marie Pierre requests (Public sector)
INSERT INTO leave_requests (
  id, user_id, leave_type, start_date, end_date, total_days,
  reason, status, submitted_at, manager_id, manager_action_at,
  hr_admin_id, hr_action_at, final_status_at, created_at
) VALUES
  -- Approved annual leave (December 2025)
  ('req-gov2-001', 'usr-gov-002', 'ANNUAL', '2025-12-23', '2025-12-31', 5,
   'Congé de fin d''année', 'APPROVED', '2025-12-01 10:00:00',
   NULL, NULL, 'usr-hr-001', '2025-12-02 09:00:00', '2025-12-02 09:00:00', '2025-12-01 10:00:00'),
   
  -- Carried over from previous year
  ('req-gov2-002', 'usr-gov-002', 'ANNUAL', '2025-09-15', '2025-09-16', 2,
   'Affaires personnelles', 'APPROVED', '2025-09-01 08:00:00',
   NULL, NULL, 'usr-hr-001', '2025-09-02 11:00:00', '2025-09-02 11:00:00', '2025-09-01 08:00:00');

-- Paul Saint-Fleur requests (Manager has 2 pending)
INSERT INTO leave_requests (
  id, user_id, leave_type, start_date, end_date, total_days,
  reason, status, submitted_at, hr_admin_id, hr_action_at, final_status_at, created_at
) VALUES
  -- Approved (November 2025)
  ('req-mgr1-001', 'usr-mgr-001', 'ANNUAL', '2025-11-25', '2025-11-26', 2,
   'Conférence tech à Saint-Domingue', 'APPROVED', '2025-11-10 14:00:00',
   'usr-hr-001', '2025-11-11 09:00:00', '2025-11-11 09:00:00', '2025-11-10 14:00:00'),
   
  -- Pending HR approval (manager skips own manager step)
  ('req-mgr1-002', 'usr-mgr-001', 'ANNUAL', '2026-03-02', '2026-03-04', 3,
   'Vacances de carnaval', 'PENDING_HR', '2026-01-03 15:00:00',
   NULL, NULL, NULL, '2026-01-03 15:00:00');

-- Sarah Cadet (HR) requests
INSERT INTO leave_requests (
  id, user_id, leave_type, start_date, end_date, total_days,
  reason, status, submitted_at, hr_admin_id, hr_action_at, final_status_at, created_at
) VALUES
  -- Approved annual (October 2025)
  ('req-hr1-001', 'usr-hr-001', 'ANNUAL', '2025-10-14', '2025-10-17', 4,
   'Mariage de ma cousine', 'APPROVED', '2025-10-01 08:30:00',
   'usr-adm-000', '2025-10-02 10:00:00', '2025-10-02 10:00:00', '2025-10-01 08:30:00'),
   
  -- Approved sick (December 2025)
  ('req-hr1-002', 'usr-hr-001', 'SICK', '2025-12-10', '2025-12-11', 2,
   'Maladie', 'APPROVED', '2025-12-10 07:00:00',
   'usr-adm-000', '2025-12-10 08:00:00', '2025-12-10 08:00:00', '2025-12-10 07:00:00');

-- Rejected request example
INSERT INTO leave_requests (
  id, user_id, leave_type, start_date, end_date, total_days,
  reason, status, submitted_at, manager_id, manager_action_at, manager_comments,
  final_status_at, created_at
) VALUES
  ('req-emp6-001', 'usr-emp-006', 'ANNUAL', '2025-12-24', '2025-12-31', 6,
   'Vacances de Noël', 'REJECTED_MANAGER', '2025-12-15 10:00:00',
   'usr-mgr-001', '2025-12-16 11:00:00', 
   'Désolé, cette période est critique pour les livraisons de fin d''année. Veuillez proposer d''autres dates.',
   '2025-12-16 11:00:00', '2025-12-15 10:00:00');

-- ============================================================================
-- APPROVAL HISTORY (Audit trail)
-- ============================================================================

INSERT INTO approval_history (id, leave_request_id, action, previous_status, new_status, performed_by, comments, performed_at) VALUES
  -- Jean Baptiste request 1
  ('hist-001', 'req-emp4-001', 'SUBMITTED', 'DRAFT', 'PENDING_MANAGER', 'usr-emp-004', NULL, '2025-10-10 09:00:00'),
  ('hist-002', 'req-emp4-001', 'MANAGER_APPROVED', 'PENDING_MANAGER', 'PENDING_HR', 'usr-mgr-001', 'Approuvé. Bon repos!', '2025-10-11 14:30:00'),
  ('hist-003', 'req-emp4-001', 'HR_APPROVED', 'PENDING_HR', 'APPROVED', 'usr-hr-001', NULL, '2025-10-12 10:00:00'),
  
  -- Jean Baptiste request 2 (sick)
  ('hist-004', 'req-emp4-002', 'SUBMITTED', 'DRAFT', 'PENDING_MANAGER', 'usr-emp-004', NULL, '2025-11-15 08:00:00'),
  ('hist-005', 'req-emp4-002', 'MANAGER_APPROVED', 'PENDING_MANAGER', 'PENDING_HR', 'usr-mgr-001', NULL, '2025-11-15 09:00:00'),
  ('hist-006', 'req-emp4-002', 'HR_APPROVED', 'PENDING_HR', 'APPROVED', 'usr-hr-001', NULL, '2025-11-15 10:00:00'),
  
  -- Jean Baptiste request 3 (pending)
  ('hist-007', 'req-emp4-003', 'SUBMITTED', 'DRAFT', 'PENDING_MANAGER', 'usr-emp-004', NULL, '2026-01-05 11:00:00'),
  
  -- Rejected request
  ('hist-008', 'req-emp6-001', 'SUBMITTED', 'DRAFT', 'PENDING_MANAGER', 'usr-emp-006', NULL, '2025-12-15 10:00:00'),
  ('hist-009', 'req-emp6-001', 'MANAGER_REJECTED', 'PENDING_MANAGER', 'REJECTED_MANAGER', 'usr-mgr-001', 
   'Désolé, cette période est critique pour les livraisons de fin d''année.', '2025-12-16 11:00:00');

-- ============================================================================
-- NOTIFICATIONS (Recent for dashboard)
-- ============================================================================

INSERT INTO notifications (id, user_id, title_en, title_fr, message_en, message_fr, related_entity_type, related_entity_id, is_read, created_at) VALUES
  -- Manager has pending approvals
  ('notif-001', 'usr-mgr-001', 'New Leave Request', 'Nouvelle Demande de Congé',
   'Jean Baptiste has submitted a leave request requiring your approval.',
   'Jean Baptiste a soumis une demande de congé nécessitant votre approbation.',
   'LEAVE_REQUEST', 'req-emp4-003', FALSE, '2026-01-05 11:00:00'),
   
  -- HR has pending approval
  ('notif-002', 'usr-hr-001', 'Leave Request Pending HR Approval', 'Demande de Congé en Attente RH',
   'Paul Saint-Fleur''s leave request is awaiting HR approval.',
   'La demande de congé de Paul Saint-Fleur est en attente d''approbation RH.',
   'LEAVE_REQUEST', 'req-mgr1-002', FALSE, '2026-01-03 15:00:00'),
   
  -- Employee approved notification
  ('notif-003', 'usr-emp-004', 'Leave Request Approved', 'Demande de Congé Approuvée',
   'Your leave request for October 21-23 has been approved.',
   'Votre demande de congé pour le 21-23 octobre a été approuvée.',
   'LEAVE_REQUEST', 'req-emp4-001', TRUE, '2025-10-12 10:00:00');

-- ============================================================================
-- SUMMARY
-- ============================================================================
-- 
-- Demo Credentials (all passwords: password123)
-- ┌─────────────────┬────────────┬─────────────────────────────────┬──────────────┐
-- │ Role            │ Matricule  │ Email                           │ Context      │
-- ├─────────────────┼────────────┼─────────────────────────────────┼──────────────┤
-- │ Super Admin     │ ADM-000    │ admin@techietheo.ht             │ Full access  │
-- │ HR Admin        │ HR-001     │ sarah.hr@techietheo.ht          │ User mgmt    │
-- │ Manager         │ MGR-001    │ paul.manager@techietheo.ht      │ 2 pending    │
-- │ Employee        │ EMP-004    │ jean.user@techietheo.ht         │ IT, 2 years  │
-- └─────────────────┴────────────┴─────────────────────────────────┴──────────────┘
-- 
-- Login: Use either email OR matricule with password "password123"
-- ============================================================================

-- ============================================================================
-- LEAVE MANAGEMENT APPLICATION - DATABASE SCHEMA
-- Compliant with Haitian Labor Code (Code du Travail)
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- ENUMS
-- ============================================================================

-- Employee sector type
CREATE TYPE sector_type AS ENUM ('PRIVATE', 'PUBLIC');

-- User roles for RBAC
CREATE TYPE user_role AS ENUM ('EMPLOYEE', 'MANAGER', 'HR_ADMIN', 'SUPER_ADMIN');

-- Leave types based on Haitian Labor Code
CREATE TYPE leave_type AS ENUM (
    'ANNUAL',           -- Congé Annuel (Art. 148-165)
    'SICK',             -- Congé Maladie
    'MATERNITY',        -- Congé Maternité (12 weeks)
    'PATERNITY',        -- Congé Paternité (Public sector only)
    'UNPAID',           -- Congé Sans Solde
    'BEREAVEMENT',      -- Congé de Deuil
    'MARRIAGE',         -- Congé de Mariage
    'SPECIAL'           -- Congé Spécial
);

-- Leave request status in workflow
CREATE TYPE request_status AS ENUM (
    'DRAFT',            -- Saved but not submitted
    'PENDING_MANAGER',  -- Step 1: Awaiting Manager approval
    'PENDING_HR',       -- Step 2: Manager approved, awaiting HR
    'APPROVED',         -- Step 3: Fully approved
    'REJECTED_MANAGER', -- Rejected by Manager
    'REJECTED_HR',      -- Rejected by HR
    'CANCELLED'         -- Cancelled by employee
);

-- ============================================================================
-- TABLES
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Departments Table
-- ----------------------------------------------------------------------------
CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name_en VARCHAR(100) NOT NULL,
    name_fr VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- Users Table
-- ----------------------------------------------------------------------------
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Personal Information
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    
    -- Employment Details
    department_id UUID REFERENCES departments(id),
    manager_id UUID REFERENCES users(id),
    role user_role NOT NULL DEFAULT 'EMPLOYEE',
    sector sector_type NOT NULL DEFAULT 'PRIVATE',
    job_title VARCHAR(100),
    
    -- Dates
    hire_date DATE NOT NULL,
    birth_date DATE,
    
    -- Maternity-specific (for eligibility)
    gender VARCHAR(10) CHECK (gender IN ('MALE', 'FEMALE', 'OTHER')),
    expected_due_date DATE,  -- For maternity leave calculation
    
    -- Settings
    preferred_language VARCHAR(2) DEFAULT 'fr' CHECK (preferred_language IN ('fr', 'en')),
    preferred_theme VARCHAR(10) DEFAULT 'light' CHECK (preferred_theme IN ('light', 'dark')),
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP WITH TIME ZONE,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- Index for faster lookups
CREATE INDEX idx_users_department ON users(department_id);
CREATE INDEX idx_users_manager ON users(manager_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_sector ON users(sector);

-- ----------------------------------------------------------------------------
-- Leave Policies Table (Configurable per organization)
-- ----------------------------------------------------------------------------
CREATE TABLE leave_policies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    leave_type leave_type NOT NULL,
    sector sector_type NOT NULL,
    
    -- Quota Rules
    base_quota_days DECIMAL(5,2) NOT NULL,
    min_service_months INTEGER DEFAULT 12,  -- Months before eligible
    
    -- Seniority Bonuses (for Public Sector Annual Leave)
    seniority_bonus_5_years DECIMAL(5,2) DEFAULT 0,   -- 6-10 years: +5 days
    seniority_bonus_10_years DECIMAL(5,2) DEFAULT 0,  -- 11+ years: +10 days
    
    -- Accumulation Rules
    is_cumulative BOOLEAN DEFAULT FALSE,
    max_accumulation_years INTEGER DEFAULT 1,
    force_majeure_enabled BOOLEAN DEFAULT FALSE,
    
    -- Requirements
    requires_medical_certificate BOOLEAN DEFAULT FALSE,
    requires_document_upload BOOLEAN DEFAULT FALSE,
    min_days_before_start INTEGER DEFAULT 0,  -- Advance notice required
    
    -- Validity
    effective_date DATE NOT NULL,
    expiry_date DATE,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(leave_type, sector, effective_date)
);

-- ----------------------------------------------------------------------------
-- Leave Balances Table
-- ----------------------------------------------------------------------------
CREATE TABLE leave_balances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    leave_type leave_type NOT NULL,
    year INTEGER NOT NULL,
    
    -- Balance Tracking
    entitled_days DECIMAL(5,2) NOT NULL DEFAULT 0,      -- Total entitled for the year
    used_days DECIMAL(5,2) NOT NULL DEFAULT 0,          -- Days already taken
    pending_days DECIMAL(5,2) NOT NULL DEFAULT 0,       -- Days in pending requests
    carried_over_days DECIMAL(5,2) NOT NULL DEFAULT 0,  -- From previous year (if allowed)
    
    -- Calculated field: available = entitled + carried_over - used - pending
    
    -- Force Majeure flag (allows accumulation)
    force_majeure_active BOOLEAN DEFAULT FALSE,
    force_majeure_reason TEXT,
    force_majeure_approved_by UUID REFERENCES users(id),
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(user_id, leave_type, year)
);

CREATE INDEX idx_leave_balances_user ON leave_balances(user_id);
CREATE INDEX idx_leave_balances_year ON leave_balances(year);

-- ----------------------------------------------------------------------------
-- Leave Requests Table
-- ----------------------------------------------------------------------------
CREATE TABLE leave_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Request Details
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    leave_type leave_type NOT NULL,
    
    -- Dates
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days DECIMAL(5,2) NOT NULL,
    
    -- Half-day support
    is_half_day_start BOOLEAN DEFAULT FALSE,
    is_half_day_end BOOLEAN DEFAULT FALSE,
    
    -- Request Info
    reason TEXT,
    status request_status NOT NULL DEFAULT 'DRAFT',
    
    -- For Maternity Leave
    expected_due_date DATE,
    
    -- Workflow Tracking
    submitted_at TIMESTAMP WITH TIME ZONE,
    
    -- Manager Approval (Step 2)
    manager_id UUID REFERENCES users(id),
    manager_action_at TIMESTAMP WITH TIME ZONE,
    manager_comments TEXT,
    
    -- HR Approval (Step 3)
    hr_admin_id UUID REFERENCES users(id),
    hr_action_at TIMESTAMP WITH TIME ZONE,
    hr_comments TEXT,
    
    -- Final
    final_status_at TIMESTAMP WITH TIME ZONE,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT valid_date_range CHECK (end_date >= start_date),
    CONSTRAINT valid_total_days CHECK (total_days > 0)
);

CREATE INDEX idx_leave_requests_user ON leave_requests(user_id);
CREATE INDEX idx_leave_requests_status ON leave_requests(status);
CREATE INDEX idx_leave_requests_dates ON leave_requests(start_date, end_date);
CREATE INDEX idx_leave_requests_manager ON leave_requests(manager_id);

-- ----------------------------------------------------------------------------
-- Leave Request Documents Table
-- ----------------------------------------------------------------------------
CREATE TABLE leave_request_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    leave_request_id UUID NOT NULL REFERENCES leave_requests(id) ON DELETE CASCADE,
    
    -- Document Info
    document_type VARCHAR(50) NOT NULL,  -- 'MEDICAL_CERTIFICATE', 'PREGNANCY_CONFIRMATION', etc.
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INTEGER,
    mime_type VARCHAR(100),
    
    -- Verification
    is_verified BOOLEAN DEFAULT FALSE,
    verified_by UUID REFERENCES users(id),
    verified_at TIMESTAMP WITH TIME ZONE,
    
    -- Audit
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    uploaded_by UUID REFERENCES users(id)
);

CREATE INDEX idx_documents_request ON leave_request_documents(leave_request_id);

-- ----------------------------------------------------------------------------
-- Approval Workflow History Table (Audit Trail)
-- ----------------------------------------------------------------------------
CREATE TABLE approval_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    leave_request_id UUID NOT NULL REFERENCES leave_requests(id) ON DELETE CASCADE,
    
    -- Action Details
    action VARCHAR(50) NOT NULL,  -- 'SUBMITTED', 'MANAGER_APPROVED', 'MANAGER_REJECTED', 'HR_APPROVED', 'HR_REJECTED', 'CANCELLED'
    previous_status request_status,
    new_status request_status NOT NULL,
    
    -- Actor
    performed_by UUID NOT NULL REFERENCES users(id),
    comments TEXT,
    
    -- Timestamp
    performed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_approval_history_request ON approval_history(leave_request_id);
CREATE INDEX idx_approval_history_actor ON approval_history(performed_by);

-- ----------------------------------------------------------------------------
-- Public Holidays Table
-- ----------------------------------------------------------------------------
CREATE TABLE public_holidays (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    holiday_date DATE NOT NULL,
    name_en VARCHAR(100) NOT NULL,
    name_fr VARCHAR(100) NOT NULL,
    is_recurring BOOLEAN DEFAULT FALSE,  -- Same date every year
    year INTEGER,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(holiday_date, year)
);

-- ----------------------------------------------------------------------------
-- Notifications Table
-- ----------------------------------------------------------------------------
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Notification Content
    title_en VARCHAR(255) NOT NULL,
    title_fr VARCHAR(255) NOT NULL,
    message_en TEXT NOT NULL,
    message_fr TEXT NOT NULL,
    
    -- Related Entity
    related_entity_type VARCHAR(50),  -- 'LEAVE_REQUEST'
    related_entity_id UUID,
    
    -- Status
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP WITH TIME ZONE,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read) WHERE is_read = FALSE;

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Function to calculate years of service
CREATE OR REPLACE FUNCTION calculate_years_of_service(p_hire_date DATE)
RETURNS DECIMAL AS $$
BEGIN
    RETURN EXTRACT(YEAR FROM AGE(CURRENT_DATE, p_hire_date)) + 
           (EXTRACT(MONTH FROM AGE(CURRENT_DATE, p_hire_date)) / 12.0);
END;
$$ LANGUAGE plpgsql;

-- Function to calculate available leave balance
CREATE OR REPLACE FUNCTION get_available_balance(p_user_id UUID, p_leave_type leave_type, p_year INTEGER)
RETURNS DECIMAL AS $$
DECLARE
    v_balance DECIMAL;
BEGIN
    SELECT (entitled_days + carried_over_days - used_days - pending_days)
    INTO v_balance
    FROM leave_balances
    WHERE user_id = p_user_id 
      AND leave_type = p_leave_type 
      AND year = p_year;
    
    RETURN COALESCE(v_balance, 0);
END;
$$ LANGUAGE plpgsql;

-- Function to count business days (excluding weekends and holidays)
CREATE OR REPLACE FUNCTION count_business_days(p_start_date DATE, p_end_date DATE)
RETURNS INTEGER AS $$
DECLARE
    v_count INTEGER := 0;
    v_current_date DATE := p_start_date;
BEGIN
    WHILE v_current_date <= p_end_date LOOP
        -- Exclude weekends (Saturday=6, Sunday=0)
        IF EXTRACT(DOW FROM v_current_date) NOT IN (0, 6) THEN
            -- Exclude public holidays
            IF NOT EXISTS (
                SELECT 1 FROM public_holidays 
                WHERE holiday_date = v_current_date
            ) THEN
                v_count := v_count + 1;
            END IF;
        END IF;
        v_current_date := v_current_date + INTERVAL '1 day';
    END LOOP;
    
    RETURN v_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Update timestamp trigger
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply update timestamp to all relevant tables
CREATE TRIGGER update_users_timestamp
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_leave_requests_timestamp
    BEFORE UPDATE ON leave_requests
    FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_leave_balances_timestamp
    BEFORE UPDATE ON leave_balances
    FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_leave_policies_timestamp
    BEFORE UPDATE ON leave_policies
    FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- ============================================================================
-- SEED DATA: Default Leave Policies (Haitian Labor Code)
-- ============================================================================

-- Private Sector Policies
INSERT INTO leave_policies (leave_type, sector, base_quota_days, min_service_months, is_cumulative, requires_medical_certificate, effective_date) VALUES
('ANNUAL', 'PRIVATE', 15, 12, FALSE, FALSE, '2024-01-01'),
('SICK', 'PRIVATE', 15, 0, FALSE, TRUE, '2024-01-01'),
('MATERNITY', 'PRIVATE', 84, 0, FALSE, TRUE, '2024-01-01'),  -- 12 weeks = 84 days
('PATERNITY', 'PRIVATE', 0, 0, FALSE, FALSE, '2024-01-01'),  -- Not available in private sector
('BEREAVEMENT', 'PRIVATE', 3, 0, FALSE, FALSE, '2024-01-01'),
('MARRIAGE', 'PRIVATE', 3, 0, FALSE, FALSE, '2024-01-01');

-- Public Sector Policies (with seniority bonuses)
INSERT INTO leave_policies (leave_type, sector, base_quota_days, min_service_months, seniority_bonus_5_years, seniority_bonus_10_years, is_cumulative, requires_medical_certificate, effective_date) VALUES
('ANNUAL', 'PUBLIC', 15, 12, 5, 10, FALSE, FALSE, '2024-01-01'),  -- 15/20/25 based on seniority
('SICK', 'PUBLIC', 15, 0, 0, 0, FALSE, TRUE, '2024-01-01'),
('MATERNITY', 'PUBLIC', 84, 0, 0, 0, FALSE, TRUE, '2024-01-01'),
('PATERNITY', 'PUBLIC', 5, 0, 0, 0, FALSE, FALSE, '2024-01-01'),  -- 5 days for public sector
('BEREAVEMENT', 'PUBLIC', 5, 0, 0, 0, FALSE, FALSE, '2024-01-01'),
('MARRIAGE', 'PUBLIC', 5, 0, 0, 0, FALSE, FALSE, '2024-01-01');

-- ============================================================================
-- SEED DATA: Haitian Public Holidays
-- ============================================================================

INSERT INTO public_holidays (holiday_date, name_en, name_fr, is_recurring, year) VALUES
('2024-01-01', 'New Year''s Day', 'Jour de l''An', TRUE, NULL),
('2024-01-02', 'Ancestors'' Day', 'Jour des Aïeux', TRUE, NULL),
('2024-04-14', 'Pan-American Day', 'Jour des Amériques', TRUE, NULL),
('2024-05-01', 'Labor Day', 'Fête du Travail', TRUE, NULL),
('2024-05-18', 'Flag and University Day', 'Jour du Drapeau et de l''Université', TRUE, NULL),
('2024-10-17', 'Dessalines Day', 'Jour de Dessalines', TRUE, NULL),
('2024-11-01', 'All Saints'' Day', 'La Toussaint', TRUE, NULL),
('2024-11-02', 'All Souls'' Day', 'Jour des Morts', TRUE, NULL),
('2024-11-18', 'Battle of Vertières Day', 'Jour de la Bataille de Vertières', TRUE, NULL),
('2024-12-25', 'Christmas Day', 'Noël', TRUE, NULL);

-- ============================================================================
-- VIEWS
-- ============================================================================

-- View for pending requests by manager
CREATE VIEW v_pending_manager_requests AS
SELECT 
    lr.*,
    u.first_name || ' ' || u.last_name AS employee_name,
    u.employee_id,
    d.name_en AS department_name_en,
    d.name_fr AS department_name_fr
FROM leave_requests lr
JOIN users u ON lr.user_id = u.id
LEFT JOIN departments d ON u.department_id = d.id
WHERE lr.status = 'PENDING_MANAGER';

-- View for pending requests by HR
CREATE VIEW v_pending_hr_requests AS
SELECT 
    lr.*,
    u.first_name || ' ' || u.last_name AS employee_name,
    u.employee_id,
    d.name_en AS department_name_en,
    d.name_fr AS department_name_fr,
    m.first_name || ' ' || m.last_name AS manager_name
FROM leave_requests lr
JOIN users u ON lr.user_id = u.id
LEFT JOIN departments d ON u.department_id = d.id
LEFT JOIN users m ON lr.manager_id = m.id
WHERE lr.status = 'PENDING_HR';

-- View for employee leave summary
CREATE VIEW v_employee_leave_summary AS
SELECT 
    u.id AS user_id,
    u.employee_id,
    u.first_name || ' ' || u.last_name AS full_name,
    u.sector,
    lb.leave_type,
    lb.year,
    lb.entitled_days,
    lb.used_days,
    lb.pending_days,
    lb.carried_over_days,
    (lb.entitled_days + lb.carried_over_days - lb.used_days - lb.pending_days) AS available_days
FROM users u
JOIN leave_balances lb ON u.id = lb.user_id
WHERE u.is_active = TRUE;

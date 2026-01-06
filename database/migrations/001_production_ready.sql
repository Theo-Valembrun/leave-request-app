-- ============================================================================
-- MIGRATION 001: Production-Ready Enhancements
-- Adds matricule, authentication security, and hierarchy columns
-- ============================================================================

-- Add seniority level enum for public sector grading
CREATE TYPE seniority_level AS ENUM ('TIER_0_5', 'TIER_6_10', 'TIER_11_PLUS');

-- ============================================================================
-- ALTER USERS TABLE
-- ============================================================================

-- Rename employee_id to matricule for clarity (if not already named)
-- Note: If employee_id already exists, this ensures we have the right column
ALTER TABLE users 
    ADD COLUMN IF NOT EXISTS matricule VARCHAR(50) UNIQUE;

-- Copy existing employee_id data to matricule if both exist
UPDATE users SET matricule = employee_id WHERE matricule IS NULL AND employee_id IS NOT NULL;

-- Make matricule NOT NULL after populating
ALTER TABLE users ALTER COLUMN matricule SET NOT NULL;

-- Add authentication security columns
ALTER TABLE users 
    ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS password_reset_token VARCHAR(255),
    ADD COLUMN IF NOT EXISTS password_reset_expires TIMESTAMP WITH TIME ZONE,
    ADD COLUMN IF NOT EXISTS failed_login_attempts INTEGER DEFAULT 0,
    ADD COLUMN IF NOT EXISTS account_locked_until TIMESTAMP WITH TIME ZONE;

-- Add hierarchy columns (reports_to_id is alias for manager_id for clarity)
ALTER TABLE users 
    ADD COLUMN IF NOT EXISTS reports_to_id UUID REFERENCES users(id),
    ADD COLUMN IF NOT EXISTS seniority_level seniority_level;

-- If manager_id exists but reports_to_id doesn't have data, sync them
UPDATE users SET reports_to_id = manager_id WHERE reports_to_id IS NULL AND manager_id IS NOT NULL;

-- ============================================================================
-- INDEXES FOR NEW COLUMNS
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_users_matricule ON users(matricule);
CREATE INDEX IF NOT EXISTS idx_users_reports_to ON users(reports_to_id);
CREATE INDEX IF NOT EXISTS idx_users_must_change_password ON users(must_change_password) WHERE must_change_password = TRUE;

-- ============================================================================
-- AUDIT LOG TABLE (for security compliance)
-- ============================================================================

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at);

-- ============================================================================
-- PASSWORD HISTORY TABLE (prevent password reuse)
-- ============================================================================

CREATE TABLE IF NOT EXISTS password_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_password_history_user ON password_history(user_id);

-- ============================================================================
-- FUNCTION: Generate Matricule
-- Format: {PREFIX}-{YEAR}-{SEQUENCE}
-- Example: EMP-2026-001, MGR-2026-001, GOV-2026-001
-- ============================================================================

CREATE OR REPLACE FUNCTION generate_matricule(
    p_role user_role,
    p_sector sector_type
) RETURNS VARCHAR(50) AS $$
DECLARE
    v_prefix VARCHAR(3);
    v_year VARCHAR(4);
    v_sequence INTEGER;
    v_matricule VARCHAR(50);
BEGIN
    -- Determine prefix based on role and sector
    IF p_sector = 'PUBLIC' THEN
        v_prefix := 'GOV';
    ELSE
        CASE p_role
            WHEN 'SUPER_ADMIN' THEN v_prefix := 'ADM';
            WHEN 'HR_ADMIN' THEN v_prefix := 'HR';
            WHEN 'MANAGER' THEN v_prefix := 'MGR';
            ELSE v_prefix := 'EMP';
        END CASE;
    END IF;
    
    v_year := EXTRACT(YEAR FROM CURRENT_DATE)::VARCHAR;
    
    -- Get next sequence number for this prefix-year combination
    SELECT COALESCE(MAX(
        CAST(SPLIT_PART(matricule, '-', 3) AS INTEGER)
    ), 0) + 1
    INTO v_sequence
    FROM users
    WHERE matricule LIKE v_prefix || '-' || v_year || '-%';
    
    v_matricule := v_prefix || '-' || v_year || '-' || LPAD(v_sequence::VARCHAR, 3, '0');
    
    RETURN v_matricule;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- TRIGGER: Auto-generate matricule on INSERT if not provided
-- ============================================================================

CREATE OR REPLACE FUNCTION trigger_generate_matricule()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.matricule IS NULL OR NEW.matricule = '' THEN
        NEW.matricule := generate_matricule(NEW.role, NEW.sector);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_generate_matricule ON users;
CREATE TRIGGER trg_generate_matricule
    BEFORE INSERT ON users
    FOR EACH ROW
    EXECUTE FUNCTION trigger_generate_matricule();

-- ============================================================================
-- COMMENT DOCUMENTATION
-- ============================================================================

COMMENT ON COLUMN users.matricule IS 'Unique employee identifier (e.g., EMP-2026-001). Used for login.';
COMMENT ON COLUMN users.must_change_password IS 'If TRUE, user must change password on next login.';
COMMENT ON COLUMN users.reports_to_id IS 'Direct supervisor/manager. Self-referencing FK for org hierarchy.';
COMMENT ON COLUMN users.seniority_level IS 'Public sector grade level for leave entitlement calculation.';
COMMENT ON TABLE audit_logs IS 'Security audit trail for all sensitive operations.';
COMMENT ON TABLE password_history IS 'Stores hashed passwords to prevent reuse.';

-- Ensure existing tables are compatible with UUID-based relations
DO $$
DECLARE
    fk RECORD;
    fk_column_name TEXT;
BEGIN
    CREATE TEMP TABLE tmp_user_fk_constraints (
        table_name TEXT,
        constraint_name TEXT,
        constraint_def TEXT,
        columns TEXT[]
    ) ON COMMIT DROP;

    INSERT INTO tmp_user_fk_constraints (table_name, constraint_name, constraint_def, columns)
    SELECT DISTINCT
        c.conrelid::regclass::text AS table_name,
        c.conname AS constraint_name,
        pg_get_constraintdef(c.oid) AS constraint_def,
        ARRAY(
            SELECT a.attname
            FROM unnest(c.conkey) WITH ORDINALITY AS cols(attnum, ord)
            JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = cols.attnum
            JOIN pg_type t ON t.oid = a.atttypid
            WHERE t.typname <> 'uuid'
            ORDER BY ord
        ) AS columns
    FROM pg_constraint c
    WHERE c.contype = 'f'
      AND c.confrelid = 'users'::regclass;

    FOR fk IN SELECT * FROM tmp_user_fk_constraints LOOP
        IF fk.columns IS NOT NULL AND array_length(fk.columns, 1) > 0 THEN
            EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', fk.table_name, fk.constraint_name);

            FOREACH fk_column_name IN ARRAY fk.columns LOOP
                EXECUTE format(
                    'ALTER TABLE %s ALTER COLUMN %I TYPE uuid USING CASE
                        WHEN %I ~* ''^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'' THEN %I::uuid
                        ELSE gen_random_uuid()
                    END',
                    fk.table_name,
                    fk_column_name,
                    fk_column_name,
                    fk_column_name
                );
            END LOOP;
        END IF;
    END LOOP;

    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'users'
          AND column_name = 'id'
          AND data_type <> 'uuid'
    ) THEN
        ALTER TABLE users ALTER COLUMN id DROP DEFAULT;

        ALTER TABLE users
        ALTER COLUMN id TYPE uuid
        USING CASE
            WHEN id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
                THEN id::uuid
            ELSE gen_random_uuid()
        END;

        ALTER TABLE users ALTER COLUMN id SET DEFAULT gen_random_uuid();
    END IF;

    FOR fk IN SELECT * FROM tmp_user_fk_constraints LOOP
        IF fk.columns IS NOT NULL AND array_length(fk.columns, 1) > 0 THEN
            EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I %s', fk.table_name, fk.constraint_name, fk.constraint_def);
        END IF;
    END LOOP;
END
$$;

-- Create Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role VARCHAR(50) NOT NULL, -- 'recruiter', 'hiring_manager', 'admin', 'developer'
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'inactive', 'suspended'
    password_hash VARCHAR(255),
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Organizations table
CREATE TABLE IF NOT EXISTS organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    billing_email VARCHAR(255),
    sso_provider VARCHAR(50), -- 'saml', 'oauth', 'ldap'
    sso_config JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create OrganizationMemberships table
CREATE TABLE IF NOT EXISTS organization_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL, -- 'admin', 'recruiter', 'hiring_manager', 'developer'
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'pending', 'suspended'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, organization_id)
);

-- Create Candidates table
CREATE TABLE IF NOT EXISTS candidates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    github_username VARCHAR(100),
    gitlab_username VARCHAR(100),
    bitbucket_username VARCHAR(100),
    stackoverflow_id VARCHAR(100),
    portfolio_url VARCHAR(255),
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    email VARCHAR(255),
    phone VARCHAR(50),
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'archived', 'opted_out'
    consent_given BOOLEAN DEFAULT FALSE,
    consent_timestamp TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Repositories table
CREATE TABLE IF NOT EXISTS repositories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL, -- 'github', 'gitlab', 'bitbucket'
    provider_id VARCHAR(100),
    name VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    url VARCHAR(255) NOT NULL,
    is_private BOOLEAN DEFAULT FALSE,
    last_analyzed TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(candidate_id, provider, provider_id)
);

-- Create AnalysisResults table
CREATE TABLE IF NOT EXISTS analysis_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    authenticity_score DECIMAL(5,2),
    technical_debt_score DECIMAL(5,2),
    security_vulnerability_score DECIMAL(5,2),
    collaboration_score DECIMAL(5,2),
    skill_progression JSONB,
    ai_patterns_detected JSONB,
    architecture_patterns JSONB,
    generated_interview_questions JSONB,
    analysis_summary TEXT,
    confidence_score DECIMAL(5,2),
    status VARCHAR(50) DEFAULT 'completed', -- 'pending', 'processing', 'completed', 'failed'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create CandidatePipelines table
CREATE TABLE IF NOT EXISTS candidate_pipelines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create PipelineStages table
CREATE TABLE IF NOT EXISTS pipeline_stages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pipeline_id UUID REFERENCES candidate_pipelines(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    order_index INTEGER NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create PipelineCandidates table
CREATE TABLE IF NOT EXISTS pipeline_candidates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pipeline_id UUID REFERENCES candidate_pipelines(id) ON DELETE CASCADE,
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    stage_id UUID REFERENCES pipeline_stages(id),
    added_by UUID REFERENCES users(id),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(pipeline_id, candidate_id)
);

-- Create Integrations table
CREATE TABLE IF NOT EXISTS integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- 'github', 'gitlab', 'bitbucket', 'greenhouse', 'lever', 'workday', 'bamboohr', 'slack', 'teams', 'hubspot', 'salesforce', 'linkedin', 'indeed'
    name VARCHAR(100) NOT NULL,
    config JSONB,
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'inactive', 'error'
    last_sync TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create PaymentPlans table
CREATE TABLE IF NOT EXISTS payment_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- 'per_scan', 'subscription', 'enterprise'
    tier VARCHAR(50), -- 'basic', 'professional', 'enterprise'
    price_cents INTEGER,
    currency VARCHAR(3) DEFAULT 'USD',
    scan_limit INTEGER,
    seat_limit INTEGER,
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'cancelled', 'suspended'
    starts_at TIMESTAMP,
    ends_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Invoices table
CREATE TABLE IF NOT EXISTS invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    payment_plan_id UUID REFERENCES payment_plans(id),
    amount_cents INTEGER NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'paid', 'failed', 'refunded'
    issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    due_at TIMESTAMP,
    paid_at TIMESTAMP,
    stripe_invoice_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create AuditLogs table
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100),
    resource_id UUID,
    details JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
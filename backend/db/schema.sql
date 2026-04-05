-- Enable the extensions you need before creating any tables
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";     -- UUID primary keys
CREATE EXTENSION IF NOT EXISTS "pg_trgm";       -- Trigram similarity for entity resolution
CREATE EXTENSION IF NOT EXISTS "pgcrypto";      -- For hashing sensitive fields

-- Studios: the master business record
CREATE TABLE studios (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            TEXT NOT NULL,
    address         TEXT,
    city            TEXT,
    state           CHAR(2),
    phone           TEXT,
    website         TEXT,
    
    -- Estimated financials — store the inputs alongside the estimate
    -- so you can recalculate as your estimation formula improves
    avg_class_price         NUMERIC(8,2),
    avg_class_capacity      INTEGER,
    classes_per_week        INTEGER,
    estimated_fill_rate     NUMERIC(4,3),  -- 0.0 to 1.0
    estimated_mrr           NUMERIC(10,2), -- Computed field, recalculated periodically
    
    -- Software stack
    detected_software       TEXT[],        -- Array: ['mindbody', 'stripe']
    software_confidence     NUMERIC(4,3),  -- Confidence in the detection

    -- B2B Intent Signals (Phase 6)
    headcount               INTEGER DEFAULT 1,
    intent_signals          JSONB DEFAULT '{}',
    recent_funding          TEXT,
    
    
    -- Data provenance — crucial for debugging
    sources                 TEXT[],        -- Which sources contributed to this record
    last_scraped_at         TIMESTAMPTZ,
    
    created_at              TIMESTAMPTZ DEFAULT NOW(),
    updated_at              TIMESTAMPTZ DEFAULT NOW()
);

-- Trigram index on name for fast entity resolution queries
CREATE INDEX idx_studios_name_trgm ON studios USING GIN (name gin_trgm_ops);
CREATE INDEX idx_studios_state ON studios (state);

-- Contacts: decision-makers linked to studios
CREATE TABLE contacts (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    studio_id           UUID NOT NULL REFERENCES studios(id) ON DELETE CASCADE,
    full_name           TEXT NOT NULL,
    title               TEXT,
    linkedin_url        TEXT UNIQUE,
    email               TEXT,
    
    -- Authority scoring inputs stored explicitly
    authority_tier      TEXT CHECK (authority_tier IN ('owner', 'c_suite', 'director', 'manager', 'unknown')),
    relationship_depth  INTEGER CHECK (relationship_depth BETWEEN 1 AND 3),
    
    created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Leads: a sales opportunity linking a studio and contact
CREATE TABLE leads (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    studio_id       UUID NOT NULL REFERENCES studios(id),
    contact_id      UUID NOT NULL REFERENCES contacts(id),
    assigned_ae     TEXT NOT NULL,  -- AE's email address
    
    -- BANT scores — store each signal separately, not just the total
    -- This is non-negotiable for explainability
    budget_score    NUMERIC(5,2) CHECK (budget_score BETWEEN 0 AND 100),
    authority_score NUMERIC(5,2) CHECK (authority_score BETWEEN 0 AND 100),
    need_score      NUMERIC(5,2) CHECK (need_score BETWEEN 0 AND 100),
    timing_score    NUMERIC(5,2) CHECK (timing_score BETWEEN 0 AND 100),
    priority_score  NUMERIC(5,2) CHECK (priority_score BETWEEN 0 AND 100),
    
    -- The raw signals that produced the scores — stored as JSONB
    -- for flexibility as your signal set evolves
    bant_signals    JSONB NOT NULL DEFAULT '{}',
    
    -- Pipeline stage
    stage           TEXT NOT NULL DEFAULT 'new' 
                    CHECK (stage IN ('new', 'outreach_sent', 'responded', 
                                     'demo_scheduled', 'demo_done', 
                                     'negotiating', 'closed_won', 'closed_lost')),
    stage_entered_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Staleness tracking — re-qualify if older than 14 days
    last_qualified_at TIMESTAMPTZ DEFAULT NOW(),
    
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_leads_priority ON leads (priority_score DESC) WHERE stage = 'new';
CREATE INDEX idx_leads_ae ON leads (assigned_ae, stage);
CREATE INDEX idx_leads_stale ON leads (last_qualified_at) WHERE stage IN ('new', 'outreach_sent');

-- Audit log — append-only, never updated or deleted
CREATE TABLE audit_log (
    id              BIGSERIAL PRIMARY KEY,  -- Sequential for cheap ordering
    event_type      TEXT NOT NULL,          -- 'agent_action', 'ae_approval', 'email_sent'
    entity_type     TEXT NOT NULL,          -- 'lead', 'studio', 'task'
    entity_id       UUID NOT NULL,
    actor           TEXT NOT NULL,          -- Agent name or AE email
    payload         JSONB NOT NULL,         -- Full input/output snapshot
    langsmith_run_id TEXT,                  -- Link to LangSmith trace
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Append-only: no UPDATE or DELETE ever runs on this table
-- Enforce at the application layer and with a Postgres row security policy
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY audit_insert_only ON audit_log FOR INSERT WITH CHECK (true);

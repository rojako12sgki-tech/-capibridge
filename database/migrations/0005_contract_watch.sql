-- Migration: 0005_contract_watch.sql
-- Description: Create contract watch tables

CREATE TABLE IF NOT EXISTS contract_watches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    api_url TEXT NOT NULL,
    endpoint VARCHAR(255),
    method VARCHAR(10) DEFAULT 'GET',
    watch_type VARCHAR(50) DEFAULT 'json_schema',
    rules JSONB,
    baseline_snapshot JSONB,
    status VARCHAR(50) DEFAULT 'active',
    last_check_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_contract_watches_project_id ON contract_watches(project_id);
CREATE INDEX idx_contract_watches_status ON contract_watches(status);

CREATE TABLE IF NOT EXISTS contract_changes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    watch_id UUID NOT NULL REFERENCES contract_watches(id) ON DELETE CASCADE,
    change_type VARCHAR(50) NOT NULL,
    severity VARCHAR(50) DEFAULT 'info',
    field_path TEXT,
    old_value JSONB,
    new_value JSONB,
    description TEXT,
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP WITH TIME ZONE,
    reviewed_by UUID REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'new'
);

CREATE INDEX idx_contract_changes_watch_id ON contract_changes(watch_id);
CREATE INDEX idx_contract_changes_severity ON contract_changes(severity);
CREATE INDEX idx_contract_changes_status ON contract_changes(status);
CREATE INDEX idx_contract_changes_detected_at ON contract_changes(detected_at);

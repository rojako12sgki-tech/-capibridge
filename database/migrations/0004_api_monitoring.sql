-- Migration: 0004_api_monitoring.sql
-- Description: Create API monitoring tables

CREATE TABLE IF NOT EXISTS api_monitors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    url TEXT NOT NULL,
    method VARCHAR(10) DEFAULT 'GET',
    headers JSONB,
    body TEXT,
    auth_type VARCHAR(50),
    auth_config JSONB,
    interval_seconds INTEGER DEFAULT 300,
    timeout_seconds INTEGER DEFAULT 30,
    regions TEXT[],
    success_conditions JSONB,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_api_monitors_project_id ON api_monitors(project_id);
CREATE INDEX idx_api_monitors_status ON api_monitors(status);

CREATE TABLE IF NOT EXISTS api_monitor_checks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    monitor_id UUID NOT NULL REFERENCES api_monitors(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL,
    response_status INTEGER,
    response_time_ms INTEGER,
    response_size_bytes INTEGER,
    error_message TEXT,
    checked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    region VARCHAR(50)
);

CREATE INDEX idx_api_monitor_checks_monitor_id ON api_monitor_checks(monitor_id);
CREATE INDEX idx_api_monitor_checks_checked_at ON api_monitor_checks(checked_at);

CREATE TABLE IF NOT EXISTS api_monitor_uptime (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    monitor_id UUID NOT NULL REFERENCES api_monitors(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    uptime_percentage DECIMAL(5,2),
    total_checks INTEGER,
    successful_checks INTEGER,
    avg_response_time_ms INTEGER,
    UNIQUE(monitor_id, date)
);

CREATE INDEX idx_api_monitor_uptime_monitor_id ON api_monitor_uptime(monitor_id);
CREATE INDEX idx_api_monitor_uptime_date ON api_monitor_uptime(date);

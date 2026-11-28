-- Migration: 0003_webhooks.sql
-- Description: Create webhooks and related tables

CREATE TABLE IF NOT EXISTS webhook_endpoints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    source VARCHAR(255) NOT NULL,
    destination_url TEXT NOT NULL,
    signature_type VARCHAR(50) DEFAULT 'hmac_sha256',
    signature_secret TEXT,
    retry_policy JSONB DEFAULT '{"max_attempts": 3, "backoff": "exponential"}',
    max_payload_size INTEGER DEFAULT 1048576,
    retention_days INTEGER DEFAULT 30,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_webhook_endpoints_project_id ON webhook_endpoints(project_id);
CREATE INDEX idx_webhook_endpoints_status ON webhook_endpoints(status);

CREATE TABLE IF NOT EXISTS webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    endpoint_id UUID NOT NULL REFERENCES webhook_endpoints(id) ON DELETE CASCADE,
    event_idempotency_key VARCHAR(255) NOT NULL,
    source_event_id VARCHAR(255),
    payload JSONB NOT NULL,
    headers JSONB,
    signature VARCHAR(255),
    received_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'pending',
    UNIQUE(endpoint_id, event_idempotency_key)
);

CREATE INDEX idx_webhook_events_endpoint_id ON webhook_events(endpoint_id);
CREATE INDEX idx_webhook_events_status ON webhook_events(status);
CREATE INDEX idx_webhook_events_received_at ON webhook_events(received_at);

CREATE TABLE IF NOT EXISTS webhook_delivery_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES webhook_events(id) ON DELETE CASCADE,
    attempt_number INTEGER NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    response_status INTEGER,
    response_body TEXT,
    error_message TEXT,
    attempted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    next_retry_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_webhook_delivery_attempts_event_id ON webhook_delivery_attempts(event_id);
CREATE INDEX idx_webhook_delivery_attempts_status ON webhook_delivery_attempts(status);
CREATE INDEX idx_webhook_delivery_attempts_next_retry ON webhook_delivery_attempts(next_retry_at);

CREATE TABLE IF NOT EXISTS webhook_replay_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES webhook_events(id) ON DELETE CASCADE,
    reason TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    scheduled_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP WITH TIME ZONE,
    alternative_destination TEXT
);

CREATE INDEX idx_webhook_replay_queue_event_id ON webhook_replay_queue(event_id);
CREATE INDEX idx_webhook_replay_queue_status ON webhook_replay_queue(status);

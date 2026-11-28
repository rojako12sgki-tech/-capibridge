CREATE TABLE IF NOT EXISTS api_checks (
  id TEXT PRIMARY KEY NOT NULL,
  endpoint_id TEXT NOT NULL,
  status_code INTEGER,
  response_time INTEGER,
  success INTEGER NOT NULL,
  error_message TEXT,
  response_body TEXT,
  checked_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS api_checks_endpoint_idx ON api_checks(endpoint_id);
CREATE INDEX IF NOT EXISTS api_checks_success_idx ON api_checks(success);
CREATE INDEX IF NOT EXISTS api_checks_checked_idx ON api_checks(checked_at);

CREATE TABLE IF NOT EXISTS api_contracts (
  id TEXT PRIMARY KEY NOT NULL,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  spec_type TEXT NOT NULL DEFAULT 'openapi',
  current_version TEXT,
  last_checked_at TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS api_contracts_project_idx ON api_contracts(project_id);
CREATE INDEX IF NOT EXISTS api_contracts_active_idx ON api_contracts(is_active);

CREATE TABLE IF NOT EXISTS api_endpoints (
  id TEXT PRIMARY KEY NOT NULL,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  method TEXT NOT NULL DEFAULT 'GET',
  check_interval INTEGER NOT NULL DEFAULT 300,
  timeout INTEGER NOT NULL DEFAULT 30,
  expected_status_code INTEGER DEFAULT 200,
  is_active INTEGER NOT NULL DEFAULT 1,
  headers TEXT,
  last_checked_at TEXT,
  last_status TEXT NOT NULL DEFAULT 'unknown',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS api_endpoints_project_idx ON api_endpoints(project_id);
CREATE INDEX IF NOT EXISTS api_endpoints_active_idx ON api_endpoints(is_active);
CREATE INDEX IF NOT EXISTS api_endpoints_status_idx ON api_endpoints(last_status);

CREATE TABLE IF NOT EXISTS api_incidents (
  id TEXT PRIMARY KEY NOT NULL,
  endpoint_id TEXT NOT NULL,
  type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'medium',
  status TEXT NOT NULL DEFAULT 'open',
  started_at TEXT NOT NULL,
  resolved_at TEXT,
  duration INTEGER,
  affected_checks INTEGER DEFAULT 0,
  description TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS api_incidents_endpoint_idx ON api_incidents(endpoint_id);
CREATE INDEX IF NOT EXISTS api_incidents_status_idx ON api_incidents(status);
CREATE INDEX IF NOT EXISTS api_incidents_severity_idx ON api_incidents(severity);

CREATE TABLE IF NOT EXISTS contract_changes (
  id TEXT PRIMARY KEY NOT NULL,
  contract_id TEXT NOT NULL,
  from_version TEXT NOT NULL,
  to_version TEXT NOT NULL,
  change_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'medium',
  path TEXT NOT NULL,
  method TEXT,
  description TEXT NOT NULL,
  detected_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS contract_changes_contract_idx ON contract_changes(contract_id);
CREATE INDEX IF NOT EXISTS contract_changes_type_idx ON contract_changes(change_type);
CREATE INDEX IF NOT EXISTS contract_changes_severity_idx ON contract_changes(severity);
CREATE INDEX IF NOT EXISTS contract_changes_detected_idx ON contract_changes(detected_at);

CREATE TABLE IF NOT EXISTS contract_versions (
  id TEXT PRIMARY KEY NOT NULL,
  contract_id TEXT NOT NULL,
  version TEXT NOT NULL,
  spec TEXT NOT NULL,
  checksum TEXT NOT NULL,
  is_current INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS contract_versions_contract_idx ON contract_versions(contract_id);
CREATE INDEX IF NOT EXISTS contract_versions_current_idx ON contract_versions(is_current);

CREATE TABLE IF NOT EXISTS notification_preferences (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL UNIQUE,
  email_enabled INTEGER NOT NULL DEFAULT 1,
  in_app_enabled INTEGER NOT NULL DEFAULT 1,
  webhook_failed INTEGER NOT NULL DEFAULT 1,
  webhook_delivered INTEGER NOT NULL DEFAULT 0,
  contract_changes INTEGER NOT NULL DEFAULT 1,
  system_alerts INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS notification_preferences_user_idx ON notification_preferences(user_id);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  metadata TEXT,
  is_read INTEGER NOT NULL DEFAULT 0,
  read_at TEXT,
  created_at TEXT NOT NULL,
  expires_at TEXT
);

CREATE INDEX IF NOT EXISTS notifications_user_idx ON notifications(user_id);
CREATE INDEX IF NOT EXISTS notifications_read_idx ON notifications(is_read);
CREATE INDEX IF NOT EXISTS notifications_created_idx ON notifications(created_at);

CREATE TABLE IF NOT EXISTS webhook_endpoints (
  id TEXT PRIMARY KEY NOT NULL,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  secret TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  headers TEXT,
  retry_count INTEGER NOT NULL DEFAULT 3,
  timeout INTEGER NOT NULL DEFAULT 30,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS webhook_endpoints_project_idx ON webhook_endpoints(project_id);
CREATE INDEX IF NOT EXISTS webhook_endpoints_active_idx ON webhook_endpoints(is_active);

CREATE TABLE IF NOT EXISTS webhook_events (
  id TEXT PRIMARY KEY NOT NULL,
  project_id TEXT NOT NULL,
  endpoint_id TEXT,
  source TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload TEXT NOT NULL,
  signature TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 0,
  last_attempt_at TEXT,
  next_retry_at TEXT,
  error_message TEXT,
  response_code INTEGER,
  response_body TEXT,
  delivered_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS webhook_events_project_idx ON webhook_events(project_id);
CREATE INDEX IF NOT EXISTS webhook_events_endpoint_idx ON webhook_events(endpoint_id);
CREATE INDEX IF NOT EXISTS webhook_events_status_idx ON webhook_events(status);
CREATE INDEX IF NOT EXISTS webhook_events_source_idx ON webhook_events(source);
CREATE INDEX IF NOT EXISTS webhook_events_created_idx ON webhook_events(created_at);
CREATE INDEX IF NOT EXISTS webhook_events_retry_idx ON webhook_events(next_retry_at);

CREATE TABLE IF NOT EXISTS webhook_replay_queue (
  id TEXT PRIMARY KEY NOT NULL,
  event_id TEXT NOT NULL,
  endpoint_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  scheduled_at TEXT NOT NULL,
  processed_at TEXT,
  error_message TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS webhook_replay_queue_status_idx ON webhook_replay_queue(status);
CREATE INDEX IF NOT EXISTS webhook_replay_queue_scheduled_idx ON webhook_replay_queue(scheduled_at);
CREATE INDEX IF NOT EXISTS webhook_replay_queue_event_idx ON webhook_replay_queue(event_id);

CREATE TABLE `webhook_endpoints` (
  `id` text PRIMARY KEY NOT NULL,
  `project_id` text NOT NULL,
  `name` text NOT NULL,
  `url` text NOT NULL,
  `secret` text,
  `is_active` integer DEFAULT true NOT NULL,
  `headers` text,
  `retry_count` integer DEFAULT 3 NOT NULL,
  `timeout` integer DEFAULT 30 NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE INDEX `webhook_endpoints_project_idx`
  ON `webhook_endpoints` (`project_id`);

CREATE INDEX `webhook_endpoints_active_idx`
  ON `webhook_endpoints` (`is_active`);

CREATE TABLE `webhook_events` (
  `id` text PRIMARY KEY NOT NULL,
  `project_id` text NOT NULL,
  `endpoint_id` text,
  `source` text NOT NULL,
  `event_type` text NOT NULL,
  `payload` text NOT NULL,
  `signature` text,
  `status` text DEFAULT 'pending' NOT NULL,
  `attempts` integer DEFAULT 0 NOT NULL,
  `last_attempt_at` text,
  `next_retry_at` text,
  `error_message` text,
  `response_code` integer,
  `response_body` text,
  `delivered_at` text,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE INDEX `webhook_events_project_idx`
  ON `webhook_events` (`project_id`);

CREATE INDEX `webhook_events_endpoint_idx`
  ON `webhook_events` (`endpoint_id`);

CREATE INDEX `webhook_events_status_idx`
  ON `webhook_events` (`status`);

CREATE INDEX `webhook_events_source_idx`
  ON `webhook_events` (`source`);

CREATE INDEX `webhook_events_created_idx`
  ON `webhook_events` (`created_at`);

CREATE INDEX `webhook_events_retry_idx`
  ON `webhook_events` (`next_retry_at`);

CREATE TABLE `webhook_replay_queue` (
  `id` text PRIMARY KEY NOT NULL,
  `event_id` text NOT NULL,
  `endpoint_id` text NOT NULL,
  `status` text DEFAULT 'queued' NOT NULL,
  `attempts` integer DEFAULT 0 NOT NULL,
  `max_attempts` integer DEFAULT 3 NOT NULL,
  `scheduled_at` text NOT NULL,
  `processed_at` text,
  `error_message` text,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE INDEX `webhook_replay_queue_status_idx`
  ON `webhook_replay_queue` (`status`);

CREATE INDEX `webhook_replay_queue_scheduled_idx`
  ON `webhook_replay_queue` (`scheduled_at`);

CREATE INDEX `webhook_replay_queue_event_idx`
  ON `webhook_replay_queue` (`event_id`);

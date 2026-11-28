ALTER TABLE `webhook_events`
  ADD COLUMN `duration_ms` integer;

CREATE INDEX `webhook_events_project_created_idx`
  ON `webhook_events` (`project_id`, `created_at`);

CREATE INDEX `webhook_events_status_created_idx`
  ON `webhook_events` (`status`, `created_at`);

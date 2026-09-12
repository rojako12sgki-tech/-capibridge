CREATE TABLE `api_checks` (
	`id` text PRIMARY KEY NOT NULL,
	`endpoint_id` text NOT NULL,
	`status_code` integer,
	`response_time` integer,
	`success` integer NOT NULL,
	`error_message` text,
	`response_body` text,
	`checked_at` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `api_checks_endpoint_idx` ON `api_checks` (`endpoint_id`);--> statement-breakpoint
CREATE INDEX `api_checks_success_idx` ON `api_checks` (`success`);--> statement-breakpoint
CREATE INDEX `api_checks_checked_idx` ON `api_checks` (`checked_at`);--> statement-breakpoint
CREATE TABLE `api_contracts` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`name` text NOT NULL,
	`url` text NOT NULL,
	`spec_type` text DEFAULT 'openapi' NOT NULL,
	`current_version` text,
	`last_checked_at` text,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `api_contracts_project_idx` ON `api_contracts` (`project_id`);--> statement-breakpoint
CREATE INDEX `api_contracts_active_idx` ON `api_contracts` (`is_active`);--> statement-breakpoint
CREATE TABLE `api_endpoints` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`name` text NOT NULL,
	`url` text NOT NULL,
	`method` text DEFAULT 'GET' NOT NULL,
	`check_interval` integer DEFAULT 300 NOT NULL,
	`timeout` integer DEFAULT 30 NOT NULL,
	`expected_status_code` integer DEFAULT 200,
	`is_active` integer DEFAULT true NOT NULL,
	`headers` text,
	`last_checked_at` text,
	`last_status` text DEFAULT 'unknown' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `api_endpoints_project_idx` ON `api_endpoints` (`project_id`);--> statement-breakpoint
CREATE INDEX `api_endpoints_active_idx` ON `api_endpoints` (`is_active`);--> statement-breakpoint
CREATE INDEX `api_endpoints_status_idx` ON `api_endpoints` (`last_status`);--> statement-breakpoint
CREATE TABLE `api_incidents` (
	`id` text PRIMARY KEY NOT NULL,
	`endpoint_id` text NOT NULL,
	`type` text NOT NULL,
	`severity` text DEFAULT 'medium' NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`started_at` text NOT NULL,
	`resolved_at` text,
	`duration` integer,
	`affected_checks` integer DEFAULT 0,
	`description` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `api_incidents_endpoint_idx` ON `api_incidents` (`endpoint_id`);--> statement-breakpoint
CREATE INDEX `api_incidents_status_idx` ON `api_incidents` (`status`);--> statement-breakpoint
CREATE INDEX `api_incidents_severity_idx` ON `api_incidents` (`severity`);--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`workspace_id` text,
	`user_id` text,
	`action` text NOT NULL,
	`resource_type` text,
	`resource_id` text,
	`metadata` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `audit_logs_workspace_idx` ON `audit_logs` (`workspace_id`);--> statement-breakpoint
CREATE INDEX `audit_logs_user_idx` ON `audit_logs` (`user_id`);--> statement-breakpoint
CREATE INDEX `audit_logs_created_idx` ON `audit_logs` (`created_at`);--> statement-breakpoint
CREATE TABLE `contract_changes` (
	`id` text PRIMARY KEY NOT NULL,
	`contract_id` text NOT NULL,
	`from_version` text NOT NULL,
	`to_version` text NOT NULL,
	`change_type` text NOT NULL,
	`severity` text DEFAULT 'medium' NOT NULL,
	`path` text NOT NULL,
	`method` text,
	`description` text NOT NULL,
	`detected_at` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `contract_changes_contract_idx` ON `contract_changes` (`contract_id`);--> statement-breakpoint
CREATE INDEX `contract_changes_type_idx` ON `contract_changes` (`change_type`);--> statement-breakpoint
CREATE INDEX `contract_changes_severity_idx` ON `contract_changes` (`severity`);--> statement-breakpoint
CREATE INDEX `contract_changes_detected_idx` ON `contract_changes` (`detected_at`);--> statement-breakpoint
CREATE TABLE `contract_versions` (
	`id` text PRIMARY KEY NOT NULL,
	`contract_id` text NOT NULL,
	`version` text NOT NULL,
	`spec` text NOT NULL,
	`checksum` text NOT NULL,
	`is_current` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `contract_versions_contract_idx` ON `contract_versions` (`contract_id`);--> statement-breakpoint
CREATE INDEX `contract_versions_current_idx` ON `contract_versions` (`is_current`);--> statement-breakpoint
CREATE TABLE `notification_preferences` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`email_enabled` integer DEFAULT true NOT NULL,
	`in_app_enabled` integer DEFAULT true NOT NULL,
	`webhook_failed` integer DEFAULT true NOT NULL,
	`webhook_delivered` integer DEFAULT false NOT NULL,
	`contract_changes` integer DEFAULT true NOT NULL,
	`system_alerts` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `notification_preferences_user_id_unique` ON `notification_preferences` (`user_id`);--> statement-breakpoint
CREATE INDEX `notification_preferences_user_idx` ON `notification_preferences` (`user_id`);--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`type` text DEFAULT 'info' NOT NULL,
	`title` text NOT NULL,
	`message` text NOT NULL,
	`link` text,
	`metadata` text,
	`is_read` integer DEFAULT false NOT NULL,
	`read_at` text,
	`created_at` text NOT NULL,
	`expires_at` text
);
--> statement-breakpoint
CREATE INDEX `notifications_user_idx` ON `notifications` (`user_id`);--> statement-breakpoint
CREATE INDEX `notifications_read_idx` ON `notifications` (`is_read`);--> statement-breakpoint
CREATE INDEX `notifications_created_idx` ON `notifications` (`created_at`);--> statement-breakpoint
CREATE TABLE `projects` (
	`id` text PRIMARY KEY NOT NULL,
	`workspace_id` text NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`description` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `projects_workspace_idx` ON `projects` (`workspace_id`);--> statement-breakpoint
CREATE INDEX `projects_slug_idx` ON `projects` (`workspace_id`,`slug`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`token_hash` text NOT NULL,
	`user_agent` text,
	`ip_address` text,
	`last_active_at` text NOT NULL,
	`expires_at` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `sessions_user_idx` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE INDEX `sessions_token_idx` ON `sessions` (`token_hash`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`email_verified_at` text,
	`password_hash` text NOT NULL,
	`name` text NOT NULL,
	`avatar_url` text,
	`role` text DEFAULT 'user' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE INDEX `users_email_idx` ON `users` (`email`);--> statement-breakpoint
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
--> statement-breakpoint
CREATE INDEX `webhook_endpoints_project_idx` ON `webhook_endpoints` (`project_id`);--> statement-breakpoint
CREATE INDEX `webhook_endpoints_active_idx` ON `webhook_endpoints` (`is_active`);--> statement-breakpoint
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
--> statement-breakpoint
CREATE INDEX `webhook_events_project_idx` ON `webhook_events` (`project_id`);--> statement-breakpoint
CREATE INDEX `webhook_events_endpoint_idx` ON `webhook_events` (`endpoint_id`);--> statement-breakpoint
CREATE INDEX `webhook_events_status_idx` ON `webhook_events` (`status`);--> statement-breakpoint
CREATE INDEX `webhook_events_source_idx` ON `webhook_events` (`source`);--> statement-breakpoint
CREATE INDEX `webhook_events_created_idx` ON `webhook_events` (`created_at`);--> statement-breakpoint
CREATE INDEX `webhook_events_retry_idx` ON `webhook_events` (`next_retry_at`);--> statement-breakpoint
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
--> statement-breakpoint
CREATE INDEX `webhook_replay_queue_status_idx` ON `webhook_replay_queue` (`status`);--> statement-breakpoint
CREATE INDEX `webhook_replay_queue_scheduled_idx` ON `webhook_replay_queue` (`scheduled_at`);--> statement-breakpoint
CREATE INDEX `webhook_replay_queue_event_idx` ON `webhook_replay_queue` (`event_id`);--> statement-breakpoint
CREATE TABLE `workspace_members` (
	`id` text PRIMARY KEY NOT NULL,
	`workspace_id` text NOT NULL,
	`user_id` text NOT NULL,
	`role` text DEFAULT 'member' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `workspace_members_workspace_idx` ON `workspace_members` (`workspace_id`);--> statement-breakpoint
CREATE INDEX `workspace_members_user_idx` ON `workspace_members` (`user_id`);--> statement-breakpoint
CREATE TABLE `workspaces` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`owner_id` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `workspaces_slug_unique` ON `workspaces` (`slug`);--> statement-breakpoint
CREATE INDEX `workspaces_slug_idx` ON `workspaces` (`slug`);

import {
  sqliteTable,
  text,
  integer,
  index
} from "drizzle-orm/sqlite-core";

export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull().unique(),
    emailVerifiedAt: text("email_verified_at"),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull(),
    avatarUrl: text("avatar_url"),
    role: text("role", {
      enum: ["user", "admin"]
    })
      .notNull()
      .default("user"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull()
  },
  (table) => [index("users_email_idx").on(table.email)]
);

export const workspaces = sqliteTable(
  "workspaces",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    ownerId: text("owner_id").notNull(),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull()
  },
  (table) => [index("workspaces_slug_idx").on(table.slug)]
);

export const workspaceMembers = sqliteTable(
  "workspace_members",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id").notNull(),
    userId: text("user_id").notNull(),
    role: text("role", {
      enum: ["owner", "admin", "member"]
    })
      .notNull()
      .default("member"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull()
  },
  (table) => [
    index("workspace_members_workspace_idx").on(table.workspaceId),
    index("workspace_members_user_idx").on(table.userId)
  ]
);

export const projects = sqliteTable(
  "projects",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id").notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull()
  },
  (table) => [
    index("projects_workspace_idx").on(table.workspaceId),
    index("projects_slug_idx").on(table.workspaceId, table.slug)
  ]
);

export const sessions = sqliteTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    tokenHash: text("token_hash").notNull(),
    userAgent: text("user_agent"),
    ipAddress: text("ip_address"),
    lastActiveAt: text("last_active_at").notNull(),
    expiresAt: text("expires_at").notNull(),
    createdAt: text("created_at").notNull()
  },
  (table) => [
    index("sessions_user_idx").on(table.userId),
    index("sessions_token_idx").on(table.tokenHash)
  ]
);

export const auditLogs = sqliteTable(
  "audit_logs",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id"),
    userId: text("user_id"),
    action: text("action").notNull(),
    resourceType: text("resource_type"),
    resourceId: text("resource_id"),
    metadata: text("metadata"),
    createdAt: text("created_at").notNull()
  },
  (table) => [
    index("audit_logs_workspace_idx").on(table.workspaceId),
    index("audit_logs_user_idx").on(table.userId),
    index("audit_logs_created_idx").on(table.createdAt)
  ]
);

// ==================== WEBHOOK TABLES ====================

export const webhookEndpoints = sqliteTable(
  "webhook_endpoints",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id").notNull(),
    name: text("name").notNull(),
    url: text("url").notNull(),
    secret: text("secret"),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    headers: text("headers"), // JSON string
    retryCount: integer("retry_count").notNull().default(3),
    timeout: integer("timeout").notNull().default(30), // seconds
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull()
  },
  (table) => [
    index("webhook_endpoints_project_idx").on(table.projectId),
    index("webhook_endpoints_active_idx").on(table.isActive)
  ]
);

export const webhookEvents = sqliteTable(
  "webhook_events",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id").notNull(),
    endpointId: text("endpoint_id"),
    source: text("source").notNull(), // e.g., "stripe", "github", "custom"
    eventType: text("event_type").notNull(), // e.g., "payment.success", "push"
    payload: text("payload").notNull(), // JSON string
    signature: text("signature"), // HMAC signature
    status: text("status", {
      enum: ["pending", "processing", "delivered", "failed", "replayed"]
    })
      .notNull()
      .default("pending"),
    attempts: integer("attempts").notNull().default(0),
    lastAttemptAt: text("last_attempt_at"),
    nextRetryAt: text("next_retry_at"),
    errorMessage: text("error_message"),
    responseCode: integer("response_code"),
    responseBody: text("response_body"), // JSON string
    deliveredAt: text("delivered_at"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull()
  },
  (table) => [
    index("webhook_events_project_idx").on(table.projectId),
    index("webhook_events_endpoint_idx").on(table.endpointId),
    index("webhook_events_status_idx").on(table.status),
    index("webhook_events_source_idx").on(table.source),
    index("webhook_events_created_idx").on(table.createdAt),
    index("webhook_events_retry_idx").on(table.nextRetryAt)
  ]
);

export const webhookReplayQueue = sqliteTable(
  "webhook_replay_queue",
  {
    id: text("id").primaryKey(),
    eventId: text("event_id").notNull(),
    endpointId: text("endpoint_id").notNull(),
    status: text("status", {
      enum: ["queued", "processing", "completed", "failed"]
    })
      .notNull()
      .default("queued"),
    attempts: integer("attempts").notNull().default(0),
    maxAttempts: integer("max_attempts").notNull().default(3),
    scheduledAt: text("scheduled_at").notNull(),
    processedAt: text("processed_at"),
    errorMessage: text("error_message"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull()
  },
  (table) => [
    index("webhook_replay_queue_status_idx").on(table.status),
    index("webhook_replay_queue_scheduled_idx").on(table.scheduledAt),
    index("webhook_replay_queue_event_idx").on(table.eventId)
  ]
);


// ==================== NOTIFICATION TABLES ====================

export const notifications = sqliteTable(
  "notifications",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    type: text("type", {
      enum: ["info", "warning", "error", "success"]
    })
      .notNull()
      .default("info"),
    title: text("title").notNull(),
    message: text("message").notNull(),
    link: text("link"), // Optional link for the notification
    metadata: text("metadata"), // JSON string
    isRead: integer("is_read", { mode: "boolean" }).notNull().default(false),
    readAt: text("read_at"),
    createdAt: text("created_at").notNull(),
    expiresAt: text("expires_at") // Auto-expire old notifications
  },
  (table) => [
    index("notifications_user_idx").on(table.userId),
    index("notifications_read_idx").on(table.isRead),
    index("notifications_created_idx").on(table.createdAt)
  ]
);

export const notificationPreferences = sqliteTable(
  "notification_preferences",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().unique(),
    emailEnabled: integer("email_enabled", { mode: "boolean" }).notNull().default(true),
    inAppEnabled: integer("in_app_enabled", { mode: "boolean" }).notNull().default(true),
    webhookFailed: integer("webhook_failed", { mode: "boolean" }).notNull().default(true),
    webhookDelivered: integer("webhook_delivered", { mode: "boolean" }).notNull().default(false),
    contractChanges: integer("contract_changes", { mode: "boolean" }).notNull().default(true),
    systemAlerts: integer("system_alerts", { mode: "boolean" }).notNull().default(true),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull()
  },
  (table) => [index("notification_preferences_user_idx").on(table.userId)]
);


// ==================== API MONITORING TABLES ====================

export const apiEndpoints = sqliteTable(
  "api_endpoints",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id").notNull(),
    name: text("name").notNull(),
    url: text("url").notNull(),
    method: text("method", {
      enum: ["GET", "POST", "PUT", "DELETE", "PATCH"]
    })
      .notNull()
      .default("GET"),
    checkInterval: integer("check_interval").notNull().default(300), // seconds
    timeout: integer("timeout").notNull().default(30), // seconds
    expectedStatusCode: integer("expected_status_code").default(200),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    headers: text("headers"), // JSON string
    lastCheckedAt: text("last_checked_at"),
    lastStatus: text("last_status", {
      enum: ["up", "down", "degraded", "unknown"]
    })
      .notNull()
      .default("unknown"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull()
  },
  (table) => [
    index("api_endpoints_project_idx").on(table.projectId),
    index("api_endpoints_active_idx").on(table.isActive),
    index("api_endpoints_status_idx").on(table.lastStatus)
  ]
);

export const apiChecks = sqliteTable(
  "api_checks",
  {
    id: text("id").primaryKey(),
    endpointId: text("endpoint_id").notNull(),
    statusCode: integer("status_code"),
    responseTime: integer("response_time"), // milliseconds
    success: integer("success", { mode: "boolean" }).notNull(),
    errorMessage: text("error_message"),
    responseBody: text("response_body"), // JSON string
    checkedAt: text("checked_at").notNull(),
    createdAt: text("created_at").notNull()
  },
  (table) => [
    index("api_checks_endpoint_idx").on(table.endpointId),
    index("api_checks_success_idx").on(table.success),
    index("api_checks_checked_idx").on(table.checkedAt)
  ]
);

export const apiIncidents = sqliteTable(
  "api_incidents",
  {
    id: text("id").primaryKey(),
    endpointId: text("endpoint_id").notNull(),
    type: text("type", {
      enum: ["downtime", "slow_response", "error_rate", "ssl_expiry"]
    })
      .notNull(),
    severity: text("severity", {
      enum: ["low", "medium", "high", "critical"]
    })
      .notNull()
      .default("medium"),
    status: text("status", {
      enum: ["open", "investigating", "resolved", "false_positive"]
    })
      .notNull()
      .default("open"),
    startedAt: text("started_at").notNull(),
    resolvedAt: text("resolved_at"),
    duration: integer("duration"), // seconds
    affectedChecks: integer("affected_checks").default(0),
    description: text("description"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull()
  },
  (table) => [
    index("api_incidents_endpoint_idx").on(table.endpointId),
    index("api_incidents_status_idx").on(table.status),
    index("api_incidents_severity_idx").on(table.severity)
  ]
);


// ==================== CONTRACT WATCH TABLES ====================

export const apiContracts = sqliteTable(
  "api_contracts",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id").notNull(),
    name: text("name").notNull(),
    url: text("url").notNull(), // URL to OpenAPI spec
    specType: text("spec_type", {
      enum: ["openapi", "swagger", "graphql", "custom"]
    })
      .notNull()
      .default("openapi"),
    currentVersion: text("current_version"),
    lastCheckedAt: text("last_checked_at"),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull()
  },
  (table) => [
    index("api_contracts_project_idx").on(table.projectId),
    index("api_contracts_active_idx").on(table.isActive)
  ]
);

export const contractVersions = sqliteTable(
  "contract_versions",
  {
    id: text("id").primaryKey(),
    contractId: text("contract_id").notNull(),
    version: text("version").notNull(), // e.g., "1.0.0", "2.1.3"
    spec: text("spec").notNull(), // Full OpenAPI spec as JSON string
    checksum: text("checksum").notNull(), // SHA256 of spec
    isCurrent: integer("is_current", { mode: "boolean" }).notNull().default(false),
    createdAt: text("created_at").notNull()
  },
  (table) => [
    index("contract_versions_contract_idx").on(table.contractId),
    index("contract_versions_current_idx").on(table.isCurrent)
  ]
);

export const contractChanges = sqliteTable(
  "contract_changes",
  {
    id: text("id").primaryKey(),
    contractId: text("contract_id").notNull(),
    fromVersion: text("from_version").notNull(),
    toVersion: text("to_version").notNull(),
    changeType: text("change_type", {
      enum: ["breaking", "non_breaking", "addition", "deprecation", "removal"]
    })
      .notNull(),
    severity: text("severity", {
      enum: ["low", "medium", "high", "critical"]
    })
      .notNull()
      .default("medium"),
    path: text("path").notNull(), // e.g., "/users/{id}", "User.email"
    method: text("method"), // e.g., "GET", "POST", null for schema changes
    description: text("description").notNull(),
    detectedAt: text("detected_at").notNull(),
    createdAt: text("created_at").notNull()
  },
  (table) => [
    index("contract_changes_contract_idx").on(table.contractId),
    index("contract_changes_type_idx").on(table.changeType),
    index("contract_changes_severity_idx").on(table.severity),
    index("contract_changes_detected_idx").on(table.detectedAt)
  ]
);

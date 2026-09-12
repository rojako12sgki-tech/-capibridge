-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create api_contracts table
CREATE TABLE IF NOT EXISTS "api_contracts" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  "project_id" text NOT NULL,
  "name" text NOT NULL,
  "url" text NOT NULL,
  "spec_type" text NOT NULL,
  "current_version" text,
  "is_active" boolean DEFAULT true,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now()
);

-- Create contract_versions table
CREATE TABLE IF NOT EXISTS "contract_versions" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  "contract_id" uuid REFERENCES "api_contracts"("id") ON DELETE CASCADE,
  "version" text NOT NULL,
  "spec_url" text NOT NULL,
  "spec_content" jsonb,
  "created_at" timestamp DEFAULT now()
);

-- Create contract_changes table
CREATE TABLE IF NOT EXISTS "contract_changes" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  "contract_id" uuid REFERENCES "api_contracts"("id") ON DELETE CASCADE,
  "change_type" text NOT NULL,
  "severity" text NOT NULL,
  "path" text NOT NULL,
  "method" text,
  "description" text NOT NULL,
  "detected_at" timestamp DEFAULT now()
);

-- Create webhooks table
CREATE TABLE IF NOT EXISTS "webhooks" (
  "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  "url" text NOT NULL,
  "events" text[] NOT NULL,
  "is_active" boolean DEFAULT true,
  "created_at" timestamp DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS "contracts_project_idx" ON "api_contracts"("project_id");
CREATE INDEX IF NOT EXISTS "versions_contract_idx" ON "contract_versions"("contract_id");
CREATE INDEX IF NOT EXISTS "changes_contract_idx" ON "contract_changes"("contract_id");
CREATE INDEX IF NOT EXISTS "changes_type_idx" ON "contract_changes"("change_type");

CREATE TABLE IF NOT EXISTS billing_subscriptions (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'cloudpaya',
  provider_subscription_id TEXT,
  plan_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  current_period_start TEXT,
  current_period_end TEXT,
  cancel_at_period_end INTEGER NOT NULL DEFAULT 0,
  canceled_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS billing_subscriptions_user_idx
  ON billing_subscriptions(user_id);

CREATE INDEX IF NOT EXISTS billing_subscriptions_status_idx
  ON billing_subscriptions(status);

CREATE INDEX IF NOT EXISTS billing_subscriptions_plan_idx
  ON billing_subscriptions(plan_id);

CREATE TABLE IF NOT EXISTS billing_payment_orders (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'cloudpaya',
  merchant_trade_no TEXT NOT NULL UNIQUE,
  provider_order_id TEXT,
  plan_id TEXT NOT NULL,
  amount TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USDT',
  status TEXT NOT NULL DEFAULT 'INITIAL',
  checkout_url TEXT,
  expires_at TEXT,
  paid_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS billing_payment_orders_user_idx
  ON billing_payment_orders(user_id);

CREATE INDEX IF NOT EXISTS billing_payment_orders_status_idx
  ON billing_payment_orders(status);

CREATE TABLE IF NOT EXISTS billing_payment_events (
  id TEXT PRIMARY KEY NOT NULL,
  provider TEXT NOT NULL DEFAULT 'cloudpaya',
  event_id TEXT NOT NULL UNIQUE,
  merchant_trade_no TEXT,
  payload TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'received',
  processed_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS billing_payment_events_trade_idx
  ON billing_payment_events(merchant_trade_no);

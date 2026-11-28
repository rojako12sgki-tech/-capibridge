export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  environment: string;
  webhooksCount: number;
  apisCount: number;
  createdAt: string;
}

export interface Webhook {
  id: string;
  name: string;
  source: string;
  destination: string;
  status: string;
  successRate: number;
  failedEvents: number;
  lastFailure: string | null;
}

export interface Monitor {
  id: string;
  name: string;
  url: string;
  method: string;
  status: string;
  uptime: number;
  latency: number;
  lastCheck: string;
}

export type ListResponse<T, K extends string> = {
  [P in K]: T[];
};

export type ItemResponse<T, K extends string> = {
  [P in K]: T;
};

export interface StatsResponse<T> {
  stats: T;
}

export interface AnalyticsResponse<T> {
  data: T;
}

export interface AuthErrorResponse {
  message?: string;
  error?: string;
}

export interface CsrfResponse {
  token: string;
}

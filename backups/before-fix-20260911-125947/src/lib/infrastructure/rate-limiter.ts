/**
 * Rate Limiter
 * Implements rate limiting for API endpoints
 */

import { db } from "@/lib/db";

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  message: string;
}

class RateLimiter {
  private limits: Map<string, RateLimitConfig> = new Map();

  constructor() {
    // Default limits
    this.limits.set('api', { windowMs: 60000, maxRequests: 100, message: 'Too many requests' });
    this.limits.set('auth', { windowMs: 60000, maxRequests: 5, message: 'Too many authentication attempts' });
    this.limits.set('webhook', { windowMs: 60000, maxRequests: 1000, message: 'Too many webhook requests' });
  }

  /**
   * Check if request is rate limited
   */
  async isRateLimited(identifier: string, limitType: string = 'api'): Promise<{
    limited: boolean;
    remaining: number;
    resetAt: Date;
  }> {
    const config = this.limits.get(limitType);
    if (!config) {
      throw new Error(`Unknown rate limit type: ${limitType}`);
    }

    const windowStart = new Date(Date.now() - config.windowMs);

    // Count requests in window
    const result = await db.query(
      `SELECT COUNT(*) FROM rate_limit_logs 
       WHERE identifier = $1 AND created_at >= $2`,
      [identifier, windowStart]
    );

    const count = parseInt(result.rows[0].count);
    const remaining = Math.max(0, config.maxRequests - count);
    const resetAt = new Date(Date.now() + config.windowMs);

    if (count >= config.maxRequests) {
      return { limited: true, remaining: 0, resetAt };
    }

    // Log this request
    await db.query(
      `INSERT INTO rate_limit_logs (identifier, limit_type) VALUES ($1, $2)`,
      [identifier, limitType]
    );

    return { limited: false, remaining, resetAt };
  }

  /**
   * Get rate limit headers
   */
  getRateLimitHeaders(remaining: number, resetAt: Date, limitType: string = 'api'): Record<string, string> {
    const config = this.limits.get(limitType);
    if (!config) return {};

    return {
      'X-RateLimit-Limit': config.maxRequests.toString(),
      'X-RateLimit-Remaining': remaining.toString(),
      'X-RateLimit-Reset': Math.floor(resetAt.getTime() / 1000).toString()
    };
  }

  /**
   * Clear old rate limit logs
   */
  async clearOldLogs(hoursOld: number = 24): Promise<number> {
    const result = await db.query(
      `DELETE FROM rate_limit_logs WHERE created_at < NOW() - INTERVAL '${hoursOld} hours'`
    );

    return result.rowCount || 0;
  }
}

export const rateLimiter = new RateLimiter();

/**
 * Idempotency Handler
 * Prevents duplicate processing of requests
 */

import { db } from "@/lib/db";

interface IdempotencyRecord {
  key: string;
  status: string;
  response: any;
  createdAt: Date;
  expiresAt: Date;
}

class IdempotencyHandler {
  /**
   * Check if request was already processed
   */
  async checkIdempotency(key: string): Promise<{
    exists: boolean;
    response?: any;
  }> {
    const result = await db.query(
      `SELECT response, status FROM idempotency_keys 
       WHERE key = $1 AND expires_at > NOW()`,
      [key]
    );

    if (result.rows.length === 0) {
      return { exists: false };
    }

    const record = result.rows[0];
    return {
      exists: true,
      response: record.response,
    };
  }

  /**
   * Mark request as processing
   */
  async startProcessing(key: string, ttlSeconds: number = 3600): Promise<void> {
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);

    await db.query(
      `INSERT INTO idempotency_keys (key, status, expires_at) 
       VALUES ($1, 'processing', $2) 
       ON CONFLICT (key) DO UPDATE 
       SET status = 'processing', expires_at = $2 
       WHERE idempotency_keys.status != 'completed'`,
      [key, expiresAt]
    );
  }

  /**
   * Mark request as completed
   */
  async completeProcessing(key: string, response: any): Promise<void> {
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await db.query(
      `INSERT INTO idempotency_keys (key, status, response, expires_at) 
       VALUES ($1, 'completed', $2, $3) 
       ON CONFLICT (key) DO UPDATE 
       SET status = 'completed', response = $2, expires_at = $3`,
      [key, JSON.stringify(response), expiresAt]
    );
  }

  /**
   * Clear old idempotency keys
   */
  async clearOldKeys(hoursOld: number = 24): Promise<number> {
    const result = await db.query(
      `DELETE FROM idempotency_keys WHERE expires_at < NOW() - INTERVAL '${hoursOld} hours'`
    );

    return result.rowCount || 0;
  }
}

export const idempotencyHandler = new IdempotencyHandler();

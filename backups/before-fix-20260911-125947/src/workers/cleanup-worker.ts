/**
 * Cleanup Worker
 * Performs periodic cleanup of old data
 */

import { db } from "@/lib/db";

class CleanupWorker {
  /**
   * Run all cleanup tasks
   */
  async runCleanup(): Promise<{
    rateLimitLogs: number;
    idempotencyKeys: number;
    oldJobs: number;
    expiredCredits: number;
    oldNotifications: number;
  }> {
    const results = {
      rateLimitLogs: await this.cleanupRateLimitLogs(),
      idempotencyKeys: await this.cleanupIdempotencyKeys(),
      oldJobs: await this.cleanupOldJobs(),
      expiredCredits: await this.expireOldCredits(),
      oldNotifications: await this.cleanupOldNotifications()
    };

    return results;
  }

  /**
   * Clean old rate limit logs
   */
  private async cleanupRateLimitLogs(): Promise<number> {
    const result = await db.query(
      `DELETE FROM rate_limit_logs WHERE created_at < NOW() - INTERVAL '24 hours'`
    );
    return result.rowCount || 0;
  }

  /**
   * Clean old idempotency keys
   */
  private async cleanupIdempotencyKeys(): Promise<number> {
    const result = await db.query(
      `DELETE FROM idempotency_keys WHERE expires_at < NOW()`
    );
    return result.rowCount || 0;
  }

  /**
   * Clean old completed jobs
   */
  private async cleanupOldJobs(): Promise<number> {
    const result = await db.query(
      `DELETE FROM jobs 
       WHERE status IN ('completed', 'failed') 
       AND completed_at < NOW() - INTERVAL '7 days'`
    );
    return result.rowCount || 0;
  }

  /**
   * Expire old credits
   */
  private async expireOldCredits(): Promise<number> {
    const result = await db.query(
      `UPDATE credits_balances 
       SET balance = 0 
       WHERE expires_at < NOW() AND balance > 0`
    );
    return result.rowCount || 0;
  }

  /**
   * Clean old notifications
   */
  private async cleanupOldNotifications(): Promise<number> {
    const result = await db.query(
      `DELETE FROM notifications 
       WHERE is_read = true 
       AND created_at < NOW() - INTERVAL '30 days'`
    );
    return result.rowCount || 0;
  }

  /**
   * Archive old webhook events
   */
  async archiveOldWebhookEvents(daysOld: number = 90): Promise<number> {
    const result = await db.query(
      `INSERT INTO webhook_events_archive 
       SELECT * FROM webhook_events 
       WHERE received_at < NOW() - INTERVAL '${daysOld} days' 
       AND status IN ('delivered', 'failed', 'exhausted')`
    );

    await db.query(
      `DELETE FROM webhook_events 
       WHERE received_at < NOW() - INTERVAL '${daysOld} days' 
       AND status IN ('delivered', 'failed', 'exhausted')`
    );

    return result.rowCount || 0;
  }

  /**
   * Archive old monitor checks
   */
  async archiveOldMonitorChecks(daysOld: number = 30): Promise<number> {
    const result = await db.query(
      `INSERT INTO api_monitor_checks_archive 
       SELECT * FROM api_monitor_checks 
       WHERE checked_at < NOW() - INTERVAL '${daysOld} days'`
    );

    await db.query(
      `DELETE FROM api_monitor_checks 
       WHERE checked_at < NOW() - INTERVAL '${daysOld} days'`
    );

    return result.rowCount || 0;
  }
}

export const cleanupWorker = new CleanupWorker();

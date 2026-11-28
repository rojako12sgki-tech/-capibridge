/**
 * Queue Manager
 * Manages background job queues
 */

import { db } from "@/lib/db";

interface Job {
  id: string;
  type: string;
  payload: any;
  priority: number;
  status: string;
  attempts: number;
  maxAttempts: number;
  scheduledAt: Date;
  createdAt: Date;
}

class QueueManager {
  private queues: Map<string, Job[]> = new Map();
  private workers: Map<string, Function> = new Map();

  /**
   * Add job to queue
   */
  async enqueue(type: string, payload: any, options: {
    priority?: number;
    delay?: number;
    maxAttempts?: number;
  } = {}): Promise<string> {
    const { priority = 0, delay = 0, maxAttempts = 3 } = options;
    const scheduledAt = new Date(Date.now() + delay);

    const result = await db.query(
      `INSERT INTO jobs (type, payload, priority, status, attempts, max_attempts, scheduled_at) 
       VALUES ($1, $2, $3, 'pending', 0, $4, $5) 
       RETURNING id`,
      [type, JSON.stringify(payload), priority, maxAttempts, scheduledAt]
    );

    return result.rows[0].id;
  }

  /**
   * Process jobs from queue
   */
  async processQueue(type: string, worker: (job: Job) => Promise<void>): Promise<number> {
    this.workers.set(type, worker);

    const result = await db.query(
      `SELECT * FROM jobs 
       WHERE type = $1 AND status = 'pending' AND scheduled_at <= NOW() 
       ORDER BY priority DESC, created_at ASC 
       LIMIT 50`,
      [type]
    );

    let processedCount = 0;

    for (const job of result.rows) {
      try {
        await worker(job);
        await this.markJobComplete(job.id);
        processedCount++;
      } catch (error: any) {
        await this.handleJobFailure(job, error);
      }
    }

    return processedCount;
  }

  /**
   * Mark job as complete
   */
  async markJobComplete(jobId: string): Promise<void> {
    await db.query(
      `UPDATE jobs SET status = 'completed', completed_at = NOW() WHERE id = $1`,
      [jobId]
    );
  }

  /**
   * Handle job failure
   */
  async handleJobFailure(job: Job, error: any): Promise<void> {
    const newAttempts = job.attempts + 1;

    if (newAttempts >= job.maxAttempts) {
      await db.query(
        `UPDATE jobs 
         SET status = 'failed', attempts = $1, error_message = $2, failed_at = NOW() 
         WHERE id = $3`,
        [newAttempts, error.message, job.id]
      );
    } else {
      const nextRetry = new Date(Date.now() + Math.pow(2, newAttempts) * 60000);
      await db.query(
        `UPDATE jobs 
         SET status = 'retrying', attempts = $1, scheduled_at = $2, error_message = $3 
         WHERE id = $4`,
        [newAttempts, nextRetry, error.message, job.id]
      );
    }
  }

  /**
   * Get queue stats
   */
  async getQueueStats(): Promise<Record<string, { pending: number; processing: number; failed: number }>> {
    const result = await db.query(
      `SELECT type, status, COUNT(*) as count 
       FROM jobs 
       WHERE status IN ('pending', 'processing', 'failed') 
       GROUP BY type, status`
    );

    const stats: Record<string, any> = {};

    for (const row of result.rows) {
      if (!stats[row.type]) {
        stats[row.type] = { pending: 0, processing: 0, failed: 0 };
      }
      stats[row.type][row.status] = parseInt(row.count);
    }

    return stats;
  }

  /**
   * Clear old completed jobs
   */
  async clearOldJobs(daysOld: number = 7): Promise<number> {
    const result = await db.query(
      `DELETE FROM jobs 
       WHERE status IN ('completed', 'failed') AND completed_at < NOW() - INTERVAL '${daysOld} days'`
    );

    return result.rowCount || 0;
  }
}

export const queueManager = new QueueManager();


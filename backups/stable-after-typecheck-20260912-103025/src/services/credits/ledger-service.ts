/**
 * Credits Ledger Service
 * Manages user credits, transactions, and balances
 */

import { db } from "@/lib/db";
import { CreditTransaction, CreditBalance, CreditType, TransactionType } from "@/types/credits";

interface CreditOperation {
  userId: string;
  amount: number;
  creditType: CreditType;
  transactionType: TransactionType;
  description: string;
  metadata?: Record<string, any>;
  referenceId?: string;
  referenceType?: string;
}

interface BalanceResult {
  balance: number;
  used: number;
  limit?: number;
  remaining: number;
  expiresAt?: Date;
}

class CreditsLedgerService {
  /**
   * Add credits to user balance
   */
  async addCredits(operation: CreditOperation): Promise<CreditTransaction> {
    const { userId, amount, creditType, transactionType, description, metadata, referenceId, referenceType } = operation;

    if (amount <= 0) {
      throw new Error("Amount must be positive");
    }

    // Start transaction
    const client = await db.getClient();

    try {
      await client.query('BEGIN');

      // Get or create balance record
      let balance = await this.getBalance(userId, creditType, client);

      if (!balance) {
        await this.createBalance(userId, creditType, client);
        balance = await this.getBalance(userId, creditType, client);
      }

      if (!balance) {
        throw new Error("Unable to create or load credit balance");
      }

      // Calculate new balance
      const newBalance = balance.balance + amount;
      const newUsed = transactionType === 'spend' ? balance.used - amount : balance.used;

      // Update balance
      await client.query(
        `UPDATE credits_balances
         SET balance = $1, used = $2, updated_at = NOW()
         WHERE user_id = $3 AND credit_type = $4`,
        [newBalance, newUsed, userId, creditType]
      );

      // Create transaction record
      const transaction = await client.query(
        `INSERT INTO credits_ledger
         (user_id, transaction_type, credit_type, amount, balance_after, description, metadata, reference_id, reference_type)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [userId, transactionType, creditType, amount, newBalance, description, JSON.stringify(metadata || {}), referenceId, referenceType]
      );

      await client.query('COMMIT');

      return transaction.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Spend credits from user balance
   */
  async spendCredits(operation: CreditOperation): Promise<CreditTransaction> {
    const { userId, amount, creditType, description, metadata, referenceId, referenceType } = operation;

    if (amount <= 0) {
      throw new Error("Amount must be positive");
    }

    const client = await db.getClient();

    try {
      await client.query('BEGIN');

      // Check balance
      const balance = await this.getBalance(userId, creditType, client);

      if (!balance || balance.balance < amount) {
        throw new Error(`Insufficient ${creditType} balance`);
      }

      // Update balance
      const newBalance = balance.balance - amount;
      const newUsed = balance.used + amount;

      await client.query(
        `UPDATE credits_balances
         SET balance = $1, used = $2, updated_at = NOW()
         WHERE user_id = $3 AND credit_type = $4`,
        [newBalance, newUsed, userId, creditType]
      );

      // Create transaction record
      const transaction = await client.query(
        `INSERT INTO credits_ledger
         (user_id, transaction_type, credit_type, amount, balance_after, description, metadata, reference_id, reference_type)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [userId, 'spend', creditType, amount, newBalance, description, JSON.stringify(metadata || {}), referenceId, referenceType]
      );

      await client.query('COMMIT');

      return transaction.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get user balance for a credit type
   */
  async getBalance(userId: string, creditType: CreditType, client?: any): Promise<BalanceResult | null> {
    const query = `
      SELECT balance, used, limit as max_limit, expires_at
      FROM credits_balances
      WHERE user_id = $1 AND credit_type = $2
    `;

    const result = await (client || db).query(query, [userId, creditType]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      balance: parseInt(row.balance),
      used: parseInt(row.used),
      limit: row.max_limit ? parseInt(row.max_limit) : undefined,
      remaining: parseInt(row.balance),
      expiresAt: row.expires_at
    };
  }

  /**
   * Get all balances for a user
   */
  async getAllBalances(userId: string): Promise<Record<string, BalanceResult>> {
    const result = await db.query(
      'SELECT credit_type, balance, used, limit as max_limit, expires_at FROM credits_balances WHERE user_id = $1',
      [userId]
    );

    const balances: Record<string, BalanceResult> = {};

    for (const row of result.rows) {
      balances[row.credit_type] = {
        balance: parseInt(row.balance),
        used: parseInt(row.used),
        limit: row.max_limit ? parseInt(row.max_limit) : undefined,
        remaining: parseInt(row.balance),
        expiresAt: row.expires_at
      };
    }

    return balances;
  }

  /**
   * Get transaction history
   */
  async getTransactions(userId: string, options: {
    page?: number;
    limit?: number;
    creditType?: CreditType;
    transactionType?: TransactionType;
    startDate?: Date;
    endDate?: Date;
  } = {}): Promise<{ transactions: CreditTransaction[], total: number }> {
    const { page = 1, limit = 20, creditType, transactionType, startDate, endDate } = options;

    const conditions = ['user_id = $1'];
    const values: any[] = [userId];
    let paramIndex = 2;

    if (creditType) {
      conditions.push(`credit_type = $${paramIndex++}`);
      values.push(creditType);
    }

    if (transactionType) {
      conditions.push(`transaction_type = $${paramIndex++}`);
      values.push(transactionType);
    }

    if (startDate) {
      conditions.push(`created_at >= $${paramIndex++}`);
      values.push(startDate);
    }

    if (endDate) {
      conditions.push(`created_at <= $${paramIndex++}`);
      values.push(endDate);
    }

    const whereClause = conditions.join(' AND ');
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await db.query(
      `SELECT COUNT(*) FROM credits_ledger WHERE ${whereClause}`,
      values
    );

    // Get transactions
    const result = await db.query(
      `SELECT * FROM credits_ledger
       WHERE ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
      [...values, limit, offset]
    );

    return {
      transactions: result.rows,
      total: parseInt(countResult.rows[0].count)
    };
  }

  /**
   * Expire old credits
   */
  async expireCredits(): Promise<number> {
    const result = await db.query(
      `UPDATE credits_balances
       SET balance = 0
       WHERE expires_at < NOW() AND balance > 0`
    );

    return result.rowCount || 0;
  }

  /**
   * Create balance record
   */
  private async createBalance(userId: string, creditType: CreditType, client: any): Promise<void> {
    await client.query(
      `INSERT INTO credits_balances (user_id, credit_type, balance, used, limit, updated_at)
       VALUES ($1, $2, 0, 0, NULL, NOW())`,
      [userId, creditType]
    );
  }

  /**
   * Transfer credits between users (for referrals)
   */
  async transferCredits(fromUserId: string, toUserId: string, amount: number, creditType: CreditType, reason: string): Promise<void> {
    const client = await db.getClient();

    try {
      await client.query('BEGIN');

      // Deduct from source
      await this.spendCredits({
        userId: fromUserId,
        amount,
        creditType,
        transactionType: 'transfer_out',
        description: `Transfer to user ${toUserId}: ${reason}`,
        referenceId: toUserId,
        referenceType: 'user'
      });

      // Add to destination
      await this.addCredits({
        userId: toUserId,
        amount,
        creditType,
        transactionType: 'transfer_in',
        description: `Transfer from user ${fromUserId}: ${reason}`,
        referenceId: fromUserId,
        referenceType: 'user'
      });

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

export const creditsLedgerService = new CreditsLedgerService();

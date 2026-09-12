/**
 * Credits Ledger Service Tests
 */

import { creditsLedgerService } from '@/services/credits/ledger-service';

describe('CreditsLedgerService', () => {
  const testUserId = 'user_test_123';

  describe('addCredits', () => {
    it('should add credits to user balance', async () => {
      const transaction = await creditsLedgerService.addCredits({
        userId: testUserId,
        amount: 100,
        creditType: 'webhookEvents',
        transactionType: 'earn',
        description: 'Test credits'
      });

      expect(transaction).toBeDefined();
      expect(transaction.amount).toBe(100);
      expect(transaction.balanceAfter).toBeGreaterThan(0);
    });

    it('should reject negative amounts', async () => {
      await expect(
        creditsLedgerService.addCredits({
          userId: testUserId,
          amount: -100,
          creditType: 'webhookEvents',
          transactionType: 'earn',
          description: 'Invalid credits'
        })
      ).rejects.toThrow('Amount must be positive');
    });
  });

  describe('spendCredits', () => {
    it('should deduct credits from user balance', async () => {
      // First add credits
      await creditsLedgerService.addCredits({
        userId: testUserId,
        amount: 100,
        creditType: 'webhookEvents',
        transactionType: 'earn',
        description: 'Initial credits'
      });

      // Then spend
      const transaction = await creditsLedgerService.spendCredits({
        userId: testUserId,
        amount: 50,
        creditType: 'webhookEvents',
        transactionType: 'spend',
        description: 'Test spend'
      });

      expect(transaction).toBeDefined();
      expect(transaction.amount).toBe(50);
      expect(transaction.balanceAfter).toBe(50);
    });

    it('should reject spending more than balance', async () => {
      await expect(
        creditsLedgerService.spendCredits({
          userId: testUserId,
          amount: 1000,
          creditType: 'webhookEvents',
          transactionType: 'spend',
          description: 'Invalid spend'
        })
      ).rejects.toThrow('Insufficient');
    });
  });

  describe('getBalance', () => {
    it('should return user balance', async () => {
      const balance = await creditsLedgerService.getBalance(testUserId, 'webhookEvents');

      expect(balance).toBeDefined();
      expect(balance?.balance).toBeGreaterThanOrEqual(0);
    });
  });

  describe('getTransactions', () => {
    it('should return transaction history', async () => {
      const result = await creditsLedgerService.getTransactions(testUserId);

      expect(result).toBeDefined();
      expect(result.transactions).toBeDefined();
      expect(Array.isArray(result.transactions)).toBe(true);
    });

    it('should support pagination', async () => {
      const result = await creditsLedgerService.getTransactions(testUserId, {
        page: 1,
        limit: 10
      });

      expect(result.transactions.length).toBeLessThanOrEqual(10);
    });
  });
});

/**
 * Credits Types
 */

export type CreditType = 
  | 'webhookEvents'
  | 'apiChecks'
  | 'replayOps'
  | 'subscriptionDays'
  | 'contractWatches'
  | 'custom';

export type TransactionType =
  | 'earn'           // Earned credits (referral, purchase, etc.)
  | 'spend'          // Spent credits (usage)
  | 'expire'         // Expired credits
  | 'adjustment'     // Manual adjustment
  | 'transfer_in'    // Received from another user
  | 'transfer_out'   // Sent to another user
  | 'refund'         // Refunded credits
  | 'bonus';         // Bonus credits (promotion, etc.)

export interface CreditTransaction {
  id: string;
  userId: string;
  transactionType: TransactionType;
  creditType: CreditType;
  amount: number;
  balanceAfter: number;
  description: string;
  metadata: Record<string, any>;
  referenceId?: string;
  referenceType?: string;
  createdAt: Date;
}

export interface CreditBalance {
  id: string;
  userId: string;
  creditType: CreditType;
  balance: number;
  used: number;
  limit?: number;
  expiresAt?: Date;
  updatedAt: Date;
}

export interface CreditPlan {
  id: string;
  name: string;
  credits: {
    webhookEvents: number;
    apiChecks: number;
    replayOps: number;
    contractWatches: number;
  };
  priceMonthly: number;
  priceYearly: number;
}

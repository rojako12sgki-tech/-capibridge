export interface ReferralStats {
  code: string;
  usedCount: number;
  creditAmount: number;
}

export async function getReferralStats(): Promise<ReferralStats> {
  return {
    code: "CAPIBRIDGE",
    usedCount: 0,
    creditAmount: 0
  };
}

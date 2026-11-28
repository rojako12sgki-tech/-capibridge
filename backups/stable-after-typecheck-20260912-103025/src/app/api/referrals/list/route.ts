import { NextRequest } from "next/server";
import { json } from "@/lib/http/api-response";
import { applySecurityHeaders } from "@/lib/security/headers";

const IS_MOCK_MODE = !process.env.DATABASE_URL;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    if (IS_MOCK_MODE) {
      const mockReferrals = [
        {
          id: "ref_1",
          email: "user1@example.com",
          status: "activated",
          signedUpAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
          activatedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
          creditsEarned: 50
        },
        {
          id: "ref_2",
          email: "user2@example.com",
          status: "pending",
          signedUpAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          activatedAt: null,
          creditsEarned: 0
        },
        {
          id: "ref_3",
          email: "user3@example.com",
          status: "paid",
          signedUpAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
          activatedAt: new Date(Date.now() - 19 * 24 * 60 * 60 * 1000).toISOString(),
          creditsEarned: 100
        }
      ];

      let filtered = mockReferrals;
      if (status) {
        filtered = mockReferrals.filter(r => r.status === status);
      }

      return applySecurityHeaders(json({ referrals: filtered }));
    }

    return applySecurityHeaders(json({ referrals: [] }));
  } catch (err: any) {
    return applySecurityHeaders(json({ error: err.message }, 500));
  }
}

import { PLANS, type PlanId } from "@/constants/plans";
import { getBillingStatus } from "@/features/billing/service";

export default async function BillingPage() {
  const billing = await getBillingStatus();
  const plan = PLANS[billing.plan as PlanId];

  return (
    <main className="surface-grid flex min-h-screen flex-col px-4">
      <header className="border-b border-slate-800 py-4">
        <h1 className="text-xl font-bold text-white">Billing</h1>
      </header>

      <section className="mx-auto mt-8 w-full max-w-3xl space-y-6">
        <div className="glass-panel rounded-xl p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-slate-400">Current plan</p>
              <h2 className="mt-1 text-2xl font-bold text-white">
                {plan.name}
              </h2>
            </div>

            <span className="rounded-full bg-green-500/10 px-3 py-1 text-sm text-green-400">
              {billing.status}
            </span>
          </div>

          <p className="mt-4 text-slate-400">
            {plan.priceUsd === 0
              ? "You are currently using the free plan."
              : `$${plan.priceUsd} per month`}
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-800 p-4">
              <p className="text-sm text-slate-400">Started</p>
              <p className="mt-1 text-white">
                {billing.startedAt ?? "Not activated"}
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 p-4">
              <p className="text-sm text-slate-400">Current period ends</p>
              <p className="mt-1 text-white">
                {billing.currentPeriodEnd ?? "No expiration"}
              </p>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white">Usage</h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <UsageItem
              label="Webhook events"
              value={billing.usage.webhookEvents}
            />
            <UsageItem
              label="API checks"
              value={billing.usage.apiChecks}
            />
            <UsageItem
              label="Replay operations"
              value={billing.usage.replayOperations}
            />
            <UsageItem
              label="Contract checks"
              value={billing.usage.contractChecks}
            />
          </div>
        </div>

        <div className="glass-panel rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white">
            Need more capacity?
          </h2>

          <p className="mt-2 text-slate-400">
            Compare plans and choose the right limits for your projects.
          </p>

          <a
            href="/pricing"
            className="mt-5 inline-flex rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            View plans
          </a>
        </div>
      </section>
    </main>
  );
}

function UsageItem({
  label,
  value
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-lg border border-slate-800 p-4">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}

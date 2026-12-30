import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  RefreshCw,
  ShoppingBag,
  TimerReset,
  Wallet,
} from "lucide-react";

import { Card, InlineNotice, PageHeader, StatusBadge } from "../components/ui";
import { getMemberCredit } from "../lib/api";
import { useAuth } from "../lib/auth";
import { dateLabel, monthLabel, naira } from "../lib/format";

export default function MemberDashboard() {
  const { user } = useAuth();
  const credit = useQuery({ queryKey: ["member-credit"], queryFn: getMemberCredit });

  if (credit.isLoading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <RefreshCw size={22} className="animate-spin text-teal" />
        <p className="text-sm text-ink/45">Loading your monthly credit.</p>
      </div>
    );
  }

  if (credit.isError) {
    return (
      <>
        <PageHeader
          eyebrow="Member wallet"
          title="Your credit view is not available."
          description="Check the API connection and try again."
        />
        <InlineNotice tone="danger">Could not load the monthly credit account.</InlineNotice>
      </>
    );
  }

  const data = credit.data!;
  const account = data.account;
  const isActive = data.member.status === "active";

  return (
    <>
      <PageHeader
        eyebrow="Member wallet"
        title={
          <>
            One limit.
            <br />
            <em className="italic text-orange">One clear balance.</em>
          </>
        }
        description="This is the credit your cooperative has approved for the month. It is not stored money and it does not carry forward."
      />

      {!isActive && (
        <div className="mb-5">
          <InlineNotice tone={data.member.status === "rejected" ? "danger" : "warning"}>
            {data.member.status === "rejected"
              ? "Your membership registration was rejected. Contact your cooperative administrator."
              : "Your membership is awaiting cooperative approval. A credit line can be set once you are approved."}
          </InlineNotice>
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="chip">
          <BadgeCheck size={13} className="text-teal" />
          {data.member.cooperative}
        </span>
        <span className="chip font-mono normal-case tracking-normal">{data.member.cooperative_code}</span>
        <StatusBadge status={data.member.status} />
      </div>

      {isActive && !account ? (
        <Card className="overflow-hidden">
          <div className="h-1.5 bg-orange" />
          <div className="p-7 sm:p-9">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-soft text-teal">
              <TimerReset size={22} />
            </div>
            <h2 className="mt-5 font-display text-3xl text-ink">No credit line yet.</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/55">
              Your cooperative has approved your membership but has not set the monthly credit
              line. Ask the cooperative administrator to set it for this cycle. The CIVA minimum
              is {naira(data.minimum_monthly_line)}.
            </p>
          </div>
        </Card>
      ) : account ? (
        <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <section className="relative overflow-hidden rounded-2xl bg-teal-deeper p-6 text-cream shadow-card sm:p-8">
            <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -bottom-32 -left-16 h-64 w-64 rounded-full bg-teal/30 blur-3xl" />
            <div className="relative">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/45">
                    Approved monthly limit
                  </div>
                  <div className="mt-3 font-display text-5xl leading-none text-cream sm:text-6xl">
                    {naira(account.limit_amount)}
                  </div>
                </div>
                <div className="rounded-full border border-white/15 bg-white/5 p-3">
                  <Wallet size={20} className="text-orange" />
                </div>
              </div>

              <div className="mt-8">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/40">
                      Available now
                    </div>
                    <div className="mt-1 font-display text-3xl text-orange">
                      {naira(account.available_amount)}
                    </div>
                  </div>
                  <div className="text-right text-xs text-cream/45">
                    {monthLabel(data.cycle?.period_start ?? null)}
                  </div>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-orange"
                    style={{
                      width: `${Math.min(
                        100,
                        (Number(account.spent_amount) + Number(account.reserved_amount)) /
                          Math.max(1, Number(account.limit_amount)) *
                          100,
                      )}%`,
                    }}
                  />
                </div>
                <div className="mt-3 flex justify-between text-xs text-cream/45">
                  <span>Used and reserved</span>
                  <span>{naira(Number(account.spent_amount) + Number(account.reserved_amount))}</span>
                </div>
              </div>

              <div className="mt-7 grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
                <DarkMetric label="Spent" value={naira(account.spent_amount)} />
                <DarkMetric label="Reserved" value={naira(account.reserved_amount)} />
                <DarkMetric label="Available" value={naira(account.available_amount)} />
              </div>
            </div>
          </section>

          <div className="space-y-4">
            <Card>
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-teal">
                <CalendarClock size={14} />
                Monthly cycle
              </div>
              <h2 className="mt-2 font-display text-2xl text-ink">
                {monthLabel(data.cycle?.period_start ?? null)}
              </h2>
              {data.cycle && (
                <p className="mt-2 text-sm text-ink/55">
                  {dateLabel(data.cycle.period_start)} – {dateLabel(data.cycle.period_end)}
                </p>
              )}
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-teal-soft/50 px-3.5 py-3 text-xs leading-relaxed text-ink/55">
                <ShoppingBag size={15} className="shrink-0 text-teal" />
                Shopping with this balance opens in Phase 2. For now, this is the credit foundation.
              </div>
            </Card>

            <Card>
              <div className="stat-label">The rule</div>
              <p className="mt-2 text-sm leading-relaxed text-ink/60">
                The cooperative approves the limit and owns recovery. CIVA does not chase individual
                members; it expects the cooperative to settle when the agreed month-end falls due.
                Unused credit expires at the end of the cycle.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-teal">
                <BadgeCheck size={15} />
                Minimum monthly line: {naira(data.minimum_monthly_line)}
              </div>
            </Card>
          </div>
        </div>
      ) : null}

      {isActive && account && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal/15 bg-teal-soft/50 px-5 py-4 text-sm text-ink/60">
          <span>
            Need to spend? The storefront, vendors and CIVA coupons arrive in Phase 2.
          </span>
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-teal/60">
            Coming next
            <ArrowRight size={14} />
          </span>
        </div>
      )}

      {user && (
        <p className="mt-6 text-xs text-ink/35">
          Signed in as {user.full_name} · {user.email}
        </p>
      )}
    </>
  );
}

function DarkMetric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cream/35">{label}</div>
      <div className="mt-1 text-sm font-semibold text-cream/85">{value}</div>
    </div>
  );
}

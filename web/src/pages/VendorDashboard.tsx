import { useQuery } from "@tanstack/react-query";
import { Banknote, Building2, Clock3, MapPin, RefreshCw, Store } from "lucide-react";
import type { ReactNode } from "react";

import { Card, InlineNotice, PageHeader, StatusBadge } from "../components/ui";
import { getVendorMe } from "../lib/api";
import { titleCase } from "../lib/format";

export default function VendorDashboard() {
  const vendor = useQuery({ queryKey: ["vendor-me"], queryFn: getVendorMe });

  if (vendor.isLoading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <RefreshCw size={22} className="animate-spin text-teal" />
        <p className="text-sm text-ink/45">Loading your store profile.</p>
      </div>
    );
  }

  if (vendor.isError) {
    return (
      <>
        <PageHeader
          eyebrow="Vendor portal"
          title="The store profile is not available."
          description="Check the API connection and try again."
        />
        <InlineNotice tone="danger">Could not load the vendor profile.</InlineNotice>
      </>
    );
  }

  const data = vendor.data!;
  const isActive = data.status === "active";

  return (
    <>
      <PageHeader
        eyebrow="Vendor portal"
        title={
          <>
            Your store,
            <br />
            <em className="italic text-orange">on cooperative credit.</em>
          </>
        }
        description="CIVA verifies the store and bank details, then opens the storefront in Phase 2. Vendors are settled on the agreed cycle or can choose early payout at a discount."
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="chip">
          <Store size={13} className="text-teal" />
          {data.business_name}
        </span>
        <StatusBadge status={data.status} />
      </div>

      {!isActive && (
        <div className="mb-5">
          <InlineNotice tone={data.status === "rejected" ? "danger" : "warning"}>
            {data.status === "rejected"
              ? `Verification was rejected. ${data.rejection_reason || "Contact CIVA for details."}`
              : "CIVA is reviewing the store. Product listing and order tools will be available after activation."}
          </InlineNotice>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="relative overflow-hidden rounded-2xl bg-teal-deeper p-6 text-cream shadow-card sm:p-8">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 -left-24 h-64 w-64 rounded-full bg-teal/30 blur-3xl" />
          <div className="relative">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/40">
                  {isActive ? "Verified business" : "Store profile"}
                </div>
                <h2 className="mt-2 font-display text-4xl text-cream">{data.business_name}</h2>
                <div className="mt-2 text-sm text-cream/50">{data.category}</div>
              </div>
              <div className="rounded-full border border-white/15 bg-white/5 p-3">
                <Building2 size={20} className="text-orange" />
              </div>
            </div>

            <div className="mt-8 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-2">
              <DarkInfo
                icon={<MapPin size={15} />}
                label="Location"
                value={[data.address, data.city, data.state].filter(Boolean).join(", ")}
              />
              <DarkInfo icon={<Clock3 size={15} />} label="Payment preference" value={titleCase(data.payment_terms)} />
              <DarkInfo
                icon={<Banknote size={15} />}
                label="Commission"
                value={`${Number(data.commission_rate).toFixed(1)}% on vendor orders`}
              />
              <DarkInfo
                icon={<Banknote size={15} />}
                label="Early payout"
                value={
                  data.payment_terms === "early_payout"
                    ? `${Number(data.early_payout_discount).toFixed(2)}% discount`
                    : "Not requested"
                }
              />
            </div>
          </div>
        </section>

        <div className="space-y-4">
          <Card>
            <div className="stat-label">Payout account</div>
            <h2 className="mt-1 font-display text-2xl text-ink">Where CIVA settles.</h2>
            <div className="mt-5 space-y-3 text-sm">
              <Row label="Bank" value={data.bank_name} />
              <Row label="Account name" value={data.bank_account_name} />
              <Row label="Account number" value={data.bank_account_number} mono />
            </div>
            <p className="mt-4 text-xs leading-relaxed text-ink/40">
              Bank changes are a controlled operation. A vendor will not be able to change payout
              details without CIVA review.
            </p>
          </Card>

          <Card>
            <div className="stat-label">Storefront</div>
            <h2 className="mt-1 font-display text-2xl text-ink">Products arrive in Phase 2.</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/55">
              Once active, you will list products, receive local member orders, confirm delivery and
              see the payout statement. For now, your store is verified and ready.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-teal">
              <Clock3 size={14} />
              CIVA verifies before any order.
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

function DarkInfo({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream/35">
        {icon}
        {label}
      </div>
      <div className="mt-1.5 text-sm leading-relaxed text-cream/80">{value || "—"}</div>
    </div>
  );
}

function Row({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-ink/5 pb-2 last:border-0 last:pb-0">
      <span className="text-xs text-ink/45">{label}</span>
      <span className={mono ? "font-mono text-sm font-semibold text-ink/80" : "text-sm font-semibold text-ink/80"}>
        {value}
      </span>
    </div>
  );
}

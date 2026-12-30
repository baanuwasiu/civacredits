import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Check, Clock3, RefreshCw, Store, Users } from "lucide-react";
import { useEffect, useState } from "react";

import {
  Button,
  Card,
  EmptyState,
  Field,
  InlineNotice,
  Modal,
  PageHeader,
  StatCard,
  StatusBadge,
  TextInput,
} from "../components/ui";
import {
  ApiError,
  approveCooperative,
  approveVendor,
  getOperatorOverview,
  rejectCooperative,
  rejectVendor as rejectVendorApi,
} from "../lib/api";
import { dateLabel, naira, titleCase, todayIso } from "../lib/format";
import type { Cooperative, Vendor } from "../lib/types";

export default function OperatorDashboard() {
  const queryClient = useQueryClient();
  const [approveCoop, setApproveCoop] = useState<Cooperative | null>(null);
  const [rejectCoop, setRejectCoop] = useState<Cooperative | null>(null);
  const [rejectingVendor, setRejectingVendor] = useState<Vendor | null>(null);

  const overview = useQuery({
    queryKey: ["operator-overview"],
    queryFn: getOperatorOverview,
  });

  const vendorApprove = useMutation({
    mutationFn: (vendor: Vendor) => approveVendor(vendor.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["operator-overview"] }),
  });

  function refresh() {
    overview.refetch();
  }

  if (overview.isLoading) {
    return <PortalLoading label="Loading the CIVA control room." />;
  }

  if (overview.isError) {
    return (
      <div>
        <PageHeader
          eyebrow="CIVA control room"
          title="The control room is not responding."
          description="Check the API connection and try again."
        />
        <InlineNotice tone="danger">
          {overview.error instanceof ApiError ? overview.error.message : "Could not load the overview."}
        </InlineNotice>
      </div>
    );
  }

  const data = overview.data!;
  const pendingCoops = data.counts.cooperatives.pending;
  const pendingVendors = data.counts.vendors.pending;

  return (
    <>
      <PageHeader
        eyebrow="CIVA control room"
        title={
          <>
            Verify the gate.
            <br />
            <em className="italic text-orange">Keep the credit clean.</em>
          </>
        }
        description="Every cooperative and vendor passes through CIVA before it can transact. The recovery agreement is recorded before any credit line is set."
        action={
          <Button variant="secondary" onClick={refresh} loading={overview.isFetching}>
            <RefreshCw size={15} />
            Refresh
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Pending cooperatives"
          value={pendingCoops}
          detail={`${data.counts.cooperatives.active} active of ${data.counts.cooperatives.total}`}
          accent={pendingCoops > 0}
        />
        <StatCard
          label="Pending vendors"
          value={pendingVendors}
          detail={`${data.counts.vendors.active} active of ${data.counts.vendors.total}`}
        />
        <StatCard
          label="Active members"
          value={data.counts.members.active}
          detail={`${data.counts.members.pending} awaiting cooperative approval`}
        />
        <StatCard
          label="Open credit limits"
          value={naira(data.credit.total_limit)}
          detail={`${data.credit.open_cycles} open cycle${data.credit.open_cycles === 1 ? "" : "s"}`}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <section>
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <div className="stat-label">Cooperative verification</div>
                <h2 className="font-display text-2xl text-ink">The gate before credit.</h2>
              </div>
              <span className="chip">{pendingCoops} waiting</span>
            </div>

            {data.pending_cooperatives.length === 0 ? (
              <EmptyState
                title="No cooperatives waiting."
                description="New cooperative registrations will appear here for review."
                icon={<Check size={18} />}
              />
            ) : (
              <div className="space-y-3">
                {data.pending_cooperatives.map((coop) => {
                  const admin = coop.admins?.[0]?.user;
                  return (
                    <Card key={coop.id} className="p-5">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-xl text-ink">{coop.name}</h3>
                            <StatusBadge status={coop.status} />
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink/45">
                            <span className="font-mono">{coop.code}</span>
                            <span>·</span>
                            <span>
                              {coop.city}, {coop.state}
                            </span>
                            <span>·</span>
                            <span>Recovery day {coop.recovery_due_day}</span>
                          </div>
                          <p className="mt-3 line-clamp-2 max-w-lg text-sm leading-relaxed text-ink/55">
                            {coop.recovery_terms}
                          </p>
                          {admin && (
                            <div className="mt-3 text-xs text-ink/50">
                              Administrator:{" "}
                              <span className="font-semibold text-ink/75">{admin.full_name}</span>{" "}
                              · {admin.email}
                            </div>
                          )}
                        </div>
                        <div className="flex shrink-0 flex-wrap gap-2">
                          <Button size="sm" variant="danger" onClick={() => setRejectCoop(coop)}>
                            Reject
                          </Button>
                          <Button size="sm" variant="teal" onClick={() => setApproveCoop(coop)}>
                            Approve
                            <ArrowRight size={14} />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>

          <section>
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <div className="stat-label">Vendor verification</div>
                <h2 className="font-display text-2xl text-ink">Local supply, checked.</h2>
              </div>
              <span className="chip">{pendingVendors} waiting</span>
            </div>

            {vendorApprove.isError && (
              <div className="mb-3">
                <InlineNotice tone="danger">
                  {vendorApprove.error instanceof ApiError
                    ? vendorApprove.error.message
                    : "Could not approve the vendor."}
                </InlineNotice>
              </div>
            )}

            {data.pending_vendors.length === 0 ? (
              <EmptyState
                title="No vendors waiting."
                description="New vendor registrations will appear here for review."
                icon={<Store size={18} />}
              />
            ) : (
              <div className="space-y-3">
                {data.pending_vendors.map((vendor) => (
                  <Card key={vendor.id} className="p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-xl text-ink">{vendor.business_name}</h3>
                          <StatusBadge status={vendor.status} />
                        </div>
                        <div className="mt-1 text-xs text-ink/45">
                          {vendor.category} · {vendor.city}, {vendor.state}
                        </div>
                        <div className="mt-3 grid gap-1 text-xs text-ink/50 sm:grid-cols-2">
                          <span>
                            Contact: <span className="text-ink/75">{vendor.full_name || vendor.contact_name}</span>
                          </span>
                          <span>
                            Payout:{" "}
                            <span className="text-ink/75">
                              {titleCase(vendor.payment_terms)}
                            </span>
                          </span>
                          <span>
                            Bank: <span className="text-ink/75">{vendor.bank_name}</span>
                          </span>
                          <span>
                            Account:{" "}
                            <span className="font-mono text-ink/75">{vendor.bank_account_number}</span>
                          </span>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <Button size="sm" variant="danger" onClick={() => setRejectingVendor(vendor)}>
                          Reject
                        </Button>
                        <Button
                          size="sm"
                          variant="teal"
                          loading={vendorApprove.isPending && vendorApprove.variables?.id === vendor.id}
                          onClick={() => {
                            if (
                              window.confirm(
                                `Approve ${vendor.business_name} as a CIVA vendor?`,
                              )
                            ) {
                              vendorApprove.mutate(vendor);
                            }
                          }}
                        >
                          Approve
                          <Check size={14} />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <Card>
            <div className="stat-label">Credit exposure</div>
            <h2 className="mt-1 font-display text-2xl text-ink">Every naira is traceable.</h2>
            <div className="mt-5 space-y-3">
              <Metric label="Total limits" value={naira(data.credit.total_limit)} />
              <Metric label="Spent" value={naira(data.credit.total_spent)} />
              <Metric label="Reserved" value={naira(data.credit.total_reserved)} />
              <div className="border-t border-ink/10 pt-3">
                <Metric label="Available" value={naira(data.credit.total_available)} accent />
              </div>
            </div>
            <p className="mt-5 text-xs leading-relaxed text-ink/45">
              This is credit approved by cooperatives, not money held by CIVA. The ledger records
              every limit, order and settlement as the product grows.
            </p>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <div className="stat-label">Recent activity</div>
                <h2 className="mt-1 font-display text-2xl text-ink">The audit trail.</h2>
              </div>
              <Clock3 size={18} className="text-teal/50" />
            </div>
            <div className="mt-4 space-y-3">
              {data.recent_activity.length === 0 && (
                <p className="text-sm text-ink/45">Activity will appear here as decisions are made.</p>
              )}
              {data.recent_activity.map((entry) => (
                <div key={entry.id} className="flex gap-3 border-b border-ink/5 pb-3 last:border-0 last:pb-0">
                  <div className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-orange" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-ink/80">
                      {activityLabel(entry.action)}
                    </div>
                    <div className="mt-0.5 text-xs text-ink/40">
                      {entry.actor} · {dateLabel(entry.created_at)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </aside>
      </div>

      <ApproveCooperativeModal
        cooperative={approveCoop}
        onClose={() => setApproveCoop(null)}
        onDone={() => queryClient.invalidateQueries({ queryKey: ["operator-overview"] })}
      />
      <RejectModal
        title="Reject cooperative"
        entityName={rejectCoop?.name ?? ""}
        open={Boolean(rejectCoop)}
        onClose={() => setRejectCoop(null)}
        onDone={() => queryClient.invalidateQueries({ queryKey: ["operator-overview"] })}
        submit={(reason) => rejectCooperative(rejectCoop!.id, reason)}
      />
      <RejectModal
        title="Reject vendor"
        entityName={rejectingVendor?.business_name ?? ""}
        open={Boolean(rejectingVendor)}
        onClose={() => setRejectingVendor(null)}
        onDone={() => queryClient.invalidateQueries({ queryKey: ["operator-overview"] })}
        submit={(reason) => rejectVendorApi(rejectingVendor!.id, reason)}
      />
    </>
  );
}

function PortalLoading({ label }: { label: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
      <RefreshCw size={22} className="animate-spin text-teal" />
      <p className="text-sm text-ink/45">{label}</p>
    </div>
  );
}

function activityLabel(action: string): string {
  const labels: Record<string, string> = {
    "cooperative.approved": "Cooperative approved",
    "cooperative.rejected": "Cooperative rejected",
    "credit_limit.set": "Credit line set",
    "credit_cycle.opened": "Credit cycle opened",
    "member.approved": "Member approved",
    "member.rejected": "Member rejected",
    "vendor.approved": "Vendor approved",
    "vendor.rejected": "Vendor rejected",
  };
  return labels[action] ?? titleCase(action.replace(".", " / "));
}

function Metric({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs text-ink/45">{label}</span>
      <span className={accent ? "font-display text-lg text-teal" : "text-sm font-semibold text-ink/75"}>
        {value}
      </span>
    </div>
  );
}

function ApproveCooperativeModal({
  cooperative,
  onClose,
  onDone,
}: {
  cooperative: Cooperative | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const [reference, setReference] = useState("");
  const [signedAt, setSignedAt] = useState(todayIso());
  const [error, setError] = useState("");

  useEffect(() => {
    if (cooperative) {
      setReference("");
      setSignedAt(todayIso());
      setError("");
    }
  }, [cooperative]);

  const mutation = useMutation({
    mutationFn: () =>
      approveCooperative(cooperative!.id, {
        agreement_reference: reference.trim(),
        signed_at: signedAt,
      }),
    onSuccess: () => {
      onDone();
      onClose();
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : "Could not approve the cooperative.");
    },
  });

  return (
    <Modal
      open={Boolean(cooperative)}
      onClose={onClose}
      eyebrow="Cooperative verification"
      title={cooperative?.name ?? ""}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="teal"
            loading={mutation.isPending}
            disabled={!reference.trim() || !signedAt}
            onClick={() => {
              setError("");
              mutation.mutate();
            }}
          >
            Activate cooperative
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-sm leading-relaxed text-ink/60">
          Record the signed recovery agreement before activation. Without it, cooperative
          administrators cannot set a member credit line.
        </p>
        {error && <InlineNotice tone="danger">{error}</InlineNotice>}
        <Field
          label="Agreement reference"
          required
          hint="Use the reference on the signed master/recovery agreement."
        >
          <TextInput
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            placeholder="CIVA/AGR/2026/001"
          />
        </Field>
        <Field label="Date signed" required>
          <TextInput
            type="date"
            value={signedAt}
            onChange={(event) => setSignedAt(event.target.value)}
          />
        </Field>
      </div>
    </Modal>
  );
}

function RejectModal({
  title,
  entityName,
  open,
  onClose,
  onDone,
  submit,
}: {
  title: string;
  entityName: string;
  open: boolean;
  onClose: () => void;
  onDone: () => void;
  submit: (reason: string) => Promise<unknown>;
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setReason("");
      setError("");
    }
  }, [open]);
  const mutation = useMutation({
    mutationFn: () => submit(reason.trim()),
    onSuccess: () => {
      onDone();
      onClose();
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : "Could not complete the rejection.");
    },
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="CIVA review"
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={mutation.isPending}
            disabled={!reason.trim()}
            onClick={() => {
              setError("");
              mutation.mutate();
            }}
          >
            Reject
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-sm leading-relaxed text-ink/60">
          {entityName} will see the reason and can resubmit after correcting it.
        </p>
        {error && <InlineNotice tone="danger">{error}</InlineNotice>}
        <Field label="Reason" required>
          <TextInput
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="What needs to change?"
          />
        </Field>
      </div>
    </Modal>
  );
}

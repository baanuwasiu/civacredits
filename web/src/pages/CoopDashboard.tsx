import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarClock,
  Check,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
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
  TextArea,
  TextInput,
} from "../components/ui";
import {
  ApiError,
  approveMember,
  getCoopCreditSummary,
  getCoopMe,
  getCoopMembers,
  rejectMember,
  setMemberLimit,
} from "../lib/api";
import { dateLabel, monthLabel, naira, titleCase } from "../lib/format";
import type { Cooperative, Member } from "../lib/types";

export default function CoopDashboard() {
  const queryClient = useQueryClient();
  const [limitMember, setLimitMember] = useState<Member | null>(null);
  const [rejectMember, setRejectMember] = useState<Member | null>(null);

  const coop = useQuery({ queryKey: ["coop-me"], queryFn: getCoopMe });
  const members = useQuery({ queryKey: ["coop-members"], queryFn: getCoopMembers });
  const summary = useQuery({ queryKey: ["coop-credit-summary"], queryFn: getCoopCreditSummary });

  const approveMemberMutation = useMutation({
    mutationFn: (member: Member) => approveMember(member.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coop-members"] });
      queryClient.invalidateQueries({ queryKey: ["coop-credit-summary"] });
    },
  });

  function refresh() {
    coop.refetch();
    members.refetch();
    summary.refetch();
  }

  if (coop.isLoading || members.isLoading || summary.isLoading) {
    return <PortalLoading label="Loading your cooperative." />;
  }

  if (coop.isError || members.isError || summary.isError) {
    return (
      <>
        <PageHeader
          eyebrow="Cooperative control"
          title="The cooperative workspace could not load."
          description="Check the API connection and try again."
        />
        <InlineNotice tone="danger">One of the cooperative queries failed.</InlineNotice>
      </>
    );
  }

  const cooperative = coop.data!;
  const memberList = members.data!;
  const credit = summary.data!;
  const pendingMembers = memberList.filter((member) => member.status === "pending");
  const activeMembers = memberList.filter((member) => member.status === "active");
  const canManage = cooperative.status === "active";

  return (
    <>
      <PageHeader
        eyebrow="Cooperative control"
        title={
          <>
            The credit stays
            <br />
            <em className="italic text-orange">in your hands.</em>
          </>
        }
        description="Approve members, set each monthly credit line within your recovery capacity, and follow the monthly cycle. CIVA never chases individual members."
        action={
          <Button variant="secondary" onClick={refresh} loading={members.isFetching || summary.isFetching}>
            <RefreshCw size={15} />
            Refresh
          </Button>
        }
      />

      {cooperative.status === "pending" && (
        <div className="mb-5">
          <InlineNotice tone="warning">
            <b>Awaiting CIVA verification.</b> You can sign in, but members cannot register and no
            credit line can be set until CIVA activates the cooperative and records the signed
            recovery agreement.
          </InlineNotice>
        </div>
      )}
      {cooperative.status === "rejected" && (
        <div className="mb-5">
          <InlineNotice tone="danger">
            <b>Registration rejected.</b> {cooperative.rejection_reason || "Contact CIVA for details."}
          </InlineNotice>
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="chip">
          <ShieldCheck size={13} className="text-teal" />
          {cooperative.name}
        </span>
        <span className="chip font-mono normal-case tracking-normal">{cooperative.code}</span>
        <StatusBadge status={cooperative.status} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Members"
          value={memberList.length}
          detail={`${activeMembers.length} active · ${pendingMembers.length} pending`}
          accent={pendingMembers.length > 0}
        />
        <StatCard label="Monthly limits" value={naira(credit.total_limit)} detail={monthLabel(credit.cycle?.period_start ?? null)} />
        <StatCard label="Available credit" value={naira(credit.total_available)} detail="Limit less spent and reserved" />
        <StatCard
          label="Recovery day"
          value={`Day ${cooperative.recovery_due_day}`}
          detail="Signed terms govern recovery"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="stat-label">Member registration code</div>
                <h2 className="mt-1 font-display text-2xl text-ink">Share this code.</h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/55">
                  Members use the code at registration. Their membership stays pending until you
                  approve it.
                </p>
              </div>
              <div className="rounded-xl border border-teal/15 bg-teal-soft px-4 py-3 text-center">
                <div className="font-mono text-lg font-bold tracking-[0.08em] text-teal-dark">
                  {cooperative.code}
                </div>
                <div className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-teal/60">
                  Cooperative code
                </div>
              </div>
            </div>
          </Card>

          <section>
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <div className="stat-label">Approvals</div>
                <h2 className="font-display text-2xl text-ink">Members awaiting your decision.</h2>
              </div>
              <span className="chip">{pendingMembers.length} pending</span>
            </div>

            {approveMemberMutation.isError && (
              <div className="mb-3">
                <InlineNotice tone="danger">
                  {approveMemberMutation.error instanceof ApiError
                    ? approveMemberMutation.error.message
                    : "Could not approve the member."}
                </InlineNotice>
              </div>
            )}

            {pendingMembers.length === 0 ? (
              <EmptyState
                title="No members waiting."
                description="New registrations will appear here for approval."
                icon={<UserCheck size={18} />}
              />
            ) : (
              <div className="space-y-3">
                {pendingMembers.map((member) => (
                  <Card key={member.id} className="p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-xl text-ink">{member.full_name}</h3>
                          <StatusBadge status={member.status} />
                        </div>
                        <div className="mt-1 text-xs text-ink/45">
                          {member.email}
                          {member.phone ? ` · ${member.phone}` : ""}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink/50">
                          {member.staff_id && <span>Staff ID: {member.staff_id}</span>}
                          {member.department && <span>{member.department}</span>}
                          {member.employer && <span>{member.employer}</span>}
                          {(member.area || member.city) && (
                            <span>{[member.area, member.city, member.state].filter(Boolean).join(", ")}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <Button size="sm" variant="danger" onClick={() => setRejectMember(member)}>
                          Reject
                        </Button>
                        <Button
                          size="sm"
                          variant="teal"
                          loading={approveMemberMutation.isPending && approveMemberMutation.variables?.id === member.id}
                          onClick={() => approveMemberMutation.mutate(member)}
                        >
                          Approve
                          <ArrowRight size={14} />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </section>

          <section>
            <div className="mb-3">
              <div className="stat-label">All members</div>
              <h2 className="font-display text-2xl text-ink">One view of the register.</h2>
            </div>
            <Card className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-ink/10 bg-teal-soft/40 text-[10px] uppercase tracking-[0.14em] text-ink/45">
                      <th className="px-5 py-3 font-semibold">Member</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 text-right font-semibold">Monthly line</th>
                      <th className="px-5 py-3 text-right font-semibold">Available</th>
                      <th className="px-5 py-3 text-right font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memberList.map((member) => (
                      <tr key={member.id} className="border-b border-ink/5 last:border-0">
                        <td className="px-5 py-4">
                          <div className="font-semibold text-ink">{member.full_name}</div>
                          <div className="mt-0.5 text-xs text-ink/40">{member.email}</div>
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={member.status} />
                        </td>
                        <td className="px-5 py-4 text-right font-semibold text-ink/75">
                          {member.credit ? naira(member.credit.limit_amount) : "—"}
                        </td>
                        <td className="px-5 py-4 text-right text-ink/60">
                          {member.credit ? naira(member.credit.available_amount) : "—"}
                        </td>
                        <td className="px-5 py-4 text-right">
                          {member.status === "active" ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => setLimitMember(member)}
                              disabled={!canManage}
                            >
                              Set limit
                            </Button>
                          ) : (
                            <span className="text-xs text-ink/35">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </section>
        </div>

        <aside className="space-y-6">
          <Card>
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-teal">
              <Wallet size={14} />
              Current cycle
            </div>
            <h2 className="mt-2 font-display text-2xl text-ink">
              {credit.cycle ? monthLabel(credit.cycle.period_start) : "No cycle yet."}
            </h2>
            <div className="mt-5 space-y-3">
              <Metric label="Total limits" value={naira(credit.total_limit)} />
              <Metric label="Spent" value={naira(credit.total_spent)} />
              <Metric label="Reserved" value={naira(credit.total_reserved)} />
              <div className="border-t border-ink/10 pt-3">
                <Metric label="Available" value={naira(credit.total_available)} accent />
              </div>
            </div>
            {credit.cycle && (
              <div className="mt-4 flex items-center gap-2 text-xs text-ink/40">
                <CalendarClock size={14} />
                {dateLabel(credit.cycle.period_start)} – {dateLabel(credit.cycle.period_end)}
              </div>
            )}
          </Card>

          <Card>
            <div className="stat-label">Recovery, agreed first</div>
            <h2 className="mt-1 font-display text-2xl text-ink">No chasing.</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/55">
              CIVA does not chase repayment. The cooperative sets each limit within its recovery
              capacity, signs the recovery process before commitment and settles when due.
            </p>
            <div className="mt-4 rounded-xl border border-ink/10 bg-teal-soft/40 p-3.5 text-xs leading-relaxed text-ink/55">
              <div className="flex items-center gap-1.5 font-semibold text-teal">
                <Check size={14} /> Recorded agreement
              </div>
              <div className="mt-1.5">
                {cooperative.agreement_reference || "Not recorded yet"} ·{" "}
                {dateLabel(cooperative.agreement_signed_at)}
              </div>
            </div>
          </Card>

          <Card>
            <div className="stat-label">Members</div>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-soft text-teal">
                <Users size={18} />
              </div>
              <div>
                <div className="font-display text-2xl leading-none text-ink">{memberList.length}</div>
                <div className="mt-1 text-xs text-ink/45">in the register</div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="chip">{activeMembers.length} active</span>
              <span className="chip">{pendingMembers.length} pending</span>
            </div>
          </Card>
        </aside>
      </div>

      <SetLimitModal
        member={limitMember}
        minimum={100000}
        onClose={() => setLimitMember(null)}
        onDone={() => {
          queryClient.invalidateQueries({ queryKey: ["coop-members"] });
          queryClient.invalidateQueries({ queryKey: ["coop-credit-summary"] });
        }}
      />
      <RejectMemberModal
        member={rejectMember}
        onClose={() => setRejectMember(null)}
        onDone={() => queryClient.invalidateQueries({ queryKey: ["coop-members"] })}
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

function SetLimitModal({
  member,
  minimum,
  onClose,
  onDone,
}: {
  member: Member | null;
  minimum: number;
  onClose: () => void;
  onDone: () => void;
}) {
  const [limit, setLimit] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (member) {
      setLimit(member.credit?.limit_amount ?? String(minimum));
      setNote("");
      setError("");
    }
  }, [member, minimum]);

  const mutation = useMutation({
    mutationFn: () => setMemberLimit(member!.id, Number(limit), note),
    onSuccess: () => {
      onDone();
      onClose();
    },
    onError: (err) => setError(err instanceof ApiError ? err.message : "Could not set the limit."),
  });

  return (
    <Modal
      open={Boolean(member)}
      onClose={onClose}
      eyebrow="Monthly credit line"
      title={member?.full_name ?? ""}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="teal"
            loading={mutation.isPending}
            onClick={() => {
              setError("");
              if (Number(limit) < minimum) {
                setError(`Minimum monthly credit line is ${naira(minimum)}.`);
                return;
              }
              mutation.mutate();
            }}
          >
            Save monthly line
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-sm leading-relaxed text-ink/60">
          Set the line within the cooperative's recovery capacity. The member can spend up to it
          this month; unused credit does not carry forward.
        </p>
        {error && <InlineNotice tone="danger">{error}</InlineNotice>}
        <Field
          label="Monthly limit"
          required
          hint={`Minimum ${naira(minimum)}. The member's current line is ${member?.credit ? naira(member.credit.limit_amount) : "not set"}.`}
        >
          <TextInput
            type="number"
            min={minimum}
            step={10000}
            value={limit}
            onChange={(event) => setLimit(event.target.value)}
            placeholder="150000"
          />
        </Field>
        <Field label="Note">
          <TextArea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Why is this limit appropriate for this member?"
          />
        </Field>
      </div>
    </Modal>
  );
}

function RejectMemberModal({
  member,
  onClose,
  onDone,
}: {
  member: Member | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (member) {
      setReason("");
      setError("");
    }
  }, [member]);

  const mutation = useMutation({
    mutationFn: () => rejectMember(member!.id, reason.trim()),
    onSuccess: () => {
      onDone();
      onClose();
    },
    onError: (err) => setError(err instanceof ApiError ? err.message : "Could not reject the member."),
  });

  return (
    <Modal
      open={Boolean(member)}
      onClose={onClose}
      eyebrow="Membership review"
      title="Reject member"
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
            Reject member
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-sm leading-relaxed text-ink/60">
          {member?.full_name} will see the reason and can contact the cooperative to correct it.
        </p>
        {error && <InlineNotice tone="danger">{error}</InlineNotice>}
        <Field label="Reason" required>
          <TextInput
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="What needs to be corrected?"
          />
        </Field>
      </div>
    </Modal>
  );
}

"use client";

import * as React from "react";
import { Mail, RefreshCw, Search, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MembershipRecord } from "@/lib/membership/membership-service";
import {
  AdminConfirmModal,
  AdminNotice,
  AdminPageHeader,
  AdminTableSkeleton,
} from "@/components/admin/admin-ui";

const STATUS_FILTERS = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "pending", label: "Awaiting payment" },
  { id: "expired", label: "Expired" },
  { id: "cancelled", label: "Cancelled" },
  { id: "failed", label: "Failed" },
] as const;

const STATUS_STYLE: Record<MembershipRecord["status"], string> = {
  active: "bg-emerald-400/10 text-emerald-300 border-emerald-400/30",
  pending: "bg-amber-400/10 text-amber-200 border-amber-400/30",
  expired: "bg-zinc-400/10 text-zinc-300 border-zinc-400/30",
  cancelled: "bg-rose-400/10 text-rose-300 border-rose-400/30",
  failed: "bg-rose-400/10 text-rose-300 border-rose-400/30",
};

const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

export default function AdminMembersPage() {
  const [members, setMembers] = React.useState<MembershipRecord[]>([]);
  const [status, setStatus] = React.useState<string>("all");
  const [queryInput, setQueryInput] = React.useState("");
  const [debouncedQuery, setDebouncedQuery] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [note, setNote] = React.useState<string | null>(null);
  const [emailConfigured, setEmailConfigured] = React.useState(true);
  const [confirmState, setConfirmState] = React.useState<{
    member: MembershipRecord;
    action: "cancel" | "resend";
  } | null>(null);
  const [isMutating, setIsMutating] = React.useState(false);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(queryInput.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [queryInput]);

  const load = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const url = new URL("/api/admin/members", window.location.origin);
      if (status !== "all") url.searchParams.set("status", status);
      if (debouncedQuery) url.searchParams.set("query", debouncedQuery);
      const res = await fetch(url.toString());
      const data = await res.json();
      if (res.ok && data.success) {
        setMembers(data.members || []);
        setEmailConfigured(Boolean(data.emailConfigured));
      } else {
        setError(data.error || "Failed to load members.");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load members.");
    } finally {
      setIsLoading(false);
    }
  }, [status, debouncedQuery]);

  React.useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, [load]);

  const confirmAction = async () => {
    if (!confirmState) return;
    const { member, action } = confirmState;
    setIsMutating(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/members", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: member.id, action }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Action failed.");
        setConfirmState(null);
        return;
      }
      setNote(action === "cancel" ? `Cancelled membership for ${member.fullName}.` : `Member ID emailed to ${member.email}.`);
      setConfirmState(null);
      await load();
    } catch {
      setError("Network error. Please try again.");
      setConfirmState(null);
    } finally {
      setIsMutating(false);
    }
  };

  const activeCount = members.filter((m) => m.status === "active").length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <AdminPageHeader
        title="Flatel Members"
        description={`${activeCount} active · ${members.length} shown`}
        actions={
          <button
            type="button"
            onClick={() => void load()}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl bg-surface hover:bg-raised border border-line text-xs font-medium text-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={cn("h-3.5 w-3.5 text-gold", isLoading && "animate-spin")} />
            <span>Refresh</span>
          </button>
        }
      />

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 bg-raised/75 p-4 rounded-2xl border border-line">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" aria-hidden="true" />
          <input
            type="search"
            value={queryInput}
            onChange={(event) => setQueryInput(event.target.value)}
            placeholder="Search name, email, phone or Member ID…"
            aria-label="Search members"
            className="w-full min-h-[40px] rounded-xl border border-control bg-surface/90 pl-10 pr-3 text-xs text-fg placeholder-fg-faint focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setStatus(filter.id)}
              aria-pressed={status === filter.id}
              className={cn(
                "min-h-[34px] px-3 rounded-xl text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer",
                status === filter.id
                  ? "bg-gradient-to-r from-gold to-gold-deep text-ink font-bold shadow-sm shadow-gold/20"
                  : "bg-surface text-fg-muted hover:text-fg hover:bg-raised border border-line-soft"
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {!emailConfigured && (
        <AdminNotice
          tone="warning"
          message="Email is not configured, so new members are not emailed their Member ID. Set RESEND_API_KEY and EMAIL_FROM."
        />
      )}
      {note && <AdminNotice tone="success" message={note} onDismiss={() => setNote(null)} />}
      {error && <AdminNotice tone="error" message={error} onDismiss={() => setError(null)} />}

      <div className="rounded-2xl bg-raised/75 border border-line overflow-hidden shadow-xl">
        {isLoading && members.length === 0 ? (
          <AdminTableSkeleton rows={4} />
        ) : members.length === 0 ? (
          <div className="px-4 py-10 text-center text-xs sm:text-sm text-fg-muted">
            {error ? "Unable to display members." : "No members matched your filters."}
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-line-soft">
              {members.map((member) => (
                <div key={member.id} className="p-4 space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-fg">{member.fullName}</p>
                      <p className="text-fg-muted truncate">{member.email}</p>
                      <p className="text-fg-muted">{member.phone}</p>
                    </div>
                    <span className={cn("inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize shrink-0", STATUS_STYLE[member.status])}>
                      {member.status === "pending" ? "awaiting payment" : member.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-fg-soft pt-1">
                    <span>
                      <strong className="capitalize text-fg">{member.tier}</strong> ·{" "}
                      <span className="font-mono text-gold">{member.memberCode ?? "—"}</span>
                    </span>
                    <span className="tabular-nums text-fg-muted">
                      {formatDate(member.validFrom)} → {formatDate(member.validUntil)}
                    </span>
                  </div>

                  {member.status === "active" && (
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setConfirmState({ member, action: "resend" })}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3 rounded-lg border border-line text-xs text-gold hover:border-gold cursor-pointer"
                      >
                        <Mail className="h-3.5 w-3.5" /> Resend ID
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmState({ member, action: "cancel" })}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3 rounded-lg border border-rose-400/30 text-xs text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Cancel
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-surface/90 text-xs font-medium text-fg-muted border-b border-line-soft">
                  <tr>
                    <th className="px-4 py-3">Member</th>
                    <th className="px-4 py-3">Card</th>
                    <th className="px-4 py-3">Member ID</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Validity</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-soft">
                  {members.map((member) => (
                    <tr key={member.id} className="text-fg hover:bg-raised/70 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium">{member.fullName}</p>
                        <p className="text-xs text-fg-muted">{member.email} · {member.phone}</p>
                      </td>
                      <td className="px-4 py-3 capitalize">{member.tier}</td>
                      <td className="px-4 py-3 font-mono tracking-wider text-gold whitespace-nowrap">{member.memberCode ?? "—"}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={cn("inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize", STATUS_STYLE[member.status])}>
                          {member.status === "pending" ? "awaiting payment" : member.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-fg-soft tabular-nums whitespace-nowrap">
                        {formatDate(member.validFrom)} → {formatDate(member.validUntil)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex justify-end gap-2">
                          {member.status === "active" && (
                            <>
                              <button
                                type="button"
                                onClick={() => setConfirmState({ member, action: "resend" })}
                                className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg border border-line text-xs text-gold hover:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                              >
                                <Mail className="h-3.5 w-3.5" /> Resend ID
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmState({ member, action: "cancel" })}
                                className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg border border-rose-400/30 text-xs text-rose-300 hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                              >
                                <XCircle className="h-3.5 w-3.5" /> Cancel
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <AdminConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.action === "cancel" ? "Cancel membership?" : "Resend Member ID email?"}
        description={
          confirmState?.action === "cancel"
            ? `Cancel the membership for ${confirmState.member.fullName}? Their Member ID will stop working immediately. This does not issue a refund.`
            : confirmState?.action === "resend"
              ? `Send ${confirmState.member.fullName}'s Member ID (${confirmState.member.memberCode ?? ""}) to ${confirmState.member.email}?`
              : ""
        }
        confirmLabel={confirmState?.action === "cancel" ? "Cancel Membership" : "Send Email"}
        tone={confirmState?.action === "cancel" ? "danger" : "gold"}
        busy={isMutating}
        onConfirm={() => void confirmAction()}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
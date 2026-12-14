"use client";

import * as React from "react";
import {
  CalendarX,
  Plus,
  Trash2,
  Clock,
  RefreshCw,
} from "lucide-react";
import { RoomDetail } from "@/lib/mock-rooms";
import { BlockedDateRecord } from "@/lib/calendar-service";
import {
  AdminConfirmModal,
  AdminNotice,
  AdminPageHeader,
  AdminTableSkeleton,
  formatFlatLabel,
} from "@/components/admin/admin-ui";

function getLocalDateInputValue(date = new Date()) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

export default function AdminCalendarPage() {
  const [blocks, setBlocks] = React.useState<BlockedDateRecord[]>([]);
  const [units, setUnits] = React.useState<RoomDetail[]>([]);
  const [branches, setBranches] = React.useState<Array<{ slug: string; name: string }>>([]);
  const [selectedUnit, setSelectedUnit] = React.useState("");
  const [filterUnit, setFilterUnit] = React.useState("all");
  const [dateStart, setDateStart] = React.useState("");
  const [dateEnd, setDateEnd] = React.useState("");
  const [reason, setReason] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [notification, setNotification] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = React.useState<BlockedDateRecord | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [calRes, invRes] = await Promise.all([
        fetch("/api/admin/calendar"),
        fetch("/api/admin/inventory"),
      ]);

      const calData = await calRes.json();
      const invData = await invRes.json();

      if (!calRes.ok || !calData.success) {
        throw new Error(calData.error || "Failed to load calendar blocks.");
      }
      setBlocks(calData.blockedDates || []);

      if (invRes.ok && invData.success && invData.units) {
        setUnits(invData.units);
        setBranches(invData.branches || []);
        setSelectedUnit((current) => current || invData.units[0]?.slug || "");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load calendar data.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    queueMicrotask(() => {
      void fetchData();
    });
  }, [fetchData]);

  const handleAddBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotification(null);

    if (dateEnd < dateStart) {
      setError("End date must be on or after the start date.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unitId: selectedUnit,
          startDate: dateStart,
          endDate: dateEnd,
          reason,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setNotification(`Blocked ${dateStart}${dateEnd !== dateStart ? ` to ${dateEnd}` : ""} for ${formatFlatLabel(selectedUnit)}.`);
        setDateStart("");
        setDateEnd("");
        setReason("");
        await fetchData();
      } else {
        setError(data.error || "Failed to block dates.");
      }
    } catch {
      setError("Network error while blocking dates.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDeleteBlock = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/calendar?id=${encodeURIComponent(pendingDelete.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNotification(`Removed blackout on ${pendingDelete.blocked_date} for ${formatFlatLabel(pendingDelete.unit_id)}.`);
        setPendingDelete(null);
        await fetchData();
      } else {
        setError(data.error || "Failed to remove blackout.");
        setPendingDelete(null);
      }
    } catch {
      setError("Network error removing blackout.");
      setPendingDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const visibleBlocks = filterUnit === "all" ? blocks : blocks.filter((b) => b.unit_id === filterUnit);

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <AdminPageHeader
        title="Calendar Blackouts"
        description="Lock specific dates for maintenance, deep cleaning, or private offline reservations."
        actions={
          <button
            type="button"
            onClick={() => void fetchData()}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl bg-surface hover:bg-raised border border-line text-xs font-medium text-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-gold ${isLoading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        }
      />

      {notification && (
        <AdminNotice tone="success" message={notification} onDismiss={() => setNotification(null)} />
      )}
      {error && (
        <AdminNotice tone="error" message={error} onDismiss={() => setError(null)} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Blackout Form */}
        <div className="rounded-2xl bg-raised/75 border border-line p-5 shadow-xl h-fit">
          <h2 className="font-serif text-lg font-normal text-fg flex items-center gap-2 mb-4">
            <CalendarX className="w-4 h-4 text-gold" />
            <span>Block Specific Dates</span>
          </h2>

          <form onSubmit={handleAddBlock} className="space-y-3.5 text-xs">
            <div>
              <label htmlFor="calendar-unit" className="text-xs font-medium text-fg-soft block mb-1.5">
                Residence
              </label>
              <select
                id="calendar-unit"
                value={selectedUnit}
                onChange={(e) => setSelectedUnit(e.target.value)}
                className="w-full bg-surface/90 border border-control rounded-xl px-3 py-2 text-fg focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none transition-colors"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.slug}>
                    {u.title} ({branches.find((branch) => branch.slug === u.branchSlug)?.name || u.branchSlug})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="calendar-start-date" className="text-xs font-medium text-fg-soft block mb-1.5">
                  Start Date
                </label>
                <input
                  id="calendar-start-date"
                  type="date"
                  required
                  min={getLocalDateInputValue()}
                  value={dateStart}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setDateStart(nextStart);
                    if (dateEnd && dateEnd < nextStart) setDateEnd(nextStart);
                  }}
                  className="w-full bg-surface/90 border border-control rounded-xl px-3 py-2 text-fg focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none transition-colors"
                />
              </div>
              <div>
                <label htmlFor="calendar-end-date" className="text-xs font-medium text-fg-soft block mb-1.5">
                  End Date
                </label>
                <input
                  id="calendar-end-date"
                  type="date"
                  required
                  min={dateStart || getLocalDateInputValue()}
                  value={dateEnd}
                  onChange={(e) => setDateEnd(e.target.value)}
                  className="w-full bg-surface/90 border border-control rounded-xl px-3 py-2 text-fg focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="calendar-reason" className="text-xs font-medium text-fg-soft block mb-1.5">
                Reason / Note
              </label>
              <input
                id="calendar-reason"
                type="text"
                required
                maxLength={160}
                placeholder="e.g. Deep cleaning or owner stay"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full bg-surface/90 border border-control rounded-xl px-3 py-2 text-fg placeholder-fg-faint focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !selectedUnit}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 min-h-[40px] rounded-xl bg-gradient-to-r from-gold to-gold-deep hover:brightness-110 text-ink font-bold text-xs transition-[filter] shadow-md shadow-gold/15 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{isSubmitting ? "Locking Dates…" : "Block Dates"}</span>
            </button>
          </form>
        </div>

        {/* Existing Blackout List */}
        <div className="lg:col-span-2 rounded-2xl bg-raised/75 border border-line p-5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-serif text-lg font-normal text-fg flex items-center gap-2">
                <Clock className="w-4 h-4 text-gold" />
                <span>Active Date Blocks ({visibleBlocks.length})</span>
              </h2>
              <p className="text-xs text-fg-muted mt-0.5">
                Blocked dates cannot be booked on the website.
              </p>
            </div>
            {units.length > 0 && (
              <select
                aria-label="Filter blackouts by residence"
                value={filterUnit}
                onChange={(e) => setFilterUnit(e.target.value)}
                className="bg-surface border border-control rounded-xl px-3 py-1.5 text-xs text-fg focus-visible:border-gold focus-visible:outline-none"
              >
                <option value="all">All residences</option>
                {units.map((u) => (
                  <option key={u.id} value={u.slug}>
                    {u.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          {isLoading && blocks.length === 0 ? (
            <AdminTableSkeleton rows={3} />
          ) : visibleBlocks.length === 0 ? (
            <div className="p-8 text-center text-fg-muted text-xs border border-line-soft rounded-xl bg-surface">
              No active calendar blackouts. All flats are open for booking.
            </div>
          ) : (
            <div className="space-y-3">
              {visibleBlocks.map((block) => {
                const unitTitle = units.find((u) => u.slug === block.unit_id)?.title || formatFlatLabel(block.unit_id);
                return (
                  <div
                    key={block.id}
                    className="p-4 rounded-xl bg-surface border border-line-soft flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-gold text-xs px-2 py-0.5 rounded-md bg-raised border border-line">
                          {unitTitle}
                        </span>
                        <span className="text-xs text-fg tabular-nums font-semibold">
                          {block.blocked_date}
                        </span>
                      </div>
                      <p className="text-xs text-fg-muted truncate">{block.reason || "Maintenance"}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPendingDelete(block)}
                      className="p-2 rounded-lg bg-raised hover:bg-rose-500/20 text-fg-muted hover:text-rose-400 border border-line-soft transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer shrink-0"
                      title="Remove Blackout"
                      aria-label={`Remove blackout for ${unitTitle} on ${block.blocked_date}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <AdminConfirmModal
        open={Boolean(pendingDelete)}
        title="Remove blackout date?"
        description={
          pendingDelete
            ? `Unblock ${pendingDelete.blocked_date} for ${formatFlatLabel(pendingDelete.unit_id)}? Guests will be able to book this date again.`
            : ""
        }
        confirmLabel="Remove Blackout"
        tone="danger"
        busy={isDeleting}
        onConfirm={() => void confirmDeleteBlock()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
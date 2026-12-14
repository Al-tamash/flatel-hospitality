"use client";

import * as React from "react";
import {
  Search,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  Banknote,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { formatPrice } from "@/lib/constants";
import { BookingRecord } from "@/types/booking";
import {
  AdminConfirmModal,
  AdminNotice,
  AdminPageHeader,
  AdminTableSkeleton,
  formatFlatLabel,
  formatStayPurposeLabel,
} from "@/components/admin/admin-ui";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = React.useState<BookingRecord[]>([]);
  const [searchInput, setSearchInput] = React.useState("");
  const [debouncedQuery, setDebouncedQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [successNote, setSuccessNote] = React.useState<string | null>(null);
  const [confirmState, setConfirmState] = React.useState<
    | { type: "collect"; booking: BookingRecord }
    | { type: "cancel"; booking: BookingRecord }
    | null
  >(null);
  const [isMutating, setIsMutating] = React.useState(false);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchBookings = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const url = new URL("/api/admin/bookings", window.location.origin);
      if (statusFilter !== "all") url.searchParams.set("status", statusFilter);
      if (debouncedQuery) url.searchParams.set("query", debouncedQuery);

      const res = await fetch(url.toString());
      const data = await res.json();
      if (res.ok && data.success) {
        setBookings(data.bookings || []);
      } else {
        setError(data.error || "Failed to load bookings.");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load bookings.");
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, debouncedQuery]);

  React.useEffect(() => {
    queueMicrotask(() => {
      void fetchBookings();
    });
  }, [fetchBookings]);

  const applyUpdate = async (
    bookingId: string,
    payload: Record<string, unknown>,
    successMessage: string
  ) => {
    setIsMutating(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: bookingId, ...payload }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessNote(successMessage);
        setConfirmState(null);
        await fetchBookings();
      } else {
        setError(data.error || "Failed to update booking.");
        setConfirmState(null);
      }
    } catch {
      setError("Network error while updating booking.");
      setConfirmState(null);
    } finally {
      setIsMutating(false);
    }
  };

  const handleStatusChange = (booking: BookingRecord, newStatus: string) => {
    if (newStatus === booking.bookingStatus) return;
    if (newStatus === "cancelled") {
      setConfirmState({ type: "cancel", booking });
      return;
    }
    void applyUpdate(
      booking.id,
      { bookingStatus: newStatus },
      `Updated ${booking.bookingCode} status to ${newStatus.replace("_", " ")}.`
    );
  };

  const canCollectBalance = (booking: BookingRecord) =>
    !booking.balanceCollected &&
    (booking.bookingStatus === "confirmed" || booking.bookingStatus === "checked_in") &&
    booking.paymentStatus === "advance_paid";

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <AdminPageHeader
        title="Reservations & Collections"
        description="Track guest bookings, verify ID proof requirements, and record the 80% balance collected on arrival."
        actions={
          <button
            type="button"
            onClick={() => void fetchBookings()}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl bg-surface hover:bg-raised border border-line text-xs font-medium text-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-gold ${isLoading ? "animate-spin" : ""}`} />
            <span>Refresh Bookings</span>
          </button>
        }
      />

      {successNote && (
        <AdminNotice tone="success" message={successNote} onDismiss={() => setSuccessNote(null)} />
      )}
      {error && (
        <AdminNotice tone="error" message={error} onDismiss={() => setError(null)} />
      )}

      {/* Search and Filters Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 bg-raised/75 p-4 rounded-2xl border border-line">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-fg-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label="Search reservations"
            placeholder="Search by Booking ID (FLT-xxxxx), guest name, phone, or email…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full min-h-[40px] bg-surface/90 border border-control rounded-xl pl-10 pr-4 py-2 text-xs text-fg placeholder-fg-faint focus-visible:outline-none focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter bookings by status">
          {[
            { id: "all", label: "All Bookings" },
            { id: "confirmed", label: "Confirmed" },
            { id: "checked_in", label: "Checked In" },
            { id: "completed", label: "Completed" },
            { id: "cancelled", label: "Cancelled" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              aria-pressed={statusFilter === tab.id}
              className={`px-3 min-h-[34px] rounded-xl text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-gradient-to-r from-gold to-gold-deep text-ink font-bold shadow-sm shadow-gold/20"
                  : "bg-surface text-fg-muted hover:text-fg hover:bg-raised border border-line-soft"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Ledger */}
      <div className="rounded-2xl bg-raised/75 border border-line overflow-hidden shadow-xl">
        {isLoading && bookings.length === 0 ? (
          <AdminTableSkeleton rows={5} />
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center text-fg-muted text-xs sm:text-sm">
            No reservations matched your filters.
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-line-soft">
              {bookings.map((b) => (
                <div key={b.id} className="p-4 space-y-3 text-xs">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono font-bold text-sm text-gold block">{b.bookingCode}</span>
                      <span className="text-fg-muted block tabular-nums">
                        Booked {new Date(b.createdAt).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                    <select
                      value={b.bookingStatus}
                      aria-label={`Change status for booking ${b.bookingCode}`}
                      onChange={(e) => handleStatusChange(b, e.target.value)}
                      className="bg-surface border border-control text-xs text-fg rounded-lg px-2.5 min-h-[34px] focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="checked_in">Checked In</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div>
                    <span className="font-semibold text-sm text-fg block">{b.guest.fullName}</span>
                    <span className="text-fg-muted block mt-0.5">{b.guest.phone} · {b.guest.email}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium mt-1.5 px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-300 border border-blue-500/25">
                      <ShieldCheck className="w-3 h-3" />
                      {b.guest.isInternational ? "Passport Required" : "Govt ID Required"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-fg-muted">
                    <span>
                      <strong className="text-fg">{formatFlatLabel(b.unitId)}</strong> · {formatStayPurposeLabel(b.stayPurpose)}
                    </span>
                    <span className="tabular-nums">
                      {b.checkInDate} → {b.checkOutDate} ({b.totalNights}N)
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-line-soft">
                    <div className="tabular-nums">
                      <span className="text-fg-muted block">Total {formatPrice(b.pricing.grossTotal)}</span>
                      <span className="text-gold font-bold">80% Balance: {formatPrice(b.pricing.balanceDueOnArrival)}</span>
                    </div>
                    {b.balanceCollected ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Collected
                      </span>
                    ) : canCollectBalance(b) ? (
                      <button
                        type="button"
                        onClick={() => setConfirmState({ type: "collect", booking: b })}
                        className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-xl bg-gradient-to-r from-gold to-gold-deep hover:brightness-110 text-ink font-bold text-xs transition-[filter] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                      >
                        <Banknote className="w-3.5 h-3.5" />
                        <span>Mark Collected</span>
                      </button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface/90 text-xs font-medium text-fg-muted border-b border-line-soft">
                  <tr>
                    <th className="py-3.5 px-3">Booking ID</th>
                    <th className="py-3.5 px-3">Guest Information</th>
                    <th className="py-3.5 px-3">Residence &amp; Purpose</th>
                    <th className="py-3.5 px-3">Dates &amp; Guests</th>
                    <th className="py-3.5 px-3">Payment Breakdown</th>
                    <th className="py-3.5 px-3">Arrival Desk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-soft text-fg">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-raised/70 transition-colors">
                      <td className="py-4 px-3 align-top whitespace-nowrap">
                        <span className="font-mono font-bold text-sm text-gold block">
                          {b.bookingCode}
                        </span>
                        <span className="text-xs text-fg-muted block mt-0.5 tabular-nums">
                          {new Date(b.createdAt).toLocaleDateString("en-IN")}
                        </span>
                        <div className="mt-2">
                          <select
                            value={b.bookingStatus}
                            aria-label={`Change status for booking ${b.bookingCode}`}
                            onChange={(e) => handleStatusChange(b, e.target.value)}
                            className="bg-surface border border-control text-xs text-fg rounded-lg px-2 py-1 focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="checked_in">Checked In</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </td>

                      <td className="py-4 px-3 align-top">
                        <span className="font-semibold text-fg text-sm block">{b.guest.fullName}</span>
                        <div className="flex items-center gap-1.5 text-xs text-fg-muted mt-1">
                          <Phone className="w-3 h-3 text-gold shrink-0" />
                          <span>{b.guest.phone}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-fg-muted mt-0.5">
                          <Mail className="w-3 h-3 text-fg-faint shrink-0" />
                          <span className="truncate max-w-[180px]">{b.guest.email}</span>
                        </div>
                        <div className="mt-1.5">
                          <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-300 border border-blue-500/25">
                            <ShieldCheck className="w-3 h-3" />
                            {b.guest.isInternational ? "Passport Required" : "Govt ID Required"}
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-3 align-top">
                        <span className="font-semibold text-fg block">{formatFlatLabel(b.unitId)}</span>
                        <span className="text-xs text-gold font-medium block mt-0.5">
                          {formatStayPurposeLabel(b.stayPurpose)}
                        </span>
                        {b.guest.specialRequests && (
                          <p className="text-xs text-fg-muted italic mt-1 max-w-[190px] leading-relaxed">
                            &ldquo;{b.guest.specialRequests}&rdquo;
                          </p>
                        )}
                      </td>

                      <td className="py-4 px-3 align-top whitespace-nowrap">
                        <span className="font-medium text-fg block tabular-nums">
                          {b.checkInDate} → {b.checkOutDate}
                        </span>
                        <span className="text-xs text-fg-muted block mt-0.5 tabular-nums">
                          {b.totalNights} {b.totalNights === 1 ? "night" : "nights"} · {b.adultsCount} {b.adultsCount === 1 ? "adult" : "adults"}
                          {b.kidsCount > 0 ? `, ${b.kidsCount} ${b.kidsCount === 1 ? "kid" : "kids"}` : ""}
                        </span>
                      </td>

                      <td className="py-4 px-3 align-top tabular-nums whitespace-nowrap">
                        <div className="space-y-0.5">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-xs text-fg-muted">Gross:</span>
                            <span className="font-semibold text-fg">
                              {formatPrice(b.pricing.grossTotal)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-xs text-fg-muted">
                              {b.paymentStatus === "advance_paid" || b.paymentStatus === "fully_paid"
                                ? "Advance paid:"
                                : "Advance due:"}
                            </span>
                            <span className="font-medium text-fg">
                              {formatPrice(b.pricing.advancePayable)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-3 pt-1 border-t border-line-soft">
                            <span className="text-xs text-gold font-bold">80% Balance:</span>
                            <span className="font-bold text-gold">
                              {formatPrice(b.pricing.balanceDueOnArrival)}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-3 align-top whitespace-nowrap">
                        {b.balanceCollected ? (
                          <div className="flex flex-col items-start gap-1">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Collected</span>
                            </span>
                            <span className="text-xs text-fg-muted">
                              Settled on Arrival
                            </span>
                          </div>
                        ) : canCollectBalance(b) ? (
                          <div className="flex flex-col items-stretch gap-2">
                            <span className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/25">
                              <Clock className="w-3 h-3" /> Pending on Arrival
                            </span>
                            <button
                              type="button"
                              onClick={() => setConfirmState({ type: "collect", booking: b })}
                              className="inline-flex items-center justify-center gap-1.5 px-3 min-h-[34px] rounded-xl bg-gradient-to-r from-gold to-gold-deep hover:brightness-110 text-ink font-bold text-xs transition-[filter] shadow-md shadow-gold/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                            >
                              <Banknote className="w-3.5 h-3.5" />
                              <span>Mark Collected</span>
                            </button>
                          </div>
                        ) : (
                          <span className="inline-flex items-center text-xs font-medium text-fg-muted px-2 py-0.5 rounded-md bg-surface border border-line-soft capitalize">
                            {b.bookingStatus === "cancelled"
                              ? "Cancelled"
                              : b.paymentStatus === "pending"
                                ? "Awaiting Advance"
                                : b.paymentStatus.replace("_", " ")}
                          </span>
                        )}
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
        title={
          confirmState?.type === "cancel"
            ? "Cancel reservation?"
            : "Confirm 80% balance collection"
        }
        description={
          confirmState?.type === "cancel"
            ? `Cancel booking ${confirmState.booking.bookingCode} for ${confirmState.booking.guest.fullName}? This frees the dates and marks the booking cancelled.`
            : confirmState?.type === "collect"
              ? `Confirm ${formatPrice(confirmState.booking.pricing.balanceDueOnArrival)} was collected at the property for ${confirmState.booking.bookingCode}.`
              : ""
        }
        confirmLabel={confirmState?.type === "cancel" ? "Cancel Booking" : "Confirm Collected"}
        tone={confirmState?.type === "cancel" ? "danger" : "gold"}
        busy={isMutating}
        onConfirm={() => {
          if (!confirmState) return;
          if (confirmState.type === "cancel") {
            void applyUpdate(
              confirmState.booking.id,
              { bookingStatus: "cancelled" },
              `Cancelled booking ${confirmState.booking.bookingCode}.`
            );
          } else {
            void applyUpdate(
              confirmState.booking.id,
              { balanceCollected: true, bookingStatus: "checked_in" },
              `Marked 80% arrival balance collected for ${confirmState.booking.bookingCode}.`
            );
          }
        }}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
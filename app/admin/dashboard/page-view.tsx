"use client";

import * as React from "react";
import Link from "next/link";
import {
  Building2,
  CreditCard,
  Banknote,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  RefreshCw,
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

interface DashboardStats {
  todayArrivals: number;
  activeOccupancies: number;
  totalCapacityUnits: number;
  totalAdvanceCollected: number;
  pendingBalanceDue: number;
  occupancyRate: number;
  totalBookings: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = React.useState<DashboardStats>({
    todayArrivals: 0,
    activeOccupancies: 0,
    totalCapacityUnits: 0,
    totalAdvanceCollected: 0,
    pendingBalanceDue: 0,
    occupancyRate: 0,
    totalBookings: 0,
  });
  const [recentBookings, setRecentBookings] = React.useState<BookingRecord[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = React.useState<string | null>(null);
  const [pendingCollect, setPendingCollect] = React.useState<{
    id: string;
    bookingCode: string;
    balanceDue: number;
  } | null>(null);
  const [isCollecting, setIsCollecting] = React.useState(false);

  const fetchDashboardData = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [statsRes, bookingsRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/admin/bookings?limit=5"),
      ]);

      const statsData = await statsRes.json();
      const bookingsData = await bookingsRes.json();

      if (!statsRes.ok || !statsData.success) {
        throw new Error(statsData.error || "Failed to load dashboard statistics.");
      }
      if (!bookingsRes.ok || !bookingsData.success) {
        throw new Error(bookingsData.error || "Failed to load recent bookings.");
      }

      if (statsData.stats) setStats(statsData.stats);
      if (bookingsData.bookings) setRecentBookings(bookingsData.bookings);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard data.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    queueMicrotask(() => {
      void fetchDashboardData();
    });
  }, [fetchDashboardData]);

  const confirmCollectBalance = async () => {
    if (!pendingCollect) return;
    setIsCollecting(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: pendingCollect.id,
          balanceCollected: true,
          bookingStatus: "checked_in",
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setActionSuccess(`Marked 80% arrival balance collected for ${pendingCollect.bookingCode}.`);
        setPendingCollect(null);
        await fetchDashboardData();
      } else {
        setError(data.error || "Failed to update balance collection status.");
        setPendingCollect(null);
      }
    } catch {
      setError("Network error while updating balance collection.");
      setPendingCollect(null);
    } finally {
      setIsCollecting(false);
    }
  };

  const canCollectBalance = (booking: BookingRecord) =>
    !booking.balanceCollected &&
    (booking.bookingStatus === "confirmed" || booking.bookingStatus === "checked_in") &&
    booking.paymentStatus === "advance_paid";

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <AdminPageHeader
        title="Hospitality Dashboard"
        description="Real-time occupancy, arrivals, and 20% advance / 80% on-arrival collection metrics."
        actions={
          <>
            <button
              type="button"
              onClick={() => void fetchDashboardData()}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl bg-surface hover:bg-raised border border-line text-xs font-medium text-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-gold ${isLoading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
            <div className="inline-flex items-center gap-2 px-3.5 min-h-[38px] rounded-xl bg-surface border border-line text-xs text-gold whitespace-nowrap">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
              <span>Live Operations · Hyderabad</span>
            </div>
          </>
        }
      />

      {actionSuccess && (
        <AdminNotice tone="success" message={actionSuccess} onDismiss={() => setActionSuccess(null)} />
      )}
      {error && (
        <AdminNotice tone="error" message={error} onDismiss={() => setError(null)} />
      )}

      {/* 4 KPI METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-raised/75 border border-line p-5 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 text-fg-muted">
            <span className="text-xs font-medium text-fg-muted">Today&apos;s arrivals</span>
            <Clock className="w-4 h-4 text-gold shrink-0" />
          </div>
          <div className="mt-4">
            <span className="text-3xl font-semibold tabular-nums text-fg">
              {stats.todayArrivals}
            </span>
            <span className="text-xs text-fg-muted block mt-1 tabular-nums">
              Check-in window: 11:00 AM – 1:00 PM
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-raised/75 border border-line p-5 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 text-fg-muted">
            <span className="text-xs font-medium text-fg-muted">Active occupancies</span>
            <Building2 className="w-4 h-4 text-gold shrink-0" />
          </div>
          <div className="mt-4">
            <span className="text-3xl font-semibold tabular-nums text-gold">
              {stats.activeOccupancies}{" "}
              <span className="text-base text-fg-muted font-normal">
                / {stats.totalCapacityUnits} Units
              </span>
            </span>
            <span className="text-xs text-emerald-400 block mt-1 tabular-nums">
              {stats.occupancyRate}% current capacity
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-raised/75 border border-line p-5 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 text-fg-muted">
            <span className="text-xs font-medium text-fg-muted">20% online collected</span>
            <CreditCard className="w-4 h-4 text-gold shrink-0" />
          </div>
          <div className="mt-4">
            <span className="text-3xl font-semibold tabular-nums text-fg">
              {formatPrice(stats.totalAdvanceCollected)}
            </span>
            <span className="text-xs text-fg-muted block mt-1">
              Confirmed Razorpay advance
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-raised/75 border border-line p-5 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 text-fg-muted">
            <span className="text-xs font-medium text-fg-muted">80% due on arrival</span>
            <Banknote className="w-4 h-4 text-gold shrink-0" />
          </div>
          <div className="mt-4">
            <span className="text-3xl font-semibold tabular-nums text-gold">
              {formatPrice(stats.pendingBalanceDue)}
            </span>
            <span className="text-xs text-fg-muted block mt-1">
              Payable via Cash / UPI at property
            </span>
          </div>
        </div>
      </div>

      {/* Recent Reservations */}
      <section className="rounded-2xl bg-raised/75 border border-line overflow-hidden shadow-xl">
        <div className="p-5 border-b border-line-soft flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-lg sm:text-xl font-normal text-fg">
              Recent Bookings &amp; Collection Actions
            </h2>
            <p className="text-xs text-fg-muted mt-0.5">
              Verify guest IDs on arrival and mark the 80% property balance once settled.
            </p>
          </div>
          <Link
            href="/admin/bookings"
            className="text-xs text-gold hover:underline font-semibold inline-flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-md px-1 py-0.5"
          >
            <span>View All ({stats.totalBookings})</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isLoading && recentBookings.length === 0 ? (
          <AdminTableSkeleton rows={4} />
        ) : recentBookings.length === 0 ? (
          <div className="p-10 text-center text-fg-muted text-xs">
            No reservations recorded yet. Confirmed guest bookings will appear here automatically.
          </div>
        ) : (
          <>
            {/* Mobile Compact Cards */}
            <div className="md:hidden divide-y divide-line-soft">
              {recentBookings.map((b) => (
                <div key={b.id} className="p-4 space-y-3 text-xs">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono font-bold text-gold block">{b.bookingCode}</span>
                      <span className="font-semibold text-sm text-fg block mt-0.5">{b.guest.fullName}</span>
                      <span className="text-fg-muted block">{b.guest.phone}</span>
                    </div>
                    {b.balanceCollected ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/25 shrink-0">
                        <CheckCircle2 className="w-3 h-3" /> Collected
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/25 shrink-0">
                        <Clock className="w-3 h-3" /> {b.bookingStatus === "cancelled" ? "Cancelled" : "Pending"}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-fg-muted">
                    <span>
                      <strong className="text-fg">{formatFlatLabel(b.unitId)}</strong> · {formatStayPurposeLabel(b.stayPurpose)}
                    </span>
                    <span className="tabular-nums">
                      {b.checkInDate} → {b.checkOutDate} ({b.totalNights}N)
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="tabular-nums">
                      <span className="text-fg-muted">80% Due: </span>
                      <span className="font-bold text-gold">{formatPrice(b.pricing.balanceDueOnArrival)}</span>
                    </div>
                    {canCollectBalance(b) && (
                      <button
                        type="button"
                        onClick={() =>
                          setPendingCollect({
                            id: b.id,
                            bookingCode: b.bookingCode,
                            balanceDue: b.pricing.balanceDueOnArrival,
                          })
                        }
                        className="px-3 min-h-[34px] rounded-lg bg-gradient-to-r from-gold to-gold-deep hover:brightness-110 text-ink font-bold text-xs transition-[filter] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                      >
                        Mark Collected
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface/90 text-xs font-medium text-fg-muted border-b border-line-soft">
                  <tr>
                    <th className="py-3 px-4">Booking ID</th>
                    <th className="py-3 px-4">Guest</th>
                    <th className="py-3 px-4">Residence</th>
                    <th className="py-3 px-4">Stay Dates</th>
                    <th className="py-3 px-4">20% Advance</th>
                    <th className="py-3 px-4">80% Balance</th>
                    <th className="py-3 px-4">Collection Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-soft text-fg">
                  {recentBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-raised/70 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-gold whitespace-nowrap">{b.bookingCode}</td>
                      <td className="py-3 px-4">
                        <span className="font-semibold block text-fg">{b.guest.fullName}</span>
                        <span className="text-xs text-fg-muted">{b.guest.phone}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-fg block">{formatFlatLabel(b.unitId)}</span>
                        <span className="text-xs text-fg-muted block">{formatStayPurposeLabel(b.stayPurpose)}</span>
                      </td>
                      <td className="py-3 px-4 text-fg-muted tabular-nums whitespace-nowrap">
                        {b.checkInDate} → {b.checkOutDate} ({b.totalNights}N)
                      </td>
                      <td className="py-3 px-4 text-emerald-400 font-semibold tabular-nums whitespace-nowrap">
                        {formatPrice(b.pricing.advancePayable)}
                      </td>
                      <td className="py-3 px-4 font-bold text-gold tabular-nums whitespace-nowrap">
                        {formatPrice(b.pricing.balanceDueOnArrival)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {b.balanceCollected ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/25">
                            <CheckCircle2 className="w-3 h-3" /> Collected
                          </span>
                        ) : b.bookingStatus === "cancelled" || b.paymentStatus === "failed" ? (
                          <span className="inline-flex items-center text-xs font-semibold text-rose-300 bg-rose-500/10 px-2 py-0.5 rounded-md border border-rose-500/25 capitalize">
                            {b.bookingStatus}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/25">
                            <Clock className="w-3 h-3" /> {b.paymentStatus === "pending" ? "Awaiting Advance" : "Pending on Arrival"}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {canCollectBalance(b) && (
                          <button
                            type="button"
                            onClick={() =>
                              setPendingCollect({
                                id: b.id,
                                bookingCode: b.bookingCode,
                                balanceDue: b.pricing.balanceDueOnArrival,
                              })
                            }
                            className="px-3 min-h-[32px] rounded-lg bg-gradient-to-r from-gold to-gold-deep hover:brightness-110 text-ink font-bold text-xs transition-[filter] whitespace-nowrap shadow-sm shadow-gold/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                          >
                            Mark Collected
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <AdminConfirmModal
        open={Boolean(pendingCollect)}
        title="Confirm 80% balance collection"
        description={
          pendingCollect
            ? `Confirm you have collected ${formatPrice(pendingCollect.balanceDue)} (Cash / UPI) for booking ${pendingCollect.bookingCode}. This marks the reservation as checked in and fully paid.`
            : ""
        }
        confirmLabel="Confirm Collected"
        busy={isCollecting}
        onConfirm={() => void confirmCollectBalance()}
        onCancel={() => setPendingCollect(null)}
      />
    </div>
  );
}
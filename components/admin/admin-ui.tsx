"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export const PURPOSE_DISPLAY_LABELS: Record<string, string> = {
  medical: "Medical Stay",
  tourism: "Tourism & Heritage",
  corporate: "Corporate Stay",
  family: "Family Vacation",
  wedding: "Wedding Stay",
  accommodation_only: "Accommodation Only",
};

export function formatStayPurposeLabel(purpose: string | null | undefined): string {
  if (!purpose) return "Accommodation Only";
  return PURPOSE_DISPLAY_LABELS[purpose] || purpose.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatFlatLabel(unitId: string | null | undefined): string {
  if (!unitId) return "Residence";
  const match = unitId.trim().match(/^(\d)bhk$/i);
  if (match) return `${match[1]} BHK`;
  return unitId
    .replace(/-/g, " ")
    .replace(/\b(\d)bhk\b/gi, "$1 BHK")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function slugifyInput(value: string, maxLength = 50): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
}

interface AdminPageHeaderProps {
  title: string;
  description: string;
  actions?: React.ReactNode;
}

export function AdminPageHeader({ title, description, actions }: AdminPageHeaderProps) {
  return (
    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-serif text-2xl sm:text-3xl font-normal text-fg leading-tight">
          {title}
        </h1>
        <p className="text-xs sm:text-sm text-fg-muted mt-1 leading-relaxed">
          {description}
        </p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div> : null}
    </header>
  );
}

interface AdminNoticeProps {
  tone: "success" | "error" | "warning";
  message: string;
  onDismiss?: () => void;
}

export function AdminNotice({ tone, message, onDismiss }: AdminNoticeProps) {
  const styles =
    tone === "success"
      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
      : tone === "warning"
        ? "bg-amber-400/10 border-amber-400/30 text-amber-200"
        : "bg-rose-500/10 border-rose-500/30 text-rose-300";

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("px-4 py-3 rounded-xl border text-xs sm:text-sm font-medium flex items-start justify-between gap-3", styles)}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        {tone === "success" ? (
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
        ) : (
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
        )}
        <span className="leading-relaxed">{message}</span>
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="p-0.5 rounded-md opacity-75 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      ) : null}
    </div>
  );
}

interface AdminConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  tone?: "gold" | "danger";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function AdminConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  tone = "gold",
  busy = false,
  onConfirm,
  onCancel,
}: AdminConfirmModalProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/85 backdrop-blur-sm p-4"
      onClick={() => {
        if (!busy) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-confirm-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-raised border border-line p-6 shadow-2xl space-y-4"
      >
        <div className="space-y-1.5">
          <h2 id="admin-confirm-title" className="font-serif text-xl font-normal text-fg">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-fg-muted leading-relaxed">
            {description}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="px-4 min-h-[38px] rounded-xl bg-surface border border-line text-xs font-medium text-fg-soft hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-50 cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={cn(
              "px-4 min-h-[38px] rounded-xl text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-50 cursor-pointer transition-colors",
              tone === "danger"
                ? "bg-rose-500/20 border border-rose-500/40 text-rose-200 hover:bg-rose-500/30"
                : "bg-gradient-to-r from-gold to-gold-deep text-ink hover:brightness-110"
            )}
          >
            {busy ? "Updating…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminTableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="p-4 sm:p-5 space-y-3" aria-busy="true" aria-label="Loading records">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-14 rounded-xl bg-surface/80 border border-line-soft animate-pulse"
        />
      ))}
    </div>
  );
}

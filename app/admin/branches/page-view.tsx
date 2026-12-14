"use client";

import * as React from "react";
import { Edit2, ExternalLink, MapPin, Plus, RefreshCw } from "lucide-react";
import {
  AdminNotice,
  AdminPageHeader,
  AdminTableSkeleton,
  slugifyInput,
} from "@/components/admin/admin-ui";
import { cn } from "@/lib/utils";

type Branch = {
  slug: string;
  name: string;
  address: string;
  google_maps_url: string | null;
  status: string;
};

const empty = { slug: "", name: "", address: "", googleMapsUrl: "", status: "active" };

export default function AdminBranchesPage() {
  const [branches, setBranches] = React.useState<Branch[]>([]);
  const [form, setForm] = React.useState(empty);
  const [slugTouched, setSlugTouched] = React.useState(false);
  const [editing, setEditing] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const load = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/branches");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load branches.");
      setBranches(data.branches || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load branches.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, [load]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch("/api/admin/branches", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save branch.");
      setForm(empty);
      setSlugTouched(false);
      setEditing(false);
      await load();
      setSuccess(editing ? "Branch details updated." : "New branch added.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save branch.");
    } finally {
      setBusy(false);
    }
  }

  const resetForm = () => {
    setEditing(false);
    setSlugTouched(false);
    setForm(empty);
    setError(null);
  };

  const fieldClass =
    "mt-1.5 w-full rounded-xl border border-control bg-surface/90 px-3 py-2 text-xs sm:text-sm text-fg placeholder-fg-faint focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none transition-colors";

  return (
    <div className="mx-auto max-w-7xl space-y-6 font-sans">
      <AdminPageHeader
        title="Branches"
        description="Manage Flatel locations, addresses, Google Maps links, and branch availability."
        actions={
          <button
            type="button"
            onClick={() => void load()}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl bg-surface hover:bg-raised border border-line text-xs font-medium text-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-gold ${isLoading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        }
      />

      {success && (
        <AdminNotice tone="success" message={success} onDismiss={() => setSuccess(null)} />
      )}
      {error && (
        <AdminNotice tone="error" message={error} onDismiss={() => setError(null)} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Branch List */}
        <div className="lg:col-span-3 space-y-3">
          {isLoading && branches.length === 0 ? (
            <div className="rounded-2xl bg-raised/75 border border-line">
              <AdminTableSkeleton rows={2} />
            </div>
          ) : branches.length === 0 ? (
            <div className="rounded-2xl bg-raised/75 border border-line p-8 text-center text-xs text-fg-muted">
              No branches found. Add your first branch using the form.
            </div>
          ) : (
            branches.map((branch) => {
              const isSelected = editing && form.slug === branch.slug;
              return (
                <div
                  key={branch.slug}
                  className={cn(
                    "rounded-2xl bg-raised/75 border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors",
                    isSelected ? "border-gold" : "border-line"
                  )}
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-serif text-lg font-normal text-fg">{branch.name}</h2>
                      <span
                        className={cn(
                          "text-xs font-semibold px-2 py-0.5 rounded-md border capitalize",
                          branch.status === "active"
                            ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/25"
                            : "bg-zinc-500/10 text-zinc-300 border-zinc-500/25"
                        )}
                      >
                        {branch.status}
                      </span>
                    </div>
                    <p className="text-xs text-fg-muted flex items-start gap-1.5 leading-relaxed">
                      <MapPin className="w-3.5 h-3.5 text-gold shrink-0 mt-0.5" />
                      <span>{branch.address}</span>
                    </p>
                    <p className="text-xs text-fg-faint font-mono">/{branch.slug}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {branch.google_maps_url && (
                      <a
                        href={branch.google_maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 min-h-[34px] rounded-xl bg-surface border border-line text-xs text-fg-soft hover:text-fg hover:border-gold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                      >
                        <span>Map</span>
                        <ExternalLink className="w-3 h-3 text-gold" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(true);
                        setError(null);
                        setForm({
                          slug: branch.slug,
                          name: branch.name,
                          address: branch.address,
                          googleMapsUrl: branch.google_maps_url || "",
                          status: branch.status,
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3 min-h-[34px] rounded-xl bg-gradient-to-r from-gold to-gold-deep hover:brightness-110 text-ink font-bold text-xs transition-[filter] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Add / Edit Form */}
        <form
          onSubmit={save}
          className="lg:col-span-2 rounded-2xl bg-raised/75 border border-line p-5 space-y-4 h-fit shadow-xl"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-normal text-fg flex items-center gap-2">
              {editing ? <Edit2 className="w-4 h-4 text-gold" /> : <Plus className="w-4 h-4 text-gold" />}
              <span>{editing ? "Edit Branch" : "Add New Branch"}</span>
            </h2>
            {editing && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-fg-muted hover:text-fg underline cursor-pointer"
              >
                New branch instead
              </button>
            )}
          </div>

          <label className="block text-xs font-medium text-fg-soft">
            Branch name
            <input
              required
              maxLength={100}
              placeholder="e.g. Moghal Pura"
              className={fieldClass}
              value={form.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  name,
                  slug: !editing && !slugTouched ? slugifyInput(name, 50) : prev.slug,
                }));
              }}
            />
          </label>

          <label className="block text-xs font-medium text-fg-soft">
            URL identifier (auto-generated)
            <input
              required
              maxLength={50}
              disabled={editing}
              placeholder="e.g. moghal-pura"
              className={cn(fieldClass, "font-mono disabled:opacity-60")}
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setForm({ ...form, slug: slugifyInput(e.target.value, 50) });
              }}
            />
          </label>

          <label className="block text-xs font-medium text-fg-soft">
            Full address
            <textarea
              required
              rows={3}
              maxLength={500}
              placeholder="Street, landmark, Hyderabad, Telangana"
              className={fieldClass}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </label>

          <label className="block text-xs font-medium text-fg-soft">
            Google Maps link (HTTPS)
            <input
              type="url"
              placeholder="https://maps.google.com/?q=..."
              className={fieldClass}
              value={form.googleMapsUrl}
              onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
            />
          </label>

          <label className="block text-xs font-medium text-fg-soft">
            Visibility status
            <select
              className={fieldClass}
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="active">Active (Visible on Website)</option>
              <option value="inactive">Inactive (Hidden)</option>
            </select>
          </label>

          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="submit"
              disabled={busy}
              className="flex-1 min-h-[40px] rounded-xl bg-gradient-to-r from-gold to-gold-deep hover:brightness-110 text-ink font-bold text-xs transition-[filter] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
            >
              {busy ? "Saving…" : editing ? "Update Branch" : "Add Branch"}
            </button>
            {editing && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 min-h-[40px] rounded-xl bg-surface border border-line text-xs text-fg-soft hover:text-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
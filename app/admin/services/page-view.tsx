"use client";

import * as React from "react";
import {
  Gift,
  Plus,
  Edit2,
  Trash2,
  Tag,
  HeartPulse,
  Compass,
  Briefcase,
  Users,
  Sparkles,
  RefreshCw,
  X,
} from "lucide-react";
import { AddonRecord } from "@/lib/addon-service";
import { PurposePackage } from "@/lib/mock-rooms";
import {
  AdminConfirmModal,
  AdminNotice,
  AdminPageHeader,
  AdminTableSkeleton,
  slugifyInput,
} from "@/components/admin/admin-ui";

type StayTabId = "medical" | "tourism" | "corporate" | "family" | "wedding";

const STAY_TABS: Array<{ id: StayTabId; label: string; icon: typeof HeartPulse }> = [
  { id: "medical", label: "Medistay Healthcare", icon: HeartPulse },
  { id: "tourism", label: "Tourism & Heritage", icon: Compass },
  { id: "corporate", label: "Corporate Executive", icon: Briefcase },
  { id: "family", label: "Family Vacation", icon: Users },
  { id: "wedding", label: "Wedding Stay", icon: Sparkles },
];

export default function AdminServicesPage() {
  const [activeTab, setActiveTab] = React.useState<StayTabId>("medical");
  const [addons, setAddons] = React.useState<AddonRecord[]>([]);
  const [packages, setPackages] = React.useState<PurposePackage[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [saveNote, setSaveNote] = React.useState<string | null>(null);

  // Inline Rate Edit State
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editPrice, setEditPrice] = React.useState<number>(500);
  const [editType, setEditType] = React.useState<string>("per_booking");
  const [isUpdating, setIsUpdating] = React.useState(false);

  // Add Service Modal State
  const [showAddModal, setShowAddModal] = React.useState(false);
  const [addError, setAddError] = React.useState<string | null>(null);
  const [isCreating, setIsCreating] = React.useState(false);
  const [newService, setNewService] = React.useState({
    name: "",
    price: 500,
    pricingType: "per_booking" as "per_booking" | "per_night" | "quote",
    isFree: false,
    disclaimer: "",
  });

  // Delete Confirm State
  const [pendingDelete, setPendingDelete] = React.useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const fetchServices = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/services");
      const data = await res.json();
      if (res.ok && data.success) {
        setAddons(data.addons || []);
        if (data.packages) setPackages(data.packages);
      } else {
        setError(data.error || "Failed to load services.");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load services.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    queueMicrotask(() => {
      void fetchServices();
    });
  }, [fetchServices]);

  const currentPkg = packages.find((p) => p.id === activeTab);
  const currentAddons = addons.filter((a) => a.purpose_tag === activeTab);

  const handleToggleFree = async (addon: AddonRecord) => {
    setError(null);
    try {
      const newIsFree = !addon.is_free;
      const res = await fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: addon.id,
          is_free: newIsFree,
          price: newIsFree ? null : (addon.price || 500),
          pricing_type: newIsFree ? "free" : (addon.pricing_type === "free" ? "per_booking" : addon.pricing_type),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSaveNote(`Updated ${addon.service_name} to ${newIsFree ? "Free" : "Paid"}.`);
        await fetchServices();
      } else {
        setError(data.error || "Failed to update service status.");
      }
    } catch {
      setError("Network error updating service.");
    }
  };

  const handleSaveEdit = async (addonId: string) => {
    if (editType !== "quote" && (!Number.isSafeInteger(editPrice) || editPrice <= 0)) {
      setError("Enter a valid positive whole-rupee price.");
      return;
    }

    setIsUpdating(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: addonId,
          price: editType === "quote" ? null : editPrice,
          pricing_type: editType,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setEditingId(null);
        setSaveNote("Updated service pricing.");
        await fetchServices();
      } else {
        setError(data.error || "Failed to update pricing.");
      }
    } catch {
      setError("Network error updating pricing.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    const idSlug = slugifyInput(`${activeTab}-${newService.name}`, 45) || `${activeTab}-${Date.now()}`;

    if (!newService.isFree && newService.pricingType !== "quote" && (!Number.isSafeInteger(newService.price) || newService.price <= 0)) {
      setAddError("Enter a valid positive whole-rupee price.");
      return;
    }

    setIsCreating(true);
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: idSlug,
          purpose_tag: activeTab,
          service_name: newService.name.trim(),
          is_free: newService.isFree,
          pricing_type: newService.isFree ? "free" : newService.pricingType,
          price: newService.isFree || newService.pricingType === "quote" ? null : Number(newService.price),
          disclaimer: newService.disclaimer.trim() || null,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        const addedName = newService.name.trim();
        setShowAddModal(false);
        setSaveNote(`Added service "${addedName}".`);
        setNewService({
          name: "",
          price: 500,
          pricingType: "per_booking",
          isFree: false,
          disclaimer: "",
        });
        await fetchServices();
      } else {
        setAddError(data.error || "Failed to add service.");
      }
    } catch {
      setAddError("Network error adding service.");
    } finally {
      setIsCreating(false);
    }
  };

  const confirmDeleteService = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/services?id=${encodeURIComponent(pendingDelete.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSaveNote(`Deleted service "${pendingDelete.name}".`);
        setPendingDelete(null);
        await fetchServices();
      } else {
        setError(data.error || "Failed to delete service.");
        setPendingDelete(null);
      }
    } catch {
      setError("Network error deleting service.");
      setPendingDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <AdminPageHeader
        title="Stay Add-On Services"
        description="Configure complimentary inclusions and optional paid add-ons for each guest stay purpose."
        actions={
          <>
            <button
              type="button"
              onClick={() => void fetchServices()}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl bg-surface hover:bg-raised border border-line text-xs font-medium text-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-gold ${isLoading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAddError(null);
                setShowAddModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 min-h-[38px] rounded-xl bg-gradient-to-r from-gold to-gold-deep hover:brightness-110 text-ink font-bold text-xs transition-[filter] shadow-md shadow-gold/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Service</span>
            </button>
          </>
        }
      />

      {saveNote && (
        <AdminNotice tone="success" message={saveNote} onDismiss={() => setSaveNote(null)} />
      )}
      {error && (
        <AdminNotice tone="error" message={error} onDismiss={() => setError(null)} />
      )}

      {/* Stay Purpose Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-line-soft pb-3" role="tablist" aria-label="Stay purpose categories">
        {STAY_TABS.map((tab) => {
          const TabIcon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setActiveTab(tab.id);
                setEditingId(null);
              }}
              className={`flex items-center gap-2 px-3.5 min-h-[36px] rounded-xl text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer ${
                isActive
                  ? "bg-gradient-to-r from-gold to-gold-deep text-ink font-bold shadow-sm shadow-gold/20"
                  : "bg-surface text-fg-muted hover:text-fg hover:bg-raised border border-line-soft"
              }`}
            >
              <TabIcon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {isLoading && addons.length === 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-raised/75 border border-line"><AdminTableSkeleton rows={4} /></div>
          <div className="rounded-2xl bg-raised/75 border border-line"><AdminTableSkeleton rows={4} /></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Complimentary Free Services */}
          <div className="rounded-2xl bg-raised/75 border border-line p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="font-serif text-lg font-normal text-fg flex items-center gap-2">
                  <Gift className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Complimentary Inclusions</span>
                </h2>
                <p className="text-xs text-fg-muted mt-0.5">
                  Automatically included with every reservation for this stay type.
                </p>
              </div>
              <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-md border border-emerald-500/25 shrink-0">
                Free
              </span>
            </div>

            {currentPkg?.complimentaryServices?.length ? (
              <div className="space-y-2.5">
                {currentPkg.complimentaryServices.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-2 sm:gap-3 p-3 rounded-xl bg-surface border border-line-soft"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-semibold text-fg block">{item.name}</span>
                      {item.disclaimer && (
                        <span className="text-xs text-fg-muted block mt-0.5 leading-relaxed">{item.disclaimer}</span>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-emerald-400 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 whitespace-nowrap shrink-0">
                      Included
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-fg-muted py-6 text-center">
                No fixed complimentary items configured for this category.
              </p>
            )}
          </div>

          {/* Configurable Add-ons */}
          <div className="rounded-2xl bg-raised/75 border border-line p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="font-serif text-lg font-normal text-fg flex items-center gap-2">
                  <Tag className="w-4 h-4 text-gold shrink-0" />
                  <span>Selectable Add-On Services</span>
                </h2>
                <p className="text-xs text-fg-muted mt-0.5">
                  Toggle Free/Paid or update rates—checkout pricing updates immediately.
                </p>
              </div>
              <span className="text-xs font-semibold tabular-nums text-gold bg-gold/10 px-2.5 py-0.5 rounded-md border border-line shrink-0">
                {currentAddons.length} {currentAddons.length === 1 ? "service" : "services"}
              </span>
            </div>

            {currentAddons.length === 0 ? (
              <div className="p-8 text-center text-xs text-fg-muted border border-line-soft rounded-xl bg-surface">
                No add-on services configured for this category yet. Click &ldquo;Add Service&rdquo; above to create one.
              </div>
            ) : (
              <div className="space-y-3">
                {currentAddons.map((addon) => {
                  const isEditing = editingId === addon.id;

                  return (
                    <div
                      key={addon.id}
                      className="p-3.5 rounded-xl bg-surface border border-line-soft space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="text-xs font-semibold text-fg block">
                            {addon.service_name}
                          </span>
                          {addon.disclaimer && (
                            <span className="text-xs text-fg-muted block mt-0.5 leading-relaxed">
                              {addon.disclaimer}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`text-xs font-bold tabular-nums px-2 py-0.5 rounded-md whitespace-nowrap ${
                              addon.is_free
                                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                : "bg-gold/15 text-gold border border-line"
                            }`}
                          >
                            {addon.is_free
                              ? "FREE"
                              : addon.price
                                ? `₹${addon.price.toLocaleString("en-IN")}${addon.pricing_type === "per_night" ? " / night" : ""}`
                                : "Custom Quote"}
                          </span>
                          <button
                            type="button"
                            onClick={() => setPendingDelete({ id: addon.id, name: addon.service_name })}
                            className="text-rose-400/75 hover:text-rose-300 p-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer transition-colors"
                            title="Delete service"
                            aria-label={`Delete ${addon.service_name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {isEditing ? (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-line-soft">
                          {editType !== "quote" && (
                            <input
                              type="number"
                              min={1}
                              value={editPrice}
                              aria-label="Service price in rupees"
                              onChange={(e) => setEditPrice(Number(e.target.value))}
                              className="w-24 bg-ink border border-control rounded-lg px-2 py-1 text-xs text-fg tabular-nums focus-visible:border-gold focus-visible:outline-none"
                              placeholder="Price (₹)"
                            />
                          )}
                          <select
                            value={editType}
                            aria-label="Pricing type"
                            onChange={(e) => setEditType(e.target.value)}
                            className="bg-ink border border-control rounded-lg px-2 py-1 text-xs text-fg focus-visible:border-gold focus-visible:outline-none"
                          >
                            <option value="per_booking">Per Booking</option>
                            <option value="per_night">Per Night</option>
                            <option value="quote">Custom Quote</option>
                          </select>
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => void handleSaveEdit(addon.id)}
                            className="px-3 py-1 rounded-lg bg-gradient-to-r from-gold to-gold-deep hover:brightness-110 text-ink font-bold text-xs disabled:opacity-50 cursor-pointer"
                          >
                            {isUpdating ? "Saving…" : "Save"}
                          </button>
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => setEditingId(null)}
                            className="px-2.5 py-1 rounded-lg bg-raised text-fg-muted hover:text-fg text-xs border border-line-soft cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-line-soft text-xs">
                          <button
                            type="button"
                            onClick={() => void handleToggleFree(addon)}
                            className="text-emerald-400 hover:underline font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded cursor-pointer"
                          >
                            {addon.is_free ? "Convert to Paid" : "Make Complimentary (Free)"}
                          </button>
                          {!addon.is_free && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(addon.id);
                                setEditPrice(addon.price || 500);
                                setEditType(addon.pricing_type === "free" ? "per_booking" : addon.pricing_type);
                              }}
                              className="text-gold hover:underline font-semibold inline-flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3" />
                              <span>Edit Rate</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ADD SERVICE MODAL */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/85 backdrop-blur-sm p-4"
          onClick={() => {
            if (!isCreating) setShowAddModal(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-service-title"
            onClick={(event) => event.stopPropagation()}
            className="bg-raised/95 border border-line rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-line-soft pb-3">
              <h2 id="add-service-title" className="font-serif text-lg font-normal text-fg flex items-center gap-2">
                <Plus className="w-4 h-4 text-gold" />
                <span>Add {STAY_TABS.find((t) => t.id === activeTab)?.label} Service</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close add service form"
                className="text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {addError && (
              <AdminNotice tone="error" message={addError} onDismiss={() => setAddError(null)} />
            )}

            <form onSubmit={handleCreateService} className="space-y-3.5 text-xs">
              <div>
                <label htmlFor="new-service-name" className="text-xs font-medium text-fg-soft block mb-1">
                  Service Title
                </label>
                <input
                  id="new-service-name"
                  type="text"
                  required
                  maxLength={100}
                  placeholder="e.g. In-Room Physiotherapist Visit"
                  value={newService.name}
                  onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                  className="w-full bg-surface/90 border border-control rounded-lg px-3 py-2 text-fg focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none placeholder-fg-faint"
                />
              </div>

              <label className="flex items-center gap-2 text-fg font-medium cursor-pointer">
                <input
                  type="checkbox"
                  id="freeCheck"
                  checked={newService.isFree}
                  onChange={(e) => setNewService({ ...newService, isFree: e.target.checked })}
                  className="rounded border-line accent-gold cursor-pointer"
                />
                <span>Complimentary / Free Inclusion</span>
              </label>

              {!newService.isFree && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="new-service-pricing-type" className="text-xs font-medium text-fg-soft block mb-1">
                      Pricing Type
                    </label>
                    <select
                      id="new-service-pricing-type"
                      value={newService.pricingType}
                      onChange={(e) =>
                        setNewService({
                          ...newService,
                          pricingType: e.target.value as "per_booking" | "per_night" | "quote",
                        })
                      }
                      className="w-full bg-surface/90 border border-control rounded-lg px-3 py-2 text-fg focus-visible:border-gold focus-visible:outline-none"
                    >
                      <option value="per_booking">Per Booking</option>
                      <option value="per_night">Per Night</option>
                      <option value="quote">Custom Quote</option>
                    </select>
                  </div>
                  {newService.pricingType !== "quote" && (
                    <div>
                      <label htmlFor="new-service-price" className="text-xs font-medium text-fg-soft block mb-1">
                        Price (₹)
                      </label>
                      <input
                        id="new-service-price"
                        type="number"
                        required
                        min={1}
                        step={1}
                        value={newService.price}
                        onChange={(e) => setNewService({ ...newService, price: Number(e.target.value) })}
                        className="w-full bg-surface/90 border border-control rounded-lg px-3 py-2 text-fg focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="new-service-disclaimer" className="text-xs font-medium text-fg-soft block mb-1">
                  Note / Disclaimer (optional)
                </label>
                <input
                  id="new-service-disclaimer"
                  type="text"
                  maxLength={240}
                  placeholder="Optional details for guests"
                  value={newService.disclaimer}
                  onChange={(e) => setNewService({ ...newService, disclaimer: e.target.value })}
                  className="w-full bg-surface/90 border border-control rounded-lg px-3 py-2 text-fg focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none placeholder-fg-faint"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-line-soft">
                <button
                  type="button"
                  disabled={isCreating}
                  onClick={() => setShowAddModal(false)}
                  className="px-4 min-h-[38px] rounded-xl bg-surface text-fg-muted hover:text-fg border border-line-soft transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-5 min-h-[38px] rounded-xl bg-gradient-to-r from-gold to-gold-deep hover:brightness-110 text-ink font-bold transition-[filter] shadow-md shadow-gold/15 disabled:opacity-50 cursor-pointer"
                >
                  {isCreating ? "Adding…" : "Add Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AdminConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete add-on service?"
        description={
          pendingDelete
            ? `Remove "${pendingDelete.name}" from selectable add-on services? Guests will no longer see it during booking.`
            : ""
        }
        confirmLabel="Delete Service"
        tone="danger"
        busy={isDeleting}
        onConfirm={() => void confirmDeleteService()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
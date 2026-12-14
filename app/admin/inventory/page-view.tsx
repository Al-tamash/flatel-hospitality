"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  Edit2,
  Trash2,
  X,
  MapPin,
  Users,
  Save,
  RefreshCw,
  ExternalLink,
  ImageIcon,
  ListChecks,
  FileText,
  Compass,
  EyeOff,
} from "lucide-react";
import { formatPrice } from "@/lib/constants";
import { RoomDetail, Amenity } from "@/lib/mock-rooms";
import { cn } from "@/lib/utils";
import { ImageUploader } from "@/components/admin/image-uploader";
import {
  AdminConfirmModal,
  AdminNotice,
  AdminPageHeader,
  AdminTableSkeleton,
  slugifyInput,
} from "@/components/admin/admin-ui";

function splitImageLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

const MASTER_AMENITIES_OPTIONS = [
  "Split Air Conditioning",
  "High-Speed Fiber Wi-Fi",
  "Private Modular Kitchen",
  "Smart Android TV",
  "Double-Door Refrigerator",
  "Laundry Washing Machine",
  "Free Covered Parking",
  "100% Inverter Backup",
  "Passenger Elevator Lift",
  "Water Softening Geyser",
  "Alternate-Day Housekeeping",
  "24/7 Security CCTV",
];

function mapAmenitiesPayload(names: string[]): Amenity[] {
  return names.map((name) => {
    const lower = name.toLowerCase();
    let iconName: Amenity["iconName"] = "Wifi";
    if (lower.includes("ac") || lower.includes("air")) iconName = "Flame";
    else if (lower.includes("tv")) iconName = "Tv";
    else if (lower.includes("kitchen")) iconName = "UtensilsCrossed";
    else if (lower.includes("refrigerator") || lower.includes("fridge")) iconName = "Refrigerator";
    else if (lower.includes("lift") || lower.includes("elevator")) iconName = "ArrowUpDown";
    else if (lower.includes("water") || lower.includes("geyser") || lower.includes("laundry")) iconName = "Droplets";
    else if (lower.includes("power") || lower.includes("inverter")) iconName = "Zap";

    return {
      name,
      description: "Verified apartment inclusion",
      iconName,
    };
  });
}

interface FlatEditState {
  slug: string;
  title: string;
  category: "1BHK" | "2BHK" | "3BHK" | "4BHK" | "5BHK";
  branchSlug: string;
  isAvailable: boolean;
  basePricePerNight: number;
  extraPersonFeePerNight: number;
  baseAdults: number;
  maxAdults: number;
  maxKids: number;
  totalUnits: number;
  shortDescription: string;
  fullDescription: string;
  specs: {
    bedrooms: string;
    bathroom: string;
    kitchen: string;
    areaSqFt: string;
  };
  imageUrls: string;
  amenityNames: string[];
  landmarks: Array<{ name: string; dist: string; time: string }>;
}

const createEmptyNewUnitForm = () => ({
  title: "",
  category: "" as RoomDetail["category"] | "",
  slug: "",
  branchSlug: "",
  basePricePerNight: null as number | null,
  baseAdults: null as number | null,
  maxAdults: null as number | null,
  maxKids: 2 as number | null,
  extraPersonFeePerNight: 500 as number | null,
  totalUnits: 1 as number | null,
  shortDescription: "",
  fullDescription: "",
  guestCapacity: "",
  bedrooms: "",
  bathroom: "",
  kitchen: "",
  areaSqFt: "",
  imageUrls: "",
});

export default function AdminInventoryPage() {
  const [rooms, setRooms] = React.useState<RoomDetail[]>([]);
  const [branches, setBranches] = React.useState<Array<{ slug: string; name: string; status: string }>>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = React.useState<string | null>(null);

  // Edit Modal State
  const [editModalRoom, setEditModalRoom] = React.useState<FlatEditState | null>(null);
  const [editFormError, setEditFormError] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState<
    "pricing" | "content" | "specs" | "photos" | "amenities" | "landmarks"
  >("pricing");

  // Add Modal State
  const [showAddModal, setShowAddModal] = React.useState(false);
  const [addFormError, setAddFormError] = React.useState<string | null>(null);
  const [newSlugTouched, setNewSlugTouched] = React.useState(false);
  const [newUnitAmenities, setNewUnitAmenities] = React.useState<string[]>(MASTER_AMENITIES_OPTIONS.slice(0, 6));
  const [newUnitForm, setNewUnitForm] = React.useState(createEmptyNewUnitForm);

  // Delete Confirm State
  const [pendingDelete, setPendingDelete] = React.useState<{ slug: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const fetchInventory = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/inventory");
      const data = await res.json();
      if (res.ok && data.success) {
        setRooms(data.units || []);
        setBranches(data.branches || []);
      } else {
        setError(data.error || "Failed to load inventory.");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load inventory.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    queueMicrotask(() => {
      void fetchInventory();
    });
  }, [fetchInventory]);

  const openAddModal = () => {
    const activeBranches = branches.filter((b) => b.status === "active");
    const defaultBranch = activeBranches.length === 1 ? activeBranches[0].slug : "";
    setNewUnitForm({ ...createEmptyNewUnitForm(), branchSlug: defaultBranch });
    setNewUnitAmenities(MASTER_AMENITIES_OPTIONS.slice(0, 6));
    setNewSlugTouched(false);
    setAddFormError(null);
    setShowAddModal(true);
  };

  const openFullEditModal = (room: RoomDetail) => {
    const rawImages = room.gallery
      .map((g) => g.url || "")
      .filter((url) => Boolean(url) && !url.startsWith("meta:"));

    setEditFormError(null);
    setEditModalRoom({
      slug: room.slug,
      title: room.title,
      category: room.category,
      branchSlug: room.branchSlug || "moghal-pura",
      isAvailable: room.isAvailable !== false,
      basePricePerNight: room.basePricePerNight,
      extraPersonFeePerNight: room.extraPersonFeePerNight || 500,
      baseAdults: room.baseAdults,
      maxAdults: room.maxAdults,
      maxKids: room.maxChildren ?? 2,
      totalUnits: room.totalUnits || 1,
      shortDescription: room.shortDescription || "",
      fullDescription: room.fullDescription || room.shortDescription || "",
      specs: {
        bedrooms: room.specs?.bedrooms || `${room.category.replace("BHK", "")} Master Bedrooms`,
        bathroom: room.specs?.bathroom || "Modern Bathrooms with Softening Geysers",
        kitchen: room.specs?.kitchen || "Fully Equipped Modular Kitchen",
        areaSqFt: (room.specs as { areaSqFt?: string })?.areaSqFt || `${Number(room.category.replace("BHK", "")) * 450} sq.ft.`,
      },
      imageUrls: rawImages.join("\n"),
      amenityNames: room.amenities?.map((a) => a.name) || MASTER_AMENITIES_OPTIONS.slice(0, 8),
      landmarks: (room.landmarks ?? []).map((lm) => ({ ...lm })),
    });
    setActiveTab("pricing");
  };

  const handleSaveModal = async () => {
    if (!editModalRoom) return;
    setEditFormError(null);

    const cleanImages = splitImageLines(editModalRoom.imageUrls);
    if (!editModalRoom.title.trim()) {
      setEditFormError("Residence title cannot be empty.");
      setActiveTab("pricing");
      return;
    }
    if (!Number.isSafeInteger(editModalRoom.basePricePerNight) || editModalRoom.basePricePerNight <= 0) {
      setEditFormError("Enter a valid positive nightly rate.");
      setActiveTab("pricing");
      return;
    }
    if (editModalRoom.maxAdults < editModalRoom.baseAdults) {
      setEditFormError("Maximum adults cannot be less than base adults.");
      setActiveTab("pricing");
      return;
    }
    if (cleanImages.length === 0) {
      setEditFormError("Keep at least 1 photo in the gallery.");
      setActiveTab("photos");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: editModalRoom.slug,
          title: editModalRoom.title.trim(),
          category: editModalRoom.category,
          branchSlug: editModalRoom.branchSlug,
          isAvailable: editModalRoom.isAvailable,
          basePricePerNight: editModalRoom.basePricePerNight,
          extraPersonFeePerNight: editModalRoom.extraPersonFeePerNight,
          baseAdults: editModalRoom.baseAdults,
          maxAdults: editModalRoom.maxAdults,
          maxKids: editModalRoom.maxKids,
          totalUnits: editModalRoom.totalUnits,
          images: cleanImages,
          shortDescription: editModalRoom.shortDescription.trim(),
          fullDescription: editModalRoom.fullDescription.trim(),
          specs: {
            guests: `Up to ${editModalRoom.maxAdults} Guests`,
            bedrooms: editModalRoom.specs.bedrooms.trim(),
            bathroom: editModalRoom.specs.bathroom.trim(),
            kitchen: editModalRoom.specs.kitchen.trim(),
            areaSqFt: editModalRoom.specs.areaSqFt.trim(),
          },
          amenities: mapAmenitiesPayload(editModalRoom.amenityNames),
          landmarks: editModalRoom.landmarks
            .filter((l) => l.name.trim())
            .map((l) => ({
              name: l.name.trim(),
              dist: l.dist.trim() || "1 km",
              time: l.time.trim() || "5 mins",
            })),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        const savedTitle = editModalRoom.title.trim();
        setEditModalRoom(null);
        setSaveSuccess(`Saved updates to ${savedTitle}.`);
        await fetchInventory();
      } else {
        setEditFormError(data.error || "Failed to save unit updates.");
      }
    } catch {
      setEditFormError("Network error saving unit updates.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddFormError(null);
    const cleanImages = splitImageLines(newUnitForm.imageUrls);
    if (
      !newUnitForm.title.trim() ||
      !newUnitForm.category ||
      !newUnitForm.slug.trim() ||
      !newUnitForm.branchSlug ||
      !newUnitForm.shortDescription.trim() ||
      !newUnitForm.fullDescription.trim() ||
      !newUnitForm.guestCapacity.trim() ||
      !newUnitForm.bedrooms.trim() ||
      !newUnitForm.bathroom.trim() ||
      !newUnitForm.kitchen.trim() ||
      cleanImages.length === 0 ||
      newUnitForm.basePricePerNight === null ||
      newUnitForm.basePricePerNight <= 0 ||
      newUnitForm.baseAdults === null ||
      newUnitForm.baseAdults < 1 ||
      newUnitForm.maxAdults === null ||
      newUnitForm.maxAdults < newUnitForm.baseAdults ||
      newUnitForm.maxKids === null ||
      newUnitForm.maxKids < 0 ||
      newUnitForm.extraPersonFeePerNight === null ||
      newUnitForm.extraPersonFeePerNight < 0 ||
      newUnitForm.totalUnits === null ||
      newUnitForm.totalUnits < 1
    ) {
      setAddFormError("Complete all required details, pricing, capacity, branch, and add at least one photo.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newUnitForm,
          images: cleanImages,
          specs: {
            guests: newUnitForm.guestCapacity.trim(),
            bedrooms: newUnitForm.bedrooms.trim(),
            bathroom: newUnitForm.bathroom.trim(),
            kitchen: newUnitForm.kitchen.trim(),
            areaSqFt: newUnitForm.areaSqFt.trim(),
          },
          amenities: mapAmenitiesPayload(newUnitAmenities),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        const createdTitle = newUnitForm.title.trim();
        setShowAddModal(false);
        setSaveSuccess(`Created ${createdTitle} in inventory.`);
        await fetchInventory();
      } else {
        setAddFormError(data.error || "Failed to create new residence.");
      }
    } catch {
      setAddFormError("Network error while creating residence.");
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDeleteUnit = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/inventory?slug=${encodeURIComponent(pendingDelete.slug)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSaveSuccess(`Deleted ${pendingDelete.title} from inventory.`);
        setPendingDelete(null);
        await fetchInventory();
      } else {
        setError(data.error || "Failed to delete residence.");
        setPendingDelete(null);
      }
    } catch {
      setError("Network error deleting residence.");
      setPendingDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleAmenity = (amenityName: string) => {
    if (!editModalRoom) return;
    setEditModalRoom({
      ...editModalRoom,
      amenityNames: editModalRoom.amenityNames.includes(amenityName)
        ? editModalRoom.amenityNames.filter((a) => a !== amenityName)
        : [...editModalRoom.amenityNames, amenityName],
    });
  };

  const inputClass =
    "w-full bg-ink border border-control rounded-xl px-3 py-2 text-xs text-fg placeholder-fg-faint focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none transition-colors";

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <AdminPageHeader
        title="Flats & Pricing"
        description="Manage nightly rates, photos, descriptions, capacity, amenities, and visibility for each flat."
        actions={
          <>
            <button
              type="button"
              onClick={() => void fetchInventory()}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl bg-surface hover:bg-raised border border-line text-xs font-medium text-fg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-gold ${isLoading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-4 min-h-[38px] rounded-xl bg-gradient-to-r from-gold to-gold-deep hover:brightness-110 text-ink font-bold text-xs transition-[filter] shadow-md shadow-gold/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Residence</span>
            </button>
          </>
        }
      />

      {saveSuccess && (
        <AdminNotice tone="success" message={saveSuccess} onDismiss={() => setSaveSuccess(null)} />
      )}
      {error && (
        <AdminNotice tone="error" message={error} onDismiss={() => setError(null)} />
      )}

      {/* Flats Grid */}
      {isLoading && rooms.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-raised/75 border border-line"><AdminTableSkeleton rows={3} /></div>
          <div className="rounded-2xl bg-raised/75 border border-line"><AdminTableSkeleton rows={3} /></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {rooms.map((room, idx) => {
            const photoUrl = room.gallery[0]?.url || `/images/flats/flat-${room.slug}-luxury.jpg`;
            const photoCount = room.gallery.length;
            const branchName = branches.find((branch) => branch.slug === room.branchSlug)?.name || room.branchSlug;
            const isHidden = room.isAvailable === false;

            return (
              <article
                key={room.id}
                className={cn(
                  "rounded-2xl bg-raised/75 border overflow-hidden shadow-xl flex flex-col justify-between",
                  isHidden ? "border-line-soft opacity-80" : "border-line"
                )}
              >
                <div>
                  {/* Photo Header */}
                  <div className="relative aspect-[16/9] w-full bg-surface">
                    <Image
                      src={photoUrl}
                      alt={room.title}
                      fill
                      priority={idx < 2}
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-fg px-2.5 py-1 rounded-xl bg-surface/90 backdrop-blur-md border border-line">
                        <MapPin className="w-3 h-3 text-gold" />
                        <span>{branchName}</span>
                      </span>
                      {isHidden && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-200 px-2.5 py-1 rounded-xl bg-canvas/90 border border-amber-400/40">
                          <EyeOff className="w-3 h-3" />
                          <span>Hidden</span>
                        </span>
                      )}
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className="text-xs font-bold text-ink px-2.5 py-1 rounded-xl bg-gradient-to-r from-gold to-gold-deep shadow-sm shadow-gold/20">
                        {room.type}
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-serif text-xl font-normal text-fg truncate">
                          {room.title}
                        </h2>
                        <p className="text-xs text-fg-muted mt-1 line-clamp-2 leading-relaxed">
                          {room.shortDescription}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-lg font-semibold tabular-nums text-gold block">
                          {formatPrice(room.basePricePerNight)}
                        </span>
                        <span className="text-xs text-fg-muted">/ night</span>
                      </div>
                    </div>

                    {/* Clean tabular summary row (no nested card boxes) */}
                    <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-line-soft text-xs">
                      <div>
                        <dt className="text-fg-muted">Base guests</dt>
                        <dd className="text-fg font-semibold tabular-nums mt-0.5">{room.baseAdults} adults</dd>
                      </div>
                      <div>
                        <dt className="text-fg-muted">Max adults</dt>
                        <dd className="text-fg font-semibold tabular-nums mt-0.5">{room.maxAdults} adults</dd>
                      </div>
                      <div>
                        <dt className="text-fg-muted">Extra guest</dt>
                        <dd className="text-fg font-semibold tabular-nums mt-0.5">{formatPrice(room.extraPersonFeePerNight)}</dd>
                      </div>
                      <div>
                        <dt className="text-fg-muted">Gallery</dt>
                        <dd className="text-fg font-semibold tabular-nums mt-0.5">
                          {photoCount} {photoCount === 1 ? "photo" : "photos"}
                        </dd>
                      </div>
                    </dl>

                    {/* Amenities summary */}
                    <p className="text-xs text-fg-muted leading-relaxed">
                      <span className="text-fg-soft font-medium">Included: </span>
                      {room.amenities.slice(0, 4).map((a) => a.name).join(", ")}
                      {room.amenities.length > 4 ? ` +${room.amenities.length - 4} more` : ""}
                    </p>

                    {/* Actions Row */}
                    <div className="pt-3 border-t border-line-soft flex items-center justify-between gap-3">
                      <Link
                        href={`/properties/${room.slug}`}
                        target="_blank"
                        className="text-xs text-fg-muted hover:text-fg inline-flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-md px-1 py-0.5"
                      >
                        <span>View Live Page</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openFullEditModal(room)}
                          className="inline-flex items-center gap-1.5 px-3.5 min-h-[34px] rounded-xl bg-gradient-to-r from-gold to-gold-deep text-ink font-bold text-xs hover:brightness-110 transition-[filter] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer shadow-sm"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit Flat Content</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPendingDelete({ slug: room.slug, title: room.title })}
                          className="text-rose-400 hover:text-rose-300 p-2 rounded-xl border border-rose-500/20 hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer transition-colors"
                          title="Delete residence"
                          aria-label={`Delete ${room.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* COMPREHENSIVE FULL EDIT MODAL */}
      {editModalRoom && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/85 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
          onClick={() => {
            if (!isSaving) setEditModalRoom(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-flat-modal-title"
            onClick={(event) => event.stopPropagation()}
            className="bg-surface border border-line rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-line-soft flex items-center justify-between shrink-0 bg-surface">
              <div>
                <h2 id="edit-flat-modal-title" className="font-serif text-lg sm:text-xl font-normal text-fg">
                  Edit {editModalRoom.title} ({editModalRoom.category})
                </h2>
                <p className="text-xs text-fg-muted mt-0.5">
                  Updates apply immediately to the public website and booking checkout.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditModalRoom(null)}
                aria-label="Close edit dialog"
                className="h-8 w-8 rounded-full bg-raised hover:bg-raised-hover text-fg flex items-center justify-center border border-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Tabs Navigation */}
            <div className="flex flex-wrap border-b border-line-soft px-4 sm:px-6 bg-surface/80 text-xs shrink-0 gap-1">
              {[
                { id: "pricing", label: "Pricing & Capacity", icon: Users },
                { id: "content", label: "Descriptions", icon: FileText },
                { id: "specs", label: "Specs", icon: Compass },
                { id: "photos", label: "Photos", icon: ImageIcon },
                { id: "amenities", label: "Amenities", icon: ListChecks },
                { id: "landmarks", label: "Nearby Places", icon: MapPin },
              ].map((t) => {
                const Icon = t.icon;
                const isActive = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id as typeof activeTab)}
                    className={cn(
                      "py-2.5 px-3 font-semibold flex items-center gap-1.5 border-b-2 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer",
                      isActive
                        ? "border-gold text-gold"
                        : "border-transparent text-fg-muted hover:text-fg"
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4 text-xs text-fg">
              {editFormError && (
                <AdminNotice tone="error" message={editFormError} onDismiss={() => setEditFormError(null)} />
              )}

              {activeTab === "pricing" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                    <div className="sm:col-span-2">
                      <label htmlFor="edit-flat-title" className="text-xs font-medium text-fg-soft block mb-1.5">
                        Residence Title
                      </label>
                      <input
                        id="edit-flat-title"
                        type="text"
                        value={editModalRoom.title}
                        onChange={(e) => setEditModalRoom({ ...editModalRoom, title: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <label className="flex items-center justify-between gap-2 px-3 min-h-[38px] rounded-xl bg-ink border border-control cursor-pointer">
                      <span className="text-xs font-medium text-fg">Listed on Website</span>
                      <input
                        type="checkbox"
                        checked={editModalRoom.isAvailable}
                        onChange={(e) => setEditModalRoom({ ...editModalRoom, isAvailable: e.target.checked })}
                        className="w-4 h-4 accent-gold cursor-pointer"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="edit-flat-price" className="text-xs font-medium text-fg-soft block mb-1.5">
                        Base Nightly Rate (₹)
                      </label>
                      <input
                        id="edit-flat-price"
                        type="number"
                        min={1}
                        value={editModalRoom.basePricePerNight}
                        onChange={(e) =>
                          setEditModalRoom({
                            ...editModalRoom,
                            basePricePerNight: Number(e.target.value),
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-flat-extra-fee" className="text-xs font-medium text-fg-soft block mb-1.5">
                        Extra Person Fee / Night (₹)
                      </label>
                      <input
                        id="edit-flat-extra-fee"
                        type="number"
                        min={0}
                        value={editModalRoom.extraPersonFeePerNight}
                        onChange={(e) =>
                          setEditModalRoom({
                            ...editModalRoom,
                            extraPersonFeePerNight: Number(e.target.value),
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <label htmlFor="edit-flat-base-adults" className="text-xs font-medium text-fg-soft block mb-1.5">
                        Base Adults
                      </label>
                      <input
                        id="edit-flat-base-adults"
                        type="number"
                        min={1}
                        value={editModalRoom.baseAdults}
                        onChange={(e) =>
                          setEditModalRoom({ ...editModalRoom, baseAdults: Number(e.target.value) })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-flat-max-adults" className="text-xs font-medium text-fg-soft block mb-1.5">
                        Max Adults
                      </label>
                      <input
                        id="edit-flat-max-adults"
                        type="number"
                        min={1}
                        value={editModalRoom.maxAdults}
                        onChange={(e) =>
                          setEditModalRoom({ ...editModalRoom, maxAdults: Number(e.target.value) })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-flat-max-kids" className="text-xs font-medium text-fg-soft block mb-1.5">
                        Max Children
                      </label>
                      <input
                        id="edit-flat-max-kids"
                        type="number"
                        min={0}
                        value={editModalRoom.maxKids}
                        onChange={(e) =>
                          setEditModalRoom({ ...editModalRoom, maxKids: Number(e.target.value) })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-flat-units" className="text-xs font-medium text-fg-soft block mb-1.5">
                        Physical Units
                      </label>
                      <input
                        id="edit-flat-units"
                        type="number"
                        min={1}
                        value={editModalRoom.totalUnits}
                        onChange={(e) =>
                          setEditModalRoom({ ...editModalRoom, totalUnits: Number(e.target.value) })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="edit-flat-branch" className="text-xs font-medium text-fg-soft block mb-1.5">
                      Assigned Branch
                    </label>
                    <select
                      id="edit-flat-branch"
                      value={editModalRoom.branchSlug}
                      onChange={(e) =>
                        setEditModalRoom({ ...editModalRoom, branchSlug: e.target.value })
                      }
                      className={inputClass}
                    >
                      {branches
                        .filter((branch) => branch.status === "active" || branch.slug === editModalRoom.branchSlug)
                        .map((branch) => (
                          <option key={branch.slug} value={branch.slug}>
                            {branch.name}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              )}

              {activeTab === "content" && (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="edit-flat-short-desc" className="text-xs font-medium text-fg-soft block mb-1.5">
                      Short Overview (shown on listing cards)
                    </label>
                    <textarea
                      id="edit-flat-short-desc"
                      rows={3}
                      maxLength={400}
                      value={editModalRoom.shortDescription}
                      onChange={(e) =>
                        setEditModalRoom({ ...editModalRoom, shortDescription: e.target.value })
                      }
                      className={`${inputClass} leading-relaxed`}
                    />
                  </div>

                  <div>
                    <label htmlFor="edit-flat-full-desc" className="text-xs font-medium text-fg-soft block mb-1.5">
                      Full Description
                    </label>
                    <textarea
                      id="edit-flat-full-desc"
                      rows={5}
                      maxLength={3000}
                      value={editModalRoom.fullDescription}
                      onChange={(e) =>
                        setEditModalRoom({ ...editModalRoom, fullDescription: e.target.value })
                      }
                      className={`${inputClass} leading-relaxed`}
                    />
                  </div>
                </div>
              )}

              {activeTab === "specs" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="edit-spec-bedrooms" className="text-xs font-medium text-fg-soft block mb-1.5">
                      Bedrooms Summary
                    </label>
                    <input
                      id="edit-spec-bedrooms"
                      type="text"
                      value={editModalRoom.specs.bedrooms}
                      onChange={(e) =>
                        setEditModalRoom({
                          ...editModalRoom,
                          specs: { ...editModalRoom.specs, bedrooms: e.target.value },
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-spec-bathrooms" className="text-xs font-medium text-fg-soft block mb-1.5">
                      Bathrooms Summary
                    </label>
                    <input
                      id="edit-spec-bathrooms"
                      type="text"
                      value={editModalRoom.specs.bathroom}
                      onChange={(e) =>
                        setEditModalRoom({
                          ...editModalRoom,
                          specs: { ...editModalRoom.specs, bathroom: e.target.value },
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-spec-kitchen" className="text-xs font-medium text-fg-soft block mb-1.5">
                      Kitchen Summary
                    </label>
                    <input
                      id="edit-spec-kitchen"
                      type="text"
                      value={editModalRoom.specs.kitchen}
                      onChange={(e) =>
                        setEditModalRoom({
                          ...editModalRoom,
                          specs: { ...editModalRoom.specs, kitchen: e.target.value },
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-spec-area" className="text-xs font-medium text-fg-soft block mb-1.5">
                      Area (Sq.Ft.)
                    </label>
                    <input
                      id="edit-spec-area"
                      type="text"
                      value={editModalRoom.specs.areaSqFt}
                      onChange={(e) =>
                        setEditModalRoom({
                          ...editModalRoom,
                          specs: { ...editModalRoom.specs, areaSqFt: e.target.value },
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {activeTab === "photos" && (
                <div className="space-y-2">
                  <span className="text-xs font-medium text-fg-soft block">
                    Gallery Photos (the first photo is the cover image)
                  </span>
                  <ImageUploader
                    folder={editModalRoom.slug}
                    urls={splitImageLines(editModalRoom.imageUrls)}
                    onChange={(urls) => setEditModalRoom({ ...editModalRoom, imageUrls: urls.join("\n") })}
                    disabled={isSaving}
                  />
                </div>
              )}

              {activeTab === "amenities" && (
                <div className="space-y-4">
                  <p className="text-xs text-fg-muted">
                    Choose the inclusions available in this residence.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {MASTER_AMENITIES_OPTIONS.map((amenity) => {
                      const isSelected = editModalRoom.amenityNames.includes(amenity);
                      return (
                        <button
                          key={amenity}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => toggleAmenity(amenity)}
                          className={cn(
                            "p-3 rounded-xl border flex items-center justify-between text-left cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                            isSelected
                              ? "bg-gold/12 border-gold text-fg"
                              : "bg-ink border-line-soft text-fg-muted hover:border-gold/50"
                          )}
                        >
                          <span className="font-medium text-xs">{amenity}</span>
                          <span
                            aria-hidden="true"
                            className={cn(
                              "w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold shrink-0",
                              isSelected
                                ? "bg-gradient-to-r from-gold to-gold-deep text-ink"
                                : "border border-line text-transparent"
                            )}
                          >
                            ✓
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === "landmarks" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-fg-muted">
                      Add nearby hospitals, landmarks, or transit hubs shown on the residence page.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setEditModalRoom({
                          ...editModalRoom,
                          landmarks: [...editModalRoom.landmarks, { name: "", dist: "1 km", time: "5 mins" }],
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 min-h-[32px] rounded-lg border border-line bg-ink text-xs font-semibold text-gold hover:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Nearby Place</span>
                    </button>
                  </div>

                  {editModalRoom.landmarks.length === 0 ? (
                    <div className="p-6 rounded-xl bg-ink border border-line-soft text-center text-xs text-fg-muted">
                      No nearby landmarks added yet. Click &ldquo;Add Nearby Place&rdquo; above to add one.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {editModalRoom.landmarks.map((lm, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-ink border border-line-soft grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                        >
                          <div className="sm:col-span-6">
                            <label className="text-xs text-fg-muted block mb-1">
                              Place Name
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Charminar"
                              value={lm.name}
                              onChange={(e) => {
                                const updated = [...editModalRoom.landmarks];
                                updated[idx] = { ...updated[idx], name: e.target.value };
                                setEditModalRoom({ ...editModalRoom, landmarks: updated });
                              }}
                              className="w-full bg-surface border border-control rounded-lg px-2.5 py-1.5 text-fg text-xs focus-visible:border-gold focus-visible:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-xs text-fg-muted block mb-1">
                              Distance
                            </label>
                            <input
                              type="text"
                              placeholder="1.5 km"
                              value={lm.dist}
                              onChange={(e) => {
                                const updated = [...editModalRoom.landmarks];
                                updated[idx] = { ...updated[idx], dist: e.target.value };
                                setEditModalRoom({ ...editModalRoom, landmarks: updated });
                              }}
                              className="w-full bg-surface border border-control rounded-lg px-2.5 py-1.5 text-fg text-xs focus-visible:border-gold focus-visible:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="text-xs text-fg-muted block mb-1">
                              Travel Time
                            </label>
                            <input
                              type="text"
                              placeholder="5 mins"
                              value={lm.time}
                              onChange={(e) => {
                                const updated = [...editModalRoom.landmarks];
                                updated[idx] = { ...updated[idx], time: e.target.value };
                                setEditModalRoom({ ...editModalRoom, landmarks: updated });
                              }}
                              className="w-full bg-surface border border-control rounded-lg px-2.5 py-1.5 text-fg text-xs focus-visible:border-gold focus-visible:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-1 flex justify-end">
                            <button
                              type="button"
                              aria-label={`Remove landmark ${idx + 1}`}
                              onClick={() => {
                                const updated = editModalRoom.landmarks.filter((_, i) => i !== idx);
                                setEditModalRoom({ ...editModalRoom, landmarks: updated });
                              }}
                              className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 border-t border-line-soft shrink-0 bg-surface flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setEditModalRoom(null)}
                className="px-4 min-h-[38px] rounded-xl bg-raised text-fg-muted hover:text-fg border border-line-soft text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSaveModal()}
                className="px-5 min-h-[38px] rounded-xl bg-gradient-to-r from-gold to-gold-deep hover:brightness-110 text-ink font-bold text-xs inline-flex items-center gap-1.5 transition-[filter] shadow-md shadow-gold/20 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? "Saving…" : "Save Changes"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD RESIDENCE MODAL */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/85 backdrop-blur-md p-4 overflow-y-auto"
          onClick={() => {
            if (!isSaving) setShowAddModal(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-residence-title"
            onClick={(event) => event.stopPropagation()}
            className="bg-surface border border-line rounded-3xl p-6 max-h-[90vh] overflow-y-auto max-w-lg w-full shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-line-soft pb-3">
              <h2 id="add-residence-title" className="font-serif text-xl font-normal text-fg flex items-center gap-2">
                <Plus className="w-5 h-5 text-gold" />
                <span>Add Residence</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close add residence form"
                className="text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-full p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {addFormError && (
              <AdminNotice tone="error" message={addFormError} onDismiss={() => setAddFormError(null)} />
            )}

            <form onSubmit={handleCreateUnit} className="space-y-3.5 text-xs">
              <div>
                <label htmlFor="new-residence-title" className="text-xs font-medium text-fg-soft block mb-1">
                  Residence Title
                </label>
                <input
                  id="new-residence-title"
                  type="text"
                  required
                  maxLength={100}
                  placeholder="e.g. 5 BHK Royal Terrace Suite"
                  value={newUnitForm.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setNewUnitForm((prev) => ({
                      ...prev,
                      title,
                      slug: newSlugTouched ? prev.slug : slugifyInput(title, 50),
                    }));
                  }}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-residence-category" className="text-xs font-medium text-fg-soft block mb-1">
                    Category
                  </label>
                  <select
                    id="new-residence-category"
                    required
                    value={newUnitForm.category}
                    onChange={(e) =>
                      setNewUnitForm({
                        ...newUnitForm,
                        category: e.target.value as RoomDetail["category"] | "",
                      })
                    }
                    className={inputClass}
                  >
                    <option value="" disabled>Select category</option>
                    <option value="5BHK">5 BHK</option>
                    <option value="4BHK">4 BHK</option>
                    <option value="3BHK">3 BHK</option>
                    <option value="2BHK">2 BHK</option>
                    <option value="1BHK">1 BHK</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="new-residence-slug" className="text-xs font-medium text-fg-soft block mb-1">
                    URL Slug (auto-generated)
                  </label>
                  <input
                    id="new-residence-slug"
                    type="text"
                    required
                    pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                    maxLength={50}
                    placeholder="e.g. 5bhk-moghal-pura"
                    value={newUnitForm.slug}
                    onChange={(e) => {
                      setNewSlugTouched(true);
                      setNewUnitForm({ ...newUnitForm, slug: slugifyInput(e.target.value, 50) });
                    }}
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-residence-price" className="text-xs font-medium text-fg-soft block mb-1">
                    Base Price / Night (₹)
                  </label>
                  <input
                    id="new-residence-price"
                    type="number"
                    required
                    min={1}
                    step={1}
                    value={newUnitForm.basePricePerNight ?? ""}
                    onChange={(e) =>
                      setNewUnitForm({ ...newUnitForm, basePricePerNight: e.target.value === "" ? null : Number(e.target.value) })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="new-residence-extra-fee" className="text-xs font-medium text-fg-soft block mb-1">
                    Extra Person Fee (₹)
                  </label>
                  <input
                    id="new-residence-extra-fee"
                    type="number"
                    required
                    min={0}
                    step={1}
                    value={newUnitForm.extraPersonFeePerNight ?? ""}
                    onChange={(e) =>
                      setNewUnitForm({
                        ...newUnitForm,
                        extraPersonFeePerNight: e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="new-residence-base-adults" className="text-xs font-medium text-fg-soft block mb-1">
                    Base Adults
                  </label>
                  <input
                    id="new-residence-base-adults"
                    type="number"
                    required
                    min={1}
                    step={1}
                    value={newUnitForm.baseAdults ?? ""}
                    onChange={(e) =>
                      setNewUnitForm({ ...newUnitForm, baseAdults: e.target.value === "" ? null : Number(e.target.value) })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="new-residence-max-adults" className="text-xs font-medium text-fg-soft block mb-1">
                    Max Adults
                  </label>
                  <input
                    id="new-residence-max-adults"
                    type="number"
                    required
                    min={1}
                    step={1}
                    value={newUnitForm.maxAdults ?? ""}
                    onChange={(e) =>
                      setNewUnitForm({ ...newUnitForm, maxAdults: e.target.value === "" ? null : Number(e.target.value) })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="new-residence-max-kids" className="text-xs font-medium text-fg-soft block mb-1">
                    Max Children
                  </label>
                  <input
                    id="new-residence-max-kids"
                    type="number"
                    required
                    min={0}
                    step={1}
                    value={newUnitForm.maxKids ?? ""}
                    onChange={(e) => setNewUnitForm({ ...newUnitForm, maxKids: e.target.value === "" ? null : Number(e.target.value) })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="new-residence-units" className="text-xs font-medium text-fg-soft block mb-1">
                    Physical Units
                  </label>
                  <input
                    id="new-residence-units"
                    type="number"
                    required
                    min={1}
                    step={1}
                    value={newUnitForm.totalUnits ?? ""}
                    onChange={(e) =>
                      setNewUnitForm({ ...newUnitForm, totalUnits: e.target.value === "" ? null : Number(e.target.value) })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="new-residence-branch" className="text-xs font-medium text-fg-soft block mb-1">
                  Branch
                </label>
                <select
                  id="new-residence-branch"
                  required
                  value={newUnitForm.branchSlug}
                  onChange={(e) => setNewUnitForm({ ...newUnitForm, branchSlug: e.target.value })}
                  className={inputClass}
                >
                  <option value="" disabled>Select a branch</option>
                  {branches
                    .filter((branch) => branch.status === "active")
                    .map((branch) => (
                      <option key={branch.slug} value={branch.slug}>
                        {branch.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <span className="text-xs font-medium text-fg-soft block mb-1">
                  Photos (first photo is the cover)
                </span>
                <ImageUploader
                  folder={newUnitForm.slug.trim() || "new-residence"}
                  urls={splitImageLines(newUnitForm.imageUrls)}
                  onChange={(urls) => setNewUnitForm({ ...newUnitForm, imageUrls: urls.join("\n") })}
                  disabled={isSaving}
                />
              </div>

              <div className="space-y-3 border-t border-line-soft pt-3">
                <div>
                  <label htmlFor="new-residence-short-description" className="text-xs font-medium text-fg-soft block mb-1">Short Description</label>
                  <textarea id="new-residence-short-description" required maxLength={240} rows={2} value={newUnitForm.shortDescription} onChange={(e) => setNewUnitForm({ ...newUnitForm, shortDescription: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="new-residence-full-description" className="text-xs font-medium text-fg-soft block mb-1">Full Description</label>
                  <textarea id="new-residence-full-description" required maxLength={2000} rows={3} value={newUnitForm.fullDescription} onChange={(e) => setNewUnitForm({ ...newUnitForm, fullDescription: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="new-residence-capacity" className="text-xs font-medium text-fg-soft block mb-1">Guest Capacity Label</label>
                  <input id="new-residence-capacity" type="text" required maxLength={80} placeholder="e.g. Up to 12 Adults" value={newUnitForm.guestCapacity} onChange={(e) => setNewUnitForm({ ...newUnitForm, guestCapacity: e.target.value })} className={inputClass} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="new-residence-bedrooms" className="text-xs font-medium text-fg-soft block mb-1">Bedrooms</label>
                    <input id="new-residence-bedrooms" required maxLength={120} placeholder="e.g. 5 Master Bedrooms" value={newUnitForm.bedrooms} onChange={(e) => setNewUnitForm({ ...newUnitForm, bedrooms: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="new-residence-bathrooms" className="text-xs font-medium text-fg-soft block mb-1">Bathrooms</label>
                    <input id="new-residence-bathrooms" required maxLength={120} placeholder="e.g. 5 Modern Bathrooms" value={newUnitForm.bathroom} onChange={(e) => setNewUnitForm({ ...newUnitForm, bathroom: e.target.value })} className={inputClass} />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="new-residence-kitchen" className="text-xs font-medium text-fg-soft block mb-1">Kitchen</label>
                    <input id="new-residence-kitchen" required maxLength={120} placeholder="e.g. Modular Kitchen" value={newUnitForm.kitchen} onChange={(e) => setNewUnitForm({ ...newUnitForm, kitchen: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="new-residence-area" className="text-xs font-medium text-fg-soft block mb-1">Area (optional)</label>
                    <input id="new-residence-area" type="text" maxLength={40} placeholder="e.g. 2200 sq.ft." value={newUnitForm.areaSqFt} onChange={(e) => setNewUnitForm({ ...newUnitForm, areaSqFt: e.target.value })} className={inputClass} />
                  </div>
                </div>
                <fieldset>
                  <legend className="text-xs font-medium text-fg-soft mb-2">Included Amenities</legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {MASTER_AMENITIES_OPTIONS.map((amenity) => (
                      <label key={amenity} className="flex items-center gap-2 text-xs text-fg cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newUnitAmenities.includes(amenity)}
                          onChange={(e) =>
                            setNewUnitAmenities((current) =>
                              e.target.checked ? [...current, amenity] : current.filter((item) => item !== amenity)
                            )
                          }
                          className="accent-gold cursor-pointer"
                        />
                        {amenity}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-line-soft">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setShowAddModal(false)}
                  className="px-4 min-h-[38px] rounded-xl bg-raised text-fg-muted hover:text-fg border border-line-soft transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 min-h-[38px] rounded-xl bg-gradient-to-r from-gold to-gold-deep hover:brightness-110 text-ink font-bold transition-[filter] shadow-md shadow-gold/15 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                >
                  {isSaving ? "Creating…" : "Create Residence"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AdminConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete residence?"
        description={
          pendingDelete
            ? `Delete "${pendingDelete.title}" (${pendingDelete.slug}) from inventory? If active or upcoming bookings exist, deletion will be blocked—you can hide the flat instead inside Edit Flat Content.`
            : ""
        }
        confirmLabel="Delete Residence"
        tone="danger"
        busy={isDeleting}
        onConfirm={() => void confirmDeleteUnit()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
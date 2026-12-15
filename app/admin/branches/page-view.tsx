"use client";

import * as React from "react";
import {
  Compass,
  Edit2,
  ExternalLink,
  Hospital,
  Landmark,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  TrainFront,
  Trash2,
} from "lucide-react";
import {
  AdminNotice,
  AdminPageHeader,
  AdminTableSkeleton,
  slugifyInput,
} from "@/components/admin/admin-ui";
import type { BranchNearbyPlace, NearbyPlaceCategory } from "@/lib/constants";
import { MAP_PLACES } from "@/lib/map/places";
import { distanceKm } from "@/lib/map/geo";
import type { PlaceSearchResult } from "@/app/api/places/search/route";
import { cn } from "@/lib/utils";

type Branch = {
  slug: string;
  name: string;
  address: string;
  google_maps_url: string | null;
  status: string;
  latitude: number | null;
  longitude: number | null;
  nearby_places: BranchNearbyPlace[];
};

type BranchFormState = {
  slug: string;
  name: string;
  address: string;
  googleMapsUrl: string;
  status: string;
  latitude: string;
  longitude: string;
  nearbyPlaces: BranchNearbyPlace[];
};

const emptyForm = (): BranchFormState => ({
  slug: "",
  name: "",
  address: "",
  googleMapsUrl: "",
  status: "active",
  latitude: "",
  longitude: "",
  nearbyPlaces: [],
});

const CATEGORY_META: Record<
  NearbyPlaceCategory,
  { label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }
> = {
  hospital: { label: "Hospitals", shortLabel: "Hospital", icon: Hospital },
  heritage: { label: "Places to visit", shortLabel: "Place to visit", icon: Landmark },
  transit: { label: "Transportation", shortLabel: "Transit", icon: TrainFront },
};

function extractCoordsFromMapsUrl(url: string): [number, number] | null {
  const atMatch = url.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (atMatch) {
    const lat = Number(atMatch[1]);
    const lng = Number(atMatch[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) return [lat, lng];
  }
  const qMatch = url.match(/[?&](?:q|ll)=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (qMatch) {
    const lat = Number(qMatch[1]);
    const lng = Number(qMatch[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) return [lat, lng];
  }
  return null;
}

export default function AdminBranchesPage() {
  const [branches, setBranches] = React.useState<Branch[]>([]);
  const [form, setForm] = React.useState<BranchFormState>(emptyForm);
  const [slugTouched, setSlugTouched] = React.useState(false);
  const [editing, setEditing] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  // Nearby places editor state
  const [placeFilter, setPlaceFilter] = React.useState<NearbyPlaceCategory | "all">("all");
  const [placeSearchQuery, setPlaceSearchQuery] = React.useState("");
  const [placeSearchResults, setPlaceSearchResults] = React.useState<PlaceSearchResult[]>([]);
  const [placeSearching, setPlaceSearching] = React.useState(false);
  const [addCategory, setAddCategory] = React.useState<NearbyPlaceCategory>("hospital");
  const [manualName, setManualName] = React.useState("");
  const [manualNameAr, setManualNameAr] = React.useState("");
  const [manualDist, setManualDist] = React.useState("");
  const [manualLat, setManualLat] = React.useState("");
  const [manualLng, setManualLng] = React.useState("");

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

  // Live place autocomplete for adding nearby places
  React.useEffect(() => {
    const trimmed = placeSearchQuery.trim();
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setPlaceSearching(true);
      try {
        const lat = Number(form.latitude);
        const lng = Number(form.longitude);
        const coordParams =
          form.latitude.trim() && form.longitude.trim() && Number.isFinite(lat) && Number.isFinite(lng)
            ? `&lat=${lat}&lng=${lng}`
            : "";
        const res = await fetch(
          `/api/places/search?q=${encodeURIComponent(trimmed)}&branch=${encodeURIComponent(form.slug || "moghal-pura")}${coordParams}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = (await res.json()) as { success?: boolean; results?: PlaceSearchResult[] };
          if (data.success && Array.isArray(data.results)) {
            setPlaceSearchResults(data.results);
          }
        }
      } catch {
        // Ignore aborted lookups
      } finally {
        setPlaceSearching(false);
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [placeSearchQuery, form.latitude, form.longitude, form.slug]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch("/api/admin/branches", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: form.slug,
          name: form.name,
          address: form.address,
          googleMapsUrl: form.googleMapsUrl,
          status: form.status,
          latitude: form.latitude.trim() === "" ? null : Number(form.latitude),
          longitude: form.longitude.trim() === "" ? null : Number(form.longitude),
          nearbyPlaces: form.nearbyPlaces,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save branch.");
      setForm(emptyForm());
      setSlugTouched(false);
      setEditing(false);
      setPlaceSearchQuery("");
      setPlaceSearchResults([]);
      await load();
      setSuccess(editing ? "Branch details & nearby places updated." : "New branch added.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save branch.");
    } finally {
      setBusy(false);
    }
  }

  const resetForm = () => {
    setEditing(false);
    setSlugTouched(false);
    setForm(emptyForm());
    setPlaceSearchQuery("");
    setPlaceSearchResults([]);
    setError(null);
  };

  const handleLoadDefaults = () => {
    const lat = Number(form.latitude);
    const lng = Number(form.longitude);
    const hasCoords =
      form.latitude.trim() !== "" &&
      form.longitude.trim() !== "" &&
      Number.isFinite(lat) &&
      Number.isFinite(lng);
    const origin: [number, number] = hasCoords ? [lat, lng] : [17.357, 78.4815];

    const categories: NearbyPlaceCategory[] = ["hospital", "heritage", "transit"];
    const seeded: BranchNearbyPlace[] = [];

    for (const cat of categories) {
      const topPlaces = MAP_PLACES.filter((p) => p.category === cat)
        .map((p) => ({
          ...p,
          km: Number(distanceKm(origin, p.coordinates).toFixed(1)),
        }))
        .sort((a, b) => a.km - b.km)
        .slice(0, 6);

      for (const p of topPlaces) {
        seeded.push({
          id: p.id,
          name: p.name,
          nameAr: p.nameAr,
          category: p.category,
          latitude: p.coordinates[0],
          longitude: p.coordinates[1],
          distanceKm: p.km,
        });
      }
    }

    setForm((prev) => ({ ...prev, nearbyPlaces: seeded }));
  };

  const handleAddSearchResult = (item: PlaceSearchResult) => {
    const targetCategory: NearbyPlaceCategory =
      placeFilter === "all" ? addCategory : placeFilter;
    const slugId = slugifyInput(item.name, 40) || `place-${form.nearbyPlaces.length + 1}`;
    const alreadyExists = form.nearbyPlaces.some(
      (p) => p.name.toLowerCase() === item.name.toLowerCase() && p.category === targetCategory
    );
    if (alreadyExists) {
      setPlaceSearchQuery("");
      setPlaceSearchResults([]);
      return;
    }

    const nextPlace: BranchNearbyPlace = {
      id: `${targetCategory}-${slugId}`,
      name: item.name,
      category: targetCategory,
      latitude: Number(item.coordinates[0].toFixed(6)),
      longitude: Number(item.coordinates[1].toFixed(6)),
      distanceKm: Number(item.km.toFixed(1)),
    };

    setForm((prev) => ({
      ...prev,
      nearbyPlaces: [...prev.nearbyPlaces, nextPlace],
    }));
    setPlaceSearchQuery("");
    setPlaceSearchResults([]);
  };

  const handleAddManualPlace = () => {
    const name = manualName.trim();
    if (!name) return;

    const targetCategory: NearbyPlaceCategory =
      placeFilter === "all" ? addCategory : placeFilter;

    const parsedLat = manualLat.trim() !== "" ? Number(manualLat) : null;
    const parsedLng = manualLng.trim() !== "" ? Number(manualLng) : null;
    const branchLat = Number(form.latitude);
    const branchLng = Number(form.longitude);

    let computedDist: number | null =
      manualDist.trim() !== "" && Number.isFinite(Number(manualDist))
        ? Number(Number(manualDist).toFixed(1))
        : null;

    if (
      computedDist === null &&
      parsedLat !== null &&
      parsedLng !== null &&
      Number.isFinite(parsedLat) &&
      Number.isFinite(parsedLng) &&
      form.latitude.trim() !== "" &&
      form.longitude.trim() !== "" &&
      Number.isFinite(branchLat) &&
      Number.isFinite(branchLng)
    ) {
      computedDist = Number(distanceKm([branchLat, branchLng], [parsedLat, parsedLng]).toFixed(1));
    }

    const nextPlace: BranchNearbyPlace = {
      id: `${targetCategory}-${slugifyInput(name, 32) || form.nearbyPlaces.length + 1}`,
      name,
      ...(manualNameAr.trim() ? { nameAr: manualNameAr.trim() } : {}),
      category: targetCategory,
      latitude: parsedLat !== null && Number.isFinite(parsedLat) ? parsedLat : null,
      longitude: parsedLng !== null && Number.isFinite(parsedLng) ? parsedLng : null,
      distanceKm: computedDist,
    };

    setForm((prev) => ({
      ...prev,
      nearbyPlaces: [...prev.nearbyPlaces, nextPlace],
    }));
    setManualName("");
    setManualNameAr("");
    setManualDist("");
    setManualLat("");
    setManualLng("");
  };

  const visiblePlaces = form.nearbyPlaces
    .map((place, index) => ({ place, index }))
    .filter(({ place }) => placeFilter === "all" || place.category === placeFilter);

  const fieldClass =
    "mt-1.5 w-full rounded-xl border border-control bg-surface/90 px-3 py-2 text-xs sm:text-sm text-fg placeholder-fg-faint focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none transition-colors";

  return (
    <div className="mx-auto max-w-7xl space-y-6 font-sans">
      <AdminPageHeader
        title="Branches"
        description="Manage Flatel locations, coordinates, Google Maps links, and nearby hospitals, landmarks & transit."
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
        <div className="lg:col-span-2 space-y-3">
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
              const placeCount = branch.nearby_places?.length ?? 0;
              return (
                <div
                  key={branch.slug}
                  className={cn(
                    "rounded-2xl bg-raised/75 border p-5 flex flex-col justify-between gap-4 transition-colors",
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
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-fg-faint">
                      <span className="font-mono">/{branch.slug}</span>
                      <span>·</span>
                      <span>
                        {placeCount > 0
                          ? `${placeCount} custom nearby places`
                          : "Default nearby places"}
                      </span>
                    </div>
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
                        setSuccess(null);
                        setPlaceSearchQuery("");
                        setPlaceSearchResults([]);
                        setForm({
                          slug: branch.slug,
                          name: branch.name,
                          address: branch.address,
                          googleMapsUrl: branch.google_maps_url || "",
                          status: branch.status,
                          latitude: branch.latitude != null ? String(branch.latitude) : "",
                          longitude: branch.longitude != null ? String(branch.longitude) : "",
                          nearbyPlaces: Array.isArray(branch.nearby_places)
                            ? branch.nearby_places.map((p) => ({ ...p }))
                            : [],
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
          className="lg:col-span-3 rounded-2xl bg-raised/75 border border-line p-5 space-y-5 h-fit shadow-xl"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-normal text-fg flex items-center gap-2">
              {editing ? <Edit2 className="w-4 h-4 text-gold" /> : <Plus className="w-4 h-4 text-gold" />}
              <span>{editing ? `Edit ${form.name || "Branch"}` : "Add New Branch"}</span>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
          </div>

          <label className="block text-xs font-medium text-fg-soft">
            Full address
            <textarea
              required
              rows={2}
              maxLength={500}
              placeholder="Street, landmark, Hyderabad, Telangana"
              className={fieldClass}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
          </div>

          {/* Branch Coordinates */}
          <div className="rounded-xl border border-line-soft bg-surface/50 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-fg">
                <Compass className="w-3.5 h-3.5 text-gold" />
                <span>Branch Map Coordinates</span>
              </div>
              {form.googleMapsUrl && (
                <button
                  type="button"
                  onClick={() => {
                    const coords = extractCoordsFromMapsUrl(form.googleMapsUrl);
                    if (coords) {
                      setForm((prev) => ({
                        ...prev,
                        latitude: String(coords[0]),
                        longitude: String(coords[1]),
                      }));
                    } else {
                      setError("Could not find @lat,lng coordinates in that Google Maps link. Enter them manually.");
                    }
                  }}
                  className="text-[11px] font-semibold text-gold hover:underline cursor-pointer"
                >
                  Extract from Maps link
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-[11px] font-medium text-fg-muted">
                Latitude
                <input
                  type="number"
                  step="any"
                  placeholder="17.357"
                  className={fieldClass}
                  value={form.latitude}
                  onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                />
              </label>
              <label className="block text-[11px] font-medium text-fg-muted">
                Longitude
                <input
                  type="number"
                  step="any"
                  placeholder="78.4815"
                  className={fieldClass}
                  value={form.longitude}
                  onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                />
              </label>
            </div>
          </div>

          {/* What's Nearby Places Manager */}
          <div className="rounded-xl border border-line-soft bg-surface/50 p-3.5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold text-fg">
                  What&apos;s nearby? ({form.nearbyPlaces.length})
                </h3>
                <p className="text-[11px] text-fg-muted">
                  Hospitals, landmarks &amp; transit shown on this branch and its flat pages.
                </p>
              </div>
              {form.nearbyPlaces.length === 0 && (
                <button
                  type="button"
                  onClick={handleLoadDefaults}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-line bg-ink text-[11px] font-semibold text-gold hover:border-gold cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Load Default Places</span>
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setPlaceFilter("all")}
                className={cn(
                  "px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer",
                  placeFilter === "all"
                    ? "bg-gold/15 border-gold text-gold"
                    : "bg-ink border-line-soft text-fg-muted hover:text-fg"
                )}
              >
                All ({form.nearbyPlaces.length})
              </button>
              {(["hospital", "heritage", "transit"] as NearbyPlaceCategory[]).map((cat) => {
                const Meta = CATEGORY_META[cat];
                const Icon = Meta.icon;
                const count = form.nearbyPlaces.filter((p) => p.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setPlaceFilter(cat);
                      setAddCategory(cat);
                    }}
                    className={cn(
                      "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer",
                      placeFilter === cat
                        ? "bg-gold/15 border-gold text-gold"
                        : "bg-ink border-line-soft text-fg-muted hover:text-fg"
                    )}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{Meta.label} ({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Quick Search to Add Place */}
            <div className="relative space-y-2">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-fg-muted" />
                  <input
                    type="text"
                    placeholder="Search Hyderabad hospital, landmark or station to add…"
                    value={placeSearchQuery}
                    onChange={(e) => {
                      const next = e.target.value;
                      setPlaceSearchQuery(next);
                      if (next.trim().length < 2) {
                        setPlaceSearchResults([]);
                        setPlaceSearching(false);
                      }
                    }}
                    className="w-full rounded-xl border border-control bg-ink ps-8 pe-8 py-2 text-xs text-fg placeholder:text-fg-faint focus-visible:border-gold focus-visible:outline-none"
                  />
                  {placeSearching && (
                    <Loader2 className="absolute end-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 animate-spin text-gold" />
                  )}
                </div>
                {placeFilter === "all" && (
                  <select
                    aria-label="Category for new place"
                    value={addCategory}
                    onChange={(e) => setAddCategory(e.target.value as NearbyPlaceCategory)}
                    className="rounded-xl border border-control bg-ink px-2.5 py-2 text-xs text-fg focus-visible:border-gold focus-visible:outline-none"
                  >
                    <option value="hospital">Hospitals</option>
                    <option value="heritage">Places to visit</option>
                    <option value="transit">Transportation</option>
                  </select>
                )}
              </div>

              {placeSearchResults.length > 0 && (
                <ul className="rounded-xl border border-line-strong bg-surface shadow-xl divide-y divide-line-soft max-h-48 overflow-y-auto">
                  {placeSearchResults.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleAddSearchResult(item)}
                        className="w-full px-3 py-2 text-start flex items-center justify-between gap-2 hover:bg-raised transition-colors cursor-pointer text-xs"
                      >
                        <div className="min-w-0">
                          <span className="block font-medium text-fg truncate">{item.name}</span>
                          <span className="block text-[11px] text-fg-muted truncate">{item.subtitle}</span>
                        </div>
                        <span className="shrink-0 text-[11px] font-semibold text-gold tabular-nums">
                          + Add ({item.km.toFixed(1)} km)
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Manual Add Row */}
            <div className="rounded-xl border border-line-soft bg-ink/70 p-2.5 space-y-2">
              <span className="text-[11px] font-medium text-fg-muted block">
                Or add place manually
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  maxLength={120}
                  placeholder="Place name (e.g. Osmania Hospital)"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  className="sm:col-span-5 rounded-lg border border-control bg-surface px-2.5 py-1.5 text-xs text-fg placeholder:text-fg-faint focus-visible:border-gold focus-visible:outline-none"
                />
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="500"
                  placeholder="Distance (km)"
                  value={manualDist}
                  onChange={(e) => setManualDist(e.target.value)}
                  className="sm:col-span-2 rounded-lg border border-control bg-surface px-2.5 py-1.5 text-xs text-fg placeholder:text-fg-faint focus-visible:border-gold focus-visible:outline-none"
                />
                <input
                  type="number"
                  step="any"
                  placeholder="Lat (opt)"
                  value={manualLat}
                  onChange={(e) => setManualLat(e.target.value)}
                  className="sm:col-span-2 rounded-lg border border-control bg-surface px-2 py-1.5 text-xs text-fg placeholder:text-fg-faint focus-visible:border-gold focus-visible:outline-none"
                />
                <input
                  type="number"
                  step="any"
                  placeholder="Lng (opt)"
                  value={manualLng}
                  onChange={(e) => setManualLng(e.target.value)}
                  className="sm:col-span-2 rounded-lg border border-control bg-surface px-2 py-1.5 text-xs text-fg placeholder:text-fg-faint focus-visible:border-gold focus-visible:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddManualPlace}
                  disabled={!manualName.trim()}
                  className="sm:col-span-1 inline-flex items-center justify-center rounded-lg border border-line bg-surface text-gold hover:border-gold disabled:opacity-40 py-1.5 cursor-pointer"
                  aria-label="Add manual nearby place"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                maxLength={120}
                placeholder="Arabic name (optional, for /ar site)"
                value={manualNameAr}
                onChange={(e) => setManualNameAr(e.target.value)}
                className="w-full rounded-lg border border-control bg-surface px-2.5 py-1.5 text-xs text-fg placeholder:text-fg-faint focus-visible:border-gold focus-visible:outline-none"
              />
            </div>

            {/* Configured Places List */}
            {visiblePlaces.length === 0 ? (
              <p className="text-[11px] text-fg-muted text-center py-3">
                {form.nearbyPlaces.length === 0
                  ? "No custom nearby places saved yet. Website uses default Hyderabad places until you add or load places above."
                  : "No places in this category."}
              </p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {visiblePlaces.map(({ place, index }) => (
                  <div
                    key={`${place.id}-${index}`}
                    className="rounded-xl border border-line-soft bg-ink p-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs"
                  >
                    <input
                      type="text"
                      maxLength={120}
                      value={place.name}
                      onChange={(e) => {
                        const updated = [...form.nearbyPlaces];
                        updated[index] = { ...updated[index], name: e.target.value };
                        setForm({ ...form, nearbyPlaces: updated });
                      }}
                      className="sm:col-span-5 rounded-lg border border-control bg-surface px-2 py-1 text-xs text-fg focus-visible:border-gold focus-visible:outline-none"
                    />
                    <select
                      value={place.category}
                      onChange={(e) => {
                        const updated = [...form.nearbyPlaces];
                        updated[index] = {
                          ...updated[index],
                          category: e.target.value as NearbyPlaceCategory,
                        };
                        setForm({ ...form, nearbyPlaces: updated });
                      }}
                      className="sm:col-span-3 rounded-lg border border-control bg-surface px-2 py-1 text-xs text-fg focus-visible:border-gold focus-visible:outline-none"
                    >
                      <option value="hospital">Hospital</option>
                      <option value="heritage">Place to visit</option>
                      <option value="transit">Transit</option>
                    </select>
                    <div className="sm:col-span-3 flex items-center gap-1">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="500"
                        placeholder="Auto"
                        value={place.distanceKm ?? ""}
                        onChange={(e) => {
                          const updated = [...form.nearbyPlaces];
                          const val = e.target.value.trim();
                          updated[index] = {
                            ...updated[index],
                            distanceKm: val === "" ? null : Number(val),
                          };
                          setForm({ ...form, nearbyPlaces: updated });
                        }}
                        className="w-full rounded-lg border border-control bg-surface px-2 py-1 text-xs text-fg tabular-nums focus-visible:border-gold focus-visible:outline-none"
                      />
                      <span className="text-[11px] text-fg-muted shrink-0">km</span>
                    </div>
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        aria-label={`Remove ${place.name}`}
                        onClick={() => {
                          setForm({
                            ...form,
                            nearbyPlaces: form.nearbyPlaces.filter((_, i) => i !== index),
                          });
                        }}
                        className="p-1 rounded-lg text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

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

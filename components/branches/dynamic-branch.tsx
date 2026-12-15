import Link from "next/link";
import { Branch, formatPrice } from "@/lib/constants";
import { RoomDetail } from "@/lib/mock-rooms";
import { AmenitiesShowcase } from "@/components/shared/amenities-showcase";
import { NearbyDistanceFinder } from "@/components/shared/nearby-distance-finder";

export function DynamicBranch({ branch, properties, arabic = false }: { branch: Branch; properties: RoomDetail[]; arabic?: boolean }) {
  const branchAmenities = Array.from(
    new Map(
      properties
        .flatMap((property) => property.amenities || [])
        .map((amenity) => [amenity.name.trim().toLowerCase(), amenity])
    ).values()
  );

  const branchCoordinates: [number, number] | null =
    branch.latitude != null && branch.longitude != null
      ? [branch.latitude, branch.longitude]
      : null;

  return (
    <div className="container-page py-12 sm:py-16 space-y-12">
      <div>
        <h1 className="font-heading heading-page text-foreground">{branch.name}</h1>
        <p className="mt-3 text-muted-foreground">{branch.address}</p>
        {branch.googleMapsUrl && (
          <a href={branch.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-primary underline">
            {arabic ? "عرض على الخريطة" : "View on map"}
          </a>
        )}
      </div>

      <div>
        <h2 className="font-heading heading-sub">{arabic ? "الشقق المتاحة" : "Available residences"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {properties.map((room) => (
            <article key={room.slug} className="rounded-xl border border-border p-5">
              <h3 className="text-lg font-semibold">{room.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{room.shortDescription}</p>
              <p className="mt-3">
                {formatPrice(room.basePricePerNight)} / {arabic ? "ليلة" : "night"}
              </p>
              <Link className="mt-4 inline-block text-primary underline" href={`${arabic ? "/ar" : ""}/properties/${room.slug}`}>
                {arabic ? "عرض التفاصيل" : "View details"}
              </Link>
            </article>
          ))}
        </div>
        {properties.length === 0 && (
          <p className="mt-4 text-muted-foreground">
            {arabic ? "لا توجد شقق متاحة حالياً." : "No residences are currently available."}
          </p>
        )}
      </div>

      {branchAmenities.length > 0 && (
        <div className="pt-8 border-t border-line-soft">
          <AmenitiesShowcase isAr={arabic} roomAmenities={branchAmenities} />
        </div>
      )}

      <div className="pt-8 border-t border-line-soft">
        <NearbyDistanceFinder
          branchSlug={branch.slug}
          branchName={branch.name}
          branchCoordinates={branchCoordinates}
          nearbyPlaces={branch.nearbyPlaces}
          googleMapsUrl={branch.googleMapsUrl}
          isAr={arabic}
        />
      </div>
    </div>
  );
}

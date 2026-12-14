import Link from "next/link";
import { Branch } from "@/lib/constants";
import { RoomDetail } from "@/lib/mock-rooms";
import { formatPrice } from "@/lib/constants";

export function DynamicBranch({ branch, properties, arabic = false }: { branch: Branch; properties: RoomDetail[]; arabic?: boolean }) {
  return (
    <div className="container-page py-12 sm:py-16">
      <h1 className="font-heading heading-page text-foreground">{branch.name}</h1>
      <p className="mt-3 text-muted-foreground">{branch.address}</p>
      {branch.googleMapsUrl && <a href={branch.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-primary underline">{arabic ? "عرض على الخريطة" : "View on map"}</a>}
      <h2 className="mt-10 font-heading heading-sub">{arabic ? "الشقق المتاحة" : "Available residences"}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {properties.map((room) => <article key={room.slug} className="rounded-xl border border-border p-5">
          <h3 className="text-lg font-semibold">{room.title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{room.shortDescription}</p>
          <p className="mt-3">{formatPrice(room.basePricePerNight)} / {arabic ? "ليلة" : "night"}</p>
          <Link className="mt-4 inline-block text-primary underline" href={`${arabic ? "/ar" : ""}/properties/${room.slug}`}>{arabic ? "عرض التفاصيل" : "View details"}</Link>
        </article>)}
      </div>
      {properties.length === 0 && <p className="mt-4 text-muted-foreground">{arabic ? "لا توجد شقق متاحة حالياً." : "No residences are currently available."}</p>}
    </div>
  );
}

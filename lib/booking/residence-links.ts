export interface ResidenceLinkOptions {
  localePrefix?: string;
  slug: string;
  checkIn?: string;
  checkOut?: string;
  adults?: number;
  kids?: number;
}

/**
 * Builds consistent "View Details" (/properties/[slug]) and "Book Now" (/checkout) URLs
 * for residence cards while preserving any already-chosen search dates and guests.
 */
export function buildResidenceLinks({
  localePrefix = "",
  slug,
  checkIn,
  checkOut,
  adults,
  kids,
}: ResidenceLinkOptions): { viewDetailsHref: string; bookNowHref: string } {
  const detailParams = new URLSearchParams();
  if (checkIn) detailParams.set("checkIn", checkIn);
  if (checkOut) detailParams.set("checkOut", checkOut);
  if (typeof adults === "number" && adults > 0) detailParams.set("adults", String(adults));
  if (typeof kids === "number" && kids > 0) detailParams.set("kids", String(kids));

  const detailQuery = detailParams.toString();
  const viewDetailsHref = detailQuery
    ? `${localePrefix}/properties/${slug}?${detailQuery}`
    : `${localePrefix}/properties/${slug}`;

  const checkoutParams = new URLSearchParams({ property: slug });
  if (checkIn && checkOut) {
    checkoutParams.set("checkIn", checkIn);
    checkoutParams.set("checkOut", checkOut);
  }
  if (typeof adults === "number" && adults > 0) checkoutParams.set("adults", String(adults));
  if (typeof kids === "number" && kids > 0) checkoutParams.set("kids", String(kids));

  const bookNowHref = `${localePrefix}/checkout?${checkoutParams.toString()}`;

  return { viewDetailsHref, bookNowHref };
}

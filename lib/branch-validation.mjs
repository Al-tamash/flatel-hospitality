const ALLOWED_PLACE_CATEGORIES = new Set(['hospital', 'heritage', 'transit']);

function parseOptionalCoord(value, min, max, label) {
  if (value === undefined || value === null || value === '') return null;
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || num < min || num > max) {
    throw new Error(`Enter a valid ${label} between ${min} and ${max}.`);
  }
  return Number(num.toFixed(6));
}

function validateNearbyPlaces(rawPlaces) {
  if (!Array.isArray(rawPlaces) || rawPlaces.length > 60) {
    throw new Error('Add up to 60 nearby places.');
  }

  return rawPlaces.map((entry, idx) => {
    if (!entry || typeof entry !== 'object') {
      throw new Error('Invalid nearby place entry.');
    }
    const name = typeof entry.name === 'string' ? entry.name.trim() : '';
    if (!name || name.length > 120) {
      throw new Error('Each nearby place needs a name up to 120 characters.');
    }
    const category = typeof entry.category === 'string' ? entry.category.trim() : '';
    if (!ALLOWED_PLACE_CATEGORIES.has(category)) {
      throw new Error('Choose a valid category for each nearby place.');
    }
    const nameAr = typeof entry.nameAr === 'string' ? entry.nameAr.trim().slice(0, 120) : '';
    const latitude = parseOptionalCoord(entry.latitude, -90, 90, 'place latitude');
    const longitude = parseOptionalCoord(entry.longitude, -180, 180, 'place longitude');
    if ((latitude === null) !== (longitude === null)) {
      throw new Error(`Provide both latitude and longitude for "${name}", or leave both blank.`);
    }

    let distanceKm = null;
    if (entry.distanceKm !== undefined && entry.distanceKm !== null && entry.distanceKm !== '') {
      const dist = typeof entry.distanceKm === 'number' ? entry.distanceKm : Number(entry.distanceKm);
      if (!Number.isFinite(dist) || dist < 0 || dist > 500) {
        throw new Error(`Enter a valid distance (0–500 km) for "${name}".`);
      }
      distanceKm = Number(dist.toFixed(2));
    }

    const rawId = typeof entry.id === 'string' ? entry.id.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-') : '';
    const id = rawId || `place-${idx + 1}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32)}`;

    return {
      id,
      name,
      ...(nameAr ? { nameAr } : {}),
      category,
      latitude,
      longitude,
      distanceKm,
    };
  });
}

/** Validate the editable branch fields before saving them. */
export function validateBranch(input) {
  const slug = typeof input.slug === 'string' ? input.slug.trim().toLowerCase() : '';
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const address = typeof input.address === 'string' ? input.address.trim() : '';
  const googleMapsUrl = typeof input.googleMapsUrl === 'string' ? input.googleMapsUrl.trim() : '';
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 50 || !name || name.length > 100 || !address || address.length > 500 || !['active', 'inactive'].includes(input.status)) {
    throw new Error('Enter a valid branch name, slug, address and status.');
  }
  if (googleMapsUrl) {
    let url;
    try { url = new URL(googleMapsUrl); } catch { throw new Error('Enter a valid HTTPS map link.'); }
    if (url.protocol !== 'https:') throw new Error('Enter a valid HTTPS map link.');
  }

  const result = { slug, name, address, google_maps_url: googleMapsUrl || null, status: input.status };

  if (input.latitude !== undefined || input.longitude !== undefined) {
    const latitude = parseOptionalCoord(input.latitude, -90, 90, 'branch latitude');
    const longitude = parseOptionalCoord(input.longitude, -180, 180, 'branch longitude');
    if ((latitude === null) !== (longitude === null)) {
      throw new Error('Provide both branch latitude and longitude, or leave both blank.');
    }
    result.latitude = latitude;
    result.longitude = longitude;
  }

  if (input.nearbyPlaces !== undefined) {
    result.nearby_places = validateNearbyPlaces(input.nearbyPlaces);
  }

  return result;
}

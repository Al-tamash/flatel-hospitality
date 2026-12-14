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
  return { slug, name, address, google_maps_url: googleMapsUrl || null, status: input.status };
}

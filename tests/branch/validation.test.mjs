import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateBranch } from '../../lib/branch-validation.mjs';

test('accepts and normalizes a complete branch', () => {
  assert.deepEqual(validateBranch({ slug: 'new-place', name: ' New Place ', address: ' Hyderabad ', googleMapsUrl: 'https://maps.google.com/?q=Hyderabad', status: 'active' }), {
    slug: 'new-place', name: 'New Place', address: 'Hyderabad', google_maps_url: 'https://maps.google.com/?q=Hyderabad', status: 'active'
  });
});

test('rejects malformed slugs and unsafe map links', () => {
  assert.throws(() => validateBranch({ slug: '../bad', name: 'A', address: 'B', status: 'active' }));
  assert.throws(() => validateBranch({ slug: 'a', name: 'A', address: 'B', googleMapsUrl: 'javascript:alert(1)', status: 'active' }));
});

test('validates optional branch coordinates and nearby places', () => {
  const validated = validateBranch({
    slug: 'moghal-pura',
    name: 'Moghal Pura',
    address: 'Hyderabad',
    status: 'active',
    latitude: 17.357,
    longitude: 78.4815,
    nearbyPlaces: [
      {
        id: 'princess-esra',
        name: ' Princess Esra Hospital ',
        category: 'hospital',
        latitude: 17.3564481,
        longitude: 78.4741711,
        distanceKm: 0.8,
      },
    ],
  });

  assert.equal(validated.latitude, 17.357);
  assert.equal(validated.longitude, 78.4815);
  assert.equal(validated.nearby_places?.length, 1);
  assert.equal(validated.nearby_places?.[0].name, 'Princess Esra Hospital');

  assert.throws(() =>
    validateBranch({
      slug: 'moghal-pura',
      name: 'Moghal Pura',
      address: 'Hyderabad',
      status: 'active',
      latitude: 17.357,
      longitude: null,
    })
  );

  assert.throws(() =>
    validateBranch({
      slug: 'moghal-pura',
      name: 'Moghal Pura',
      address: 'Hyderabad',
      status: 'active',
      nearbyPlaces: [{ id: 'bad', name: 'Test', category: 'unknown' }],
    })
  );
});

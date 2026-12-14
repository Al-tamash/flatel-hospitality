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

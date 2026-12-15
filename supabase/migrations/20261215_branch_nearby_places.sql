-- Add branch coordinates and curated nearby places managed from /admin/branches
ALTER TABLE public.branches
  ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS nearby_places JSONB NOT NULL DEFAULT '[]'::jsonb;

-- Backfill coordinates for existing branches when unset
UPDATE public.branches
SET latitude = 17.357, longitude = 78.4815
WHERE slug = 'moghal-pura' AND (latitude IS NULL OR longitude IS NULL);

UPDATE public.branches
SET latitude = 17.3185, longitude = 78.4905
WHERE slug = 'barkas-salala' AND (latitude IS NULL OR longitude IS NULL);

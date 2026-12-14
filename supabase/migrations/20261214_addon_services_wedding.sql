-- Allow wedding stay add-ons and widen addon id length to match admin validation
ALTER TABLE public.addon_services
  ALTER COLUMN id TYPE VARCHAR(80);

ALTER TABLE public.addon_services
  DROP CONSTRAINT IF EXISTS addon_services_purpose_tag_check;

ALTER TABLE public.addon_services
  ADD CONSTRAINT addon_services_purpose_tag_check
  CHECK (purpose_tag IN ('medical', 'wedding', 'tourism', 'corporate', 'family'));

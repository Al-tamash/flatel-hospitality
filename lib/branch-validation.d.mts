import type { BranchNearbyPlace } from "./constants";

export interface BranchInput {
  slug: string;
  name: string;
  address: string;
  googleMapsUrl?: string;
  status: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
  nearbyPlaces?: BranchNearbyPlace[];
}
export function validateBranch(input: BranchInput): {
  slug: string;
  name: string;
  address: string;
  google_maps_url: string | null;
  status: string;
  latitude?: number | null;
  longitude?: number | null;
  nearby_places?: BranchNearbyPlace[];
};

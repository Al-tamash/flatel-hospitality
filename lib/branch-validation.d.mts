export interface BranchInput {
  slug: string;
  name: string;
  address: string;
  googleMapsUrl?: string;
  status: string;
}
export function validateBranch(input: BranchInput): {
  slug: string;
  name: string;
  address: string;
  google_maps_url: string | null;
  status: string;
};

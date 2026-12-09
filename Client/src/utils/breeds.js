import { useQuery } from "@tanstack/react-query";
import { fetchPublicBreeds } from "@/api/clientPortal.js";

// Breed choices for the Add/Edit Pet forms (staff and client portal): species
// ("Dog", "Cat") → breed type (pure / mixed) → breed. The list lives in the
// database (tbl_breeds, migrations/022), served by GET
// /client-portal/public/breeds. Only the breed NAME is saved on the pet
// (tbl_pets.breed). A mixed breed is saved as two pure breeds joined by
// " / " (see BreedSelect); the named mixes in tbl_breeds are not offered.
// "Other / Not Listed" lets the user type the breed instead.

export const OTHER_BREED = "Other / Not Listed";

export const BREED_TYPES = [
  { value: "pure", label: "Pure breed" },
  { value: "mixed", label: "Mixed breed" },
];

// All breeds, grouped: { dog: { pure: [...], mixed: [...] }, cat: {...} }.
export function useBreeds() {
  return useQuery({
    queryKey: ["breeds"],
    queryFn: ({ signal }) => fetchPublicBreeds({ signal }),
    staleTime: 1000 * 60 * 30,
    select: (rows) => {
      const grouped = {};
      for (const r of rows ?? []) {
        const key = String(r.species).trim().toLowerCase();
        grouped[key] ??= { pure: [], mixed: [] };
        grouped[key][r.breed_type]?.push(r.breed_name);
      }
      return grouped;
    },
  });
}

const speciesKey = (speciesName) => String(speciesName ?? "").trim().toLowerCase();

// Breeds of one type for a species. An unknown species, or a list not
// loaded yet, only offers "Other / Not Listed".
export function breedsFor(breeds, speciesName, type) {
  const list = breeds?.[speciesKey(speciesName)]?.[type];
  return list?.length ? list : [OTHER_BREED];
}

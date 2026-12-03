// Breed choices for the Add/Edit Pet forms (staff and client portal), by
// species name as stored in tbl_species ("Dog", "Cat") and breed type
// (pure / mixed). Only the breed name is saved (tbl_pets.breed); the type
// is worked out from which list holds it.
// "Other / Not Listed" lets the user type the breed instead.

export const OTHER_BREED = "Other / Not Listed";

export const BREED_TYPES = [
  { value: "pure", label: "Pure breed" },
  { value: "mixed", label: "Mixed breed" },
];

const BREEDS = {
  dog: {
    pure: [
      "Aspin (Asong Pinoy)",
      "Akita",
      "Alaskan Malamute",
      "American Bully",
      "American Pit Bull Terrier",
      "Australian Shepherd",
      "Basset Hound",
      "Beagle",
      "Belgian Malinois",
      "Bichon Frise",
      "Border Collie",
      "Boston Terrier",
      "Boxer",
      "Bull Terrier",
      "Bulldog (English)",
      "Cane Corso",
      "Cavalier King Charles Spaniel",
      "Chihuahua",
      "Chow Chow",
      "Cocker Spaniel",
      "Collie",
      "Dachshund",
      "Dalmatian",
      "Doberman Pinscher",
      "French Bulldog",
      "German Shepherd",
      "Golden Retriever",
      "Great Dane",
      "Havanese",
      "Jack Russell Terrier",
      "Japanese Spitz",
      "Labrador Retriever",
      "Lhasa Apso",
      "Maltese",
      "Miniature Pinscher",
      "Miniature Schnauzer",
      "Pekingese",
      "Pembroke Welsh Corgi",
      "Pomeranian",
      "Poodle",
      "Pug",
      "Rottweiler",
      "Samoyed",
      "Shih Tzu",
      "Shetland Sheepdog",
      "Shiba Inu",
      "Siberian Husky",
      "Staffordshire Bull Terrier",
      "Toy Poodle",
      "Welsh Corgi",
      "West Highland White Terrier",
      "Yorkshire Terrier",
      OTHER_BREED,
    ],
    mixed: [
      "Labradoodle (Labrador × Poodle)",
      "Goldendoodle (Golden Retriever × Poodle)",
      "Cockapoo (Cocker Spaniel × Poodle)",
      "Maltipoo (Maltese × Poodle)",
      "Yorkipoo (Yorkshire Terrier × Poodle)",
      "Schnoodle (Schnauzer × Poodle)",
      "Bernedoodle (Bernese Mountain Dog × Poodle)",
      "Sheepadoodle (Old English Sheepdog × Poodle)",
      "Aussiedoodle (Australian Shepherd × Poodle)",
      "Pomapoo (Pomeranian × Poodle)",
      "Cavapoo (Cavalier King Charles Spaniel × Poodle)",
      "Whoodle (Wheaten Terrier × Poodle)",
      "Shih-poo (Shih Tzu × Poodle)",
      "Poochon (Poodle × Bichon Frise)",
      "Shichon (Shih Tzu × Bichon Frise)",
      "Great Danoodle (Great Dane × Poodle)",
      "Doxiepoo (Dachshund × Poodle)",
      "Jack-A-Poo (Jack Russell × Poodle)",
      "Corgipoo (Corgi × Poodle)",
      "Chorkie (Chihuahua × Yorkshire Terrier)",
      "Chiweenie (Chihuahua × Dachshund)",
      "Morkie (Maltese × Yorkshire Terrier)",
      "Shorkie (Shih Tzu × Yorkshire Terrier)",
      "Malshi (Maltese × Shih Tzu)",
      "Puggle (Pug × Beagle)",
      "Chug (Chihuahua × Pug)",
      "Jug (Jack Russell × Pug)",
      "Pomsky (Pomeranian × Husky)",
      "Pomchi (Pomeranian × Chihuahua)",
      "Frenchton (French Bulldog × Boston Terrier)",
      "Rat-Cha (Rat Terrier × Chihuahua)",
      "Yorkie Russell (Yorkshire Terrier × Jack Russell)",
      "Beaglier (Beagle × Cavalier King Charles Spaniel)",
      "Bassador (Basset Hound × Labrador)",
      "Dorgi (Dachshund × Corgi)",
      "Corgidor (Corgi × Labrador)",
      "Horgi (Husky × Corgi)",
      "Sheprador (German Shepherd × Labrador)",
      "Goberian (Golden Retriever × Husky)",
      "Alusky (Alaskan Malamute × Husky)",
      "Pitsky (Pit Bull × Husky)",
      "Boxador (Boxer × Labrador)",
      "Borador (Border Collie × Labrador)",
      "Aussiedor (Australian Shepherd × Labrador)",
      "Saint Berdoodle (Saint Bernard × Bernese Mountain Dog × Poodle)",
      "Mutt (unknown or mixed ancestry)",
      OTHER_BREED,
    ],
  },
  cat: {
    pure: [
      "American Shorthair",
      "British Shorthair",
      "Burmese",
      "Calico",
      "Domestic Medium Hair",
      "Maine Coon",
      "Persian",
      "Ragdoll",
      "Russian Blue",
      "Scottish Fold",
      "Siamese",
      "Siberian",
      "Sphynx",
      "Tabby",
      "Turkish Angora",
      OTHER_BREED,
    ],
    mixed: [
      "Domestic Shorthair (DSH)",
      "Domestic Longhair (DLH)",
      "Bengal (Asian Leopard Cat × domestic cat)",
      "Savannah (Serval × domestic cat)",
      "Chausie (Jungle Cat × domestic cat)",
      "Safari (Geoffroy's Cat × domestic cat)",
      "Ocicat (Siamese × Abyssinian, with American Shorthair)",
      "Toyger (Bengal × domestic shorthair)",
      "Serengeti (Bengal × Oriental Shorthair)",
      "Cheetoh (Bengal × Ocicat)",
      "Tonkinese (Siamese × Burmese)",
      "Burmilla (Burmese × Chinchilla Persian)",
      "Snowshoe (Siamese × American Shorthair)",
      "Bombay (Burmese × American Shorthair)",
      "Himalayan (Persian × Siamese)",
      "Exotic Shorthair (Persian × American Shorthair)",
      "Highlander (Desert Lynx × Jungle Curl)",
      "Bambino (Sphynx × Munchkin)",
      "Dwelf (Sphynx × Munchkin × American Curl)",
      "Elf Cat (Sphynx × American Curl)",
      "Minuet / Napoleon (Persian × Munchkin)",
      "Kinkalow (Munchkin × American Curl)",
      "Lambkin / Skookum (Munchkin × LaPerm)",
      OTHER_BREED,
    ],
  },
};

const speciesKey = (speciesName) => String(speciesName ?? "").trim().toLowerCase();

// Breeds of one type ("pure" | "mixed") for a species name. An unknown
// species only gets "Other / Not Listed".
export function breedsFor(speciesName, type) {
  return BREEDS[speciesKey(speciesName)]?.[type] ?? [OTHER_BREED];
}

// Which type list a saved breed is in, or null if it's in neither (an older
// free-text breed, e.g. "Labrador").
export function breedTypeOf(speciesName, breed) {
  const lists = BREEDS[speciesKey(speciesName)];
  if (!lists || !breed || breed === OTHER_BREED) return null;
  if (lists.pure.includes(breed)) return "pure";
  if (lists.mixed.includes(breed)) return "mixed";
  return null;
}

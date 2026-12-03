import { useState } from "react";
import { BREED_TYPES, breedsFor, breedTypeOf, OTHER_BREED, useBreeds } from "@/utils/breeds.js";

// Breed picker for the pet forms: species (chosen outside) → breed type
// (pure / mixed) → breed, plus a text box when "Other / Not Listed" is
// picked. Submits as the form field `breed` (only the breed name is saved).
// A saved breed that isn't in either list (older records, e.g. "Labrador")
// is kept: it shows as "(current)" under Pure breed.
// Remount it (key) when the species changes, so the choices reset.
// labelClassName: give each dropdown its own visible label ("Breed Type",
// "Breed"); className: the wrapper (e.g. a 2-column grid). Without them the
// two dropdowns just stack.
export default function BreedSelect({
  speciesName,
  defaultValue = "",
  disabled,
  selectClassName,
  inputClassName,
  labelClassName,
  className = "space-y-2",
}) {
  const { data: breeds, isPending: isBreedsLoading } = useBreeds();
  const saved = defaultValue?.trim() ?? "";
  const savedType = breedTypeOf(breeds, speciesName, saved);
  const savedIsUnlisted = Boolean(saved) && !savedType;

  // null = not chosen by the user yet: follow the saved breed's type (known
  // once the list has loaded).
  const [pickedType, setType] = useState(null);
  const type = pickedType ?? (saved ? (savedType ?? (isBreedsLoading ? "" : "pure")) : "");
  const [choice, setChoice] = useState(saved);
  const [otherText, setOtherText] = useState("");

  const options = type ? breedsFor(breeds, speciesName, type) : [];
  const isOther = choice === OTHER_BREED;
  const value = isOther ? otherText.trim() : choice;

  const field = (label, control) =>
    labelClassName ? (
      <label className="space-y-1.5 block">
        <span className={labelClassName}>{label}</span>
        {control}
      </label>
    ) : (
      control
    );

  return (
    <div className={className}>
      {field("Breed Type", <select
        aria-label="Breed type"
        disabled={disabled}
        value={type}
        onChange={(e) => {
          setType(e.target.value);
          setChoice(""); // breeds differ per type
          setOtherText("");
        }}
        className={selectClassName}
      >
        <option value="">{disabled ? "Select species first" : "Pure or mixed breed?"}</option>
        {BREED_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>)}

      {field("Breed", <select
        aria-label="Breed"
        disabled={disabled || !type}
        value={choice}
        onChange={(e) => setChoice(e.target.value)}
        className={selectClassName}
      >
        <option value="">
          {isBreedsLoading ? "Loading breeds..." : !type ? "Choose the breed type first" : "Select breed"}
        </option>
        {savedIsUnlisted && type === "pure" && <option value={saved}>{saved} (current)</option>}
        {options.map((b) => (
          <option key={b} value={b}>
            {b}
          </option>
        ))}
      </select>)}

      {isOther && !disabled && (
        <input
          type="text"
          required
          maxLength={100}
          autoComplete="off"
          placeholder="Type the breed"
          aria-label="Breed (not listed)"
          value={otherText}
          onChange={(e) => setOtherText(e.target.value)}
          className={`${inputClassName ?? ""} ${labelClassName ? "sm:col-span-full" : ""}`}
        />
      )}
      <input type="hidden" name="breed" value={disabled ? "" : value} />
    </div>
  );
}

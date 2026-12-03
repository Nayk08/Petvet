import { useState } from "react";
import { breedsForSpecies, OTHER_BREED } from "@/utils/breeds.js";

// Breed picker for the pet forms: the chosen species' breeds, plus a text
// box when "Other / Not Listed" is picked. Submits as the form field
// `breed`. A saved breed that isn't in the list (older records, e.g.
// "Labrador") stays selectable so editing a pet never loses it.
// Remount it (key) when the species changes, so the choice resets.
export default function BreedSelect({ speciesName, defaultValue = "", disabled, selectClassName, inputClassName }) {
  const options = breedsForSpecies(speciesName);
  const saved = defaultValue?.trim() ?? "";
  const savedIsListed = !saved || options.includes(saved);

  const [choice, setChoice] = useState(saved);
  const [otherText, setOtherText] = useState("");
  const isOther = choice === OTHER_BREED;
  const value = isOther ? otherText.trim() : choice;

  return (
    <div className="space-y-2">
      <select
        aria-label="Breed"
        disabled={disabled}
        value={choice}
        onChange={(e) => setChoice(e.target.value)}
        className={selectClassName}
      >
        <option value="">{disabled ? "Select species first" : "Select breed"}</option>
        {!savedIsListed && <option value={saved}>{saved} (current)</option>}
        {options.map((b) => (
          <option key={b} value={b}>
            {b}
          </option>
        ))}
      </select>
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
          className={inputClassName}
        />
      )}
      <input type="hidden" name="breed" value={disabled ? "" : value} />
    </div>
  );
}

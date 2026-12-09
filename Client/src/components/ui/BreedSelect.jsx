import { useState } from "react";
import { BREED_TYPES, breedsFor, OTHER_BREED, useBreeds } from "@/utils/breeds.js";

// Mixed breeds are saved as the two parent breeds joined by this,
// e.g. "Shih Tzu / Bichon Frise".
export const MIX_SEPARATOR = " / ";

// Breed picker for the pet forms: species (chosen outside) → breed type →
//   - Pure breed: one dropdown (plus a text box for "Other / Not Listed"),
//   - Mixed breed: two dropdowns of that species' pure breeds; the saved
//     value is "First / Second".
// Submits as the form field `breed` (only text is saved on the pet).
// A saved breed that fits neither (older records, e.g. "Labrador" or a named
// mix like "Shichon (...)") is kept: it shows as "(current)" under Pure breed.
// Remount it (key) when the species changes, so the choices reset.
// labelClassName: give each dropdown its own visible label; className: the
// wrapper (e.g. "contents" to join the parent's grid). Without them the
// dropdowns just stack. pureFieldClassName: extra classes for the single
// Breed dropdown (e.g. to span both columns).
export default function BreedSelect({
  speciesName,
  defaultValue = "",
  disabled,
  selectClassName,
  inputClassName,
  labelClassName,
  className = "space-y-2",
  pureFieldClassName = "",
}) {
  const { data: breeds, isPending: isBreedsLoading } = useBreeds();
  const pureList = breedsFor(breeds, speciesName, "pure");
  // Parents for a mix: real breeds only, not "Other / Not Listed".
  const parentList = pureList.filter((b) => b !== OTHER_BREED);

  // Work out what the saved value was (once the list has loaded).
  const saved = defaultValue?.trim() ?? "";
  const savedParts = saved.split(MIX_SEPARATOR);
  const savedIsMix =
    savedParts.length === 2 && savedParts.every((p) => parentList.includes(p));
  const savedIsPure = !savedIsMix && pureList.includes(saved);
  const savedIsUnlisted = Boolean(saved) && !savedIsMix && !savedIsPure;
  const savedType = !saved || isBreedsLoading ? "" : savedIsMix ? "mixed" : "pure";

  // null = not chosen by the user yet: follow the saved value.
  const [pickedType, setPickedType] = useState(null);
  const [pickedPure, setPickedPure] = useState(null);
  const [pickedParents, setPickedParents] = useState(null);
  const [otherText, setOtherText] = useState("");

  const type = pickedType ?? savedType;
  const pureChoice = pickedPure ?? (savedIsMix ? "" : saved);
  const [first, second] = pickedParents ?? (savedIsMix ? savedParts : ["", ""]);

  const isOther = type === "pure" && pureChoice === OTHER_BREED;
  const value =
    type === "mixed"
      ? first && second
        ? `${first}${MIX_SEPARATOR}${second}`
        : ""
      : isOther
        ? otherText.trim()
        : pureChoice;

  function changeType(next) {
    setPickedType(next);
    setPickedPure("");
    setPickedParents(["", ""]);
    setOtherText("");
  }

  const field = (label, control, extra = "") =>
    labelClassName ? (
      <label className={`space-y-1.5 block ${extra}`}>
        <span className={labelClassName}>{label}</span>
        {control}
      </label>
    ) : (
      control
    );

  const placeholder = isBreedsLoading ? "Loading breeds..." : "Select breed";

  return (
    <div className={className}>
      {field(
        "Breed Type",
        <select
          aria-label="Breed type"
          disabled={disabled}
          value={type}
          onChange={(e) => changeType(e.target.value)}
          className={selectClassName}
        >
          <option value="">{disabled ? "Select species first" : "Pure or mixed breed?"}</option>
          {BREED_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>,
      )}

      {type === "mixed" ? (
        <>
          {field(
            "First Breed",
            <select
              aria-label="First breed of the mix"
              disabled={disabled}
              required
              value={first}
              onChange={(e) =>
                // Picking the breed already chosen second clears the second.
                setPickedParents([e.target.value, e.target.value === second ? "" : second])
              }
              className={selectClassName}
            >
              <option value="">{placeholder}</option>
              {parentList.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>,
          )}
          {field(
            "Second Breed",
            <select
              aria-label="Second breed of the mix"
              disabled={disabled || !first}
              required
              value={second}
              onChange={(e) => setPickedParents([first, e.target.value])}
              className={selectClassName}
            >
              <option value="">{first ? placeholder : "Choose the first breed"}</option>
              {parentList
                .filter((b) => b !== first)
                .map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
            </select>,
          )}
        </>
      ) : (
        field(
          "Breed",
          <select
            aria-label="Breed"
            disabled={disabled || !type}
            value={pureChoice}
            onChange={(e) => setPickedPure(e.target.value)}
            className={selectClassName}
          >
            <option value="">{!type ? "Choose the breed type first" : placeholder}</option>
            {savedIsUnlisted && type === "pure" && <option value={saved}>{saved} (current)</option>}
            {pureList.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>,
          pureFieldClassName,
        )
      )}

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

      {type === "mixed" && value && (
        <p className="text-xs text-slate-500 dark:text-slate-400 sm:col-span-full">
          Saved as: <span className="font-medium text-slate-700 dark:text-slate-200">{value}</span>
        </p>
      )}
      <input type="hidden" name="breed" value={disabled ? "" : value} />
    </div>
  );
}

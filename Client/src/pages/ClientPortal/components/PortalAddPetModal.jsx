import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import BreedSelect from "@/components/ui/BreedSelect.jsx";
import {
  addMyPet,
  editMyPet,
  fetchMyPet,
  fetchPortalSpecies,
  fetchPortalGender,
} from "@/api/clientPortal.js";

const TEMPERAMENT_OPTIONS = ["Calm", "Friendly", "Anxious", "Aggressive", "Fearful"];

// Add a pet, or (with `petId`) edit one of the client's own pets — same
// fields either way. Status and photo stay staff-managed.
export default function PortalAddPetModal({ petId, onClose }) {
  const isEdit = Boolean(petId);
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [pickedSpecies, setPickedSpecies] = useState(null);

  const { data: species } = useQuery({
    queryKey: ["clientPortal", "species"],
    queryFn: ({ signal }) => fetchPortalSpecies({ signal }),
  });
  const { data: gender } = useQuery({
    queryKey: ["clientPortal", "gender"],
    queryFn: ({ signal }) => fetchPortalGender({ signal }),
  });
  const {
    data: pet,
    isPending: isPetPending,
    isError: isPetError,
    error: petError,
  } = useQuery({
    queryKey: ["clientPortal", "pet", petId],
    queryFn: ({ signal }) => fetchMyPet(petId, { signal }),
    enabled: isEdit,
  });

  async function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = {
      pets_name: formData.get("pets_name"),
      breed: formData.get("breed"),
      is_spayed_neutered: formData.get("is_spayed_neutered") === "true",
      date_of_birth: formData.get("date_of_birth"),
      weight_kg: formData.get("weight_kg"),
      species_id: formData.get("species_id"),
      gender_id: formData.get("gender_id"),
      allergies: formData.get("allergies"),
      medical_conditions: formData.get("medical_conditions"),
      temperament: formData.get("temperament"),
    };

    setError(null);
    setIsSubmitting(true);
    try {
      if (isEdit) await editMyPet(petId, payload);
      else await addMyPet(payload);
      await queryClient.invalidateQueries({ queryKey: ["clientPortal", "pets"] });
      await queryClient.invalidateQueries({ queryKey: ["clientPortal", "pet", petId] });
      toast.success(isEdit ? "Pet updated" : "Pet added", {
        description: isEdit
          ? "Your pet's details are updated."
          : "Your new pet is now on file with the clinic.",
      });
      onClose();
    } catch (err) {
      setError(err.message || (isEdit ? "Failed to update pet." : "Failed to add pet."));
    } finally {
      setIsSubmitting(false);
    }
  }

  const selectClass =
    "w-full h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm px-2 text-slate-900 dark:text-slate-100";
  const textareaClass =
    "w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm px-3 py-2 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500";
  const labelClass =
    "text-xs font-semibold tracking-wide uppercase text-slate-500 dark:text-slate-400";

  // Edit: wait for the pet (and the dropdown options, so the saved species/
  // gender can be pre-selected) before rendering the uncontrolled form.
  const isLoading = isEdit && (isPetPending || !species || !gender);
  const v = pet ?? {};
  // Breed stays locked until a species is chosen (edit starts from the saved one).
  const speciesId = pickedSpecies ?? v.species_id ?? "";

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Pet" : "Add a Pet"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update your pet's details. The photo and status are managed by the clinic."
              : "Tell us about your pet — a staff member can add a photo next time you visit."}
          </DialogDescription>
        </DialogHeader>

        {isEdit && isPetError ? (
          <p className="text-sm text-rose-500 dark:text-rose-400">
            {petError?.message ?? "Failed to load pet."}
          </p>
        ) : isLoading ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
            Loading...
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className={labelClass}>Pet Name</label>
              <Input
                name="pets_name"
                placeholder="e.g. Bella"
                required
                autoComplete="off"
                defaultValue={v.pets_name ?? ""}
              />
            </div>

            {/* Species first, then Breed (locked until a species is picked) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className={labelClass}>Species</label>
                <select
                  name="species_id"
                  required
                  value={speciesId}
                  onChange={(e) => setPickedSpecies(e.target.value)}
                  className={selectClass}
                >
                  <option value="">Select</option>
                  {species?.map((s) => (
                    <option key={s.species_id} value={s.species_id}>
                      {s.species}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className={labelClass}>Breed</label>
                <BreedSelect
                  key={speciesId}
                  speciesName={species?.find((s) => String(s.species_id) === String(speciesId))?.species}
                  // Keep the saved breed only while the pet's own species is picked.
                  defaultValue={String(speciesId) === String(v.species_id) ? (v.breed ?? "") : ""}
                  disabled={!speciesId}
                  selectClassName={selectClass}
                  inputClassName="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm px-3 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className={labelClass}>Date of Birth</label>
                <Input
                  name="date_of_birth"
                  type="date"
                  required
                  max={new Date().toLocaleDateString("en-CA")} // no future birth dates
                  defaultValue={v.date_of_birth?.slice(0, 10) ?? ""}
                  className="[color-scheme:light] dark:[color-scheme:dark]"
                />
              </div>
              <div className="space-y-1.5">
                <label className={labelClass}>Weight (kg)</label>
                <Input
                  name="weight_kg"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  max="999.99"
                  placeholder="0.00"
                  required
                  defaultValue={v.weight_kg ?? ""}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                name="is_spayed_neutered"
                id="portal-is-spayed-neutered"
                value="true"
                defaultChecked={Boolean(v.is_spayed_neutered)}
                className="h-4 w-4 rounded border-slate-300 dark:border-slate-700"
              />
              <label
                htmlFor="portal-is-spayed-neutered"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Spayed / Neutered
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1.5">
                <label className={labelClass}>Gender</label>
                <select
                  name="gender_id"
                  required
                  defaultValue={v.gender_id ?? ""}
                  className={selectClass}
                >
                  <option value="">Select</option>
                  {gender?.map((g) => (
                    <option key={g.gender_id} value={g.gender_id}>
                      {g.gender}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>Temperament</label>
              <select
                name="temperament"
                defaultValue={v.temperament ?? ""}
                className={selectClass}
              >
                <option value="">Not specified</option>
                {TEMPERAMENT_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>Allergies</label>
              <textarea
                name="allergies"
                rows={2}
                placeholder="e.g. Chicken, pollen — leave blank if none known"
                defaultValue={v.allergies ?? ""}
                className={textareaClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>Medical Conditions</label>
              <textarea
                name="medical_conditions"
                rows={2}
                placeholder="Leave blank if none known"
                defaultValue={v.medical_conditions ?? ""}
                className={textareaClass}
              />
            </div>

            {error && (
              <div className="flex items-start gap-2.5 px-3.5 py-3 rounded-lg border border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400 text-xs leading-relaxed">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                <span className="flex-1">{error}</span>
              </div>
            )}

            <DialogFooter className="pt-2">
              <Button type="button" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? isEdit
                    ? "Saving..."
                    : "Adding..."
                  : isEdit
                    ? "Save Changes"
                    : "Add Pet"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

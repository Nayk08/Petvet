import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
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
import {
  fetchGcashQrCode,
  updateGcashQrCode,
  updateReservationFeePercent,
  fetchCurrentUser,
} from "@/api/http";
import { toast } from "sonner";

export default function ManageQrCodeModal({ onClose }) {
  const queryClient = useQueryClient();
  const [file, setFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const { data: qrCode, isPending } = useQuery({
    queryKey: ["GcashQrCode"],
    queryFn: ({ signal }) => fetchGcashQrCode({ signal }),
  });

  // Only an Admin may change the reservation fee (the server enforces it too).
  const { data: currentUserData } = useQuery({
    queryKey: ["currentUser"],
    queryFn: ({ signal }) => fetchCurrentUser({ signal }),
    staleTime: 1000 * 60 * 5,
  });
  const me = currentUserData?.user;
  const isAdmin =
    me?.role?.trim() === "Admin" || (me?.roles ?? []).some((r) => r?.trim() === "Admin");

  // Online reservation fee % (what clients pay by GCash to hold a booking).
  const [feeDraft, setFeeDraft] = useState(null);
  const [isSavingFee, setIsSavingFee] = useState(false);
  const [feeError, setFeeError] = useState(null);
  const savedFee = qrCode?.reservation_fee_percent ?? 10;
  const feeValue = feeDraft ?? String(savedFee);
  const feeNumber = Number(feeValue);
  const isFeeValid = Number.isInteger(feeNumber) && feeNumber >= 1 && feeNumber <= 100;

  async function saveFee() {
    if (!isFeeValid) return;
    setFeeError(null);
    setIsSavingFee(true);
    try {
      await updateReservationFeePercent(feeNumber);
      await queryClient.invalidateQueries({ queryKey: ["GcashQrCode"] });
      setFeeDraft(null);
      toast.success(`Reservation fee set to ${feeNumber}%`);
    } catch (err) {
      setFeeError(err.message || "Failed to save the reservation fee.");
    } finally {
      setIsSavingFee(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!file) return;

    setError(null);
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("qr_code_image", file);
      await updateGcashQrCode(formData);
      await queryClient.invalidateQueries({ queryKey: ["GcashQrCode"] });
      onClose();
    } catch (err) {
      setError(err.message || "Failed to update QR code.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Manage GCash QR Code</DialogTitle>
          <DialogDescription>
            Clients scan this in the portal when paying for an appointment
            remotely.
          </DialogDescription>
        </DialogHeader>

        {/* Reservation fee: % of the bill a client pays online to hold a booking */}
        <div className="space-y-1.5 pb-4 border-b border-slate-200 dark:border-slate-800">
          <label
            htmlFor="reservation-fee-percent"
            className="text-xs font-semibold tracking-wide uppercase text-slate-500 dark:text-slate-400"
          >
            Reservation Fee
          </label>
          {!isAdmin ? (
            <p className="text-sm text-slate-700 dark:text-slate-300">
              <span className="font-semibold">{savedFee}%</span> of the bill, paid online to
              confirm a booking.
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                Only an Admin can change the reservation fee.
              </span>
            </p>
          ) : (
          <>
          <div className="flex items-center gap-2">
            <div className="relative w-28">
              <input
                id="reservation-fee-percent"
                type="number"
                inputMode="numeric"
                min={1}
                max={100}
                step={1}
                value={feeValue}
                disabled={isPending}
                onChange={(e) => setFeeDraft(e.target.value)}
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm pl-3 pr-7 text-slate-900 dark:text-slate-100"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">%</span>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={saveFee}
              disabled={isPending || isSavingFee || !isFeeValid || feeNumber === Number(savedFee)}
            >
              {isSavingFee ? "Saving..." : "Save fee"}
            </Button>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {isFeeValid
              ? `Clients pay ${feeNumber}% of the bill online to confirm a booking (e.g. ₱${(1000 * feeNumber / 100).toFixed(2)} on a ₱1,000 bill); the rest is paid at the clinic. Applies to new online payments.`
              : "Enter a whole number from 1 to 100."}
          </p>
          {feeError && <p className="text-xs text-red-600 dark:text-red-400">{feeError}</p>}
          </>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex justify-center">
            {isPending ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Loading...
              </p>
            ) : qrCode?.gcash_qr_code_url ? (
              <img
                src={qrCode.gcash_qr_code_url}
                alt="Current GCash QR code"
                className="w-40 h-40 object-contain rounded-lg border border-slate-200 dark:border-slate-800"
              />
            ) : (
              <p className="text-sm text-slate-400 dark:text-slate-500 italic">
                No QR code uploaded yet.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold tracking-wide uppercase text-slate-500 dark:text-slate-400">
              {qrCode?.gcash_qr_code_url ? "Replace QR Code" : "Upload QR Code"}
            </label>
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full text-sm text-slate-600 dark:text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-slate-100 file:text-slate-700 dark:file:bg-slate-800 dark:file:text-slate-200"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2.5 px-3.5 py-3 rounded-lg border border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400 text-xs leading-relaxed">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="flex-1">{error}</span>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!file || isSubmitting}>
              {isSubmitting ? "Uploading..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

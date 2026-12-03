// Online (GCash) deposit rule: a client booking online pays at least the
// reservation fee (a % of the bill) up front; the rest is collected at the
// clinic. The % is a clinic setting (tbl_clinic_settings.
// reservation_fee_percent, migrations/021) passed in by the caller;
// DEPOSIT_PERCENT is only the default.
// All math is done in centavos so ₱0.01 rounding can't slip a short payment
// through.

export const DEPOSIT_PERCENT = 10; // default when no setting is passed
export const MIN_DEPOSIT_RATIO = DEPOSIT_PERCENT / 100; // kept for any existing imports; don't use it for math

const toCents = (v) => Math.round(Number(v) * 100);
const fromCents = (c) => c / 100;

// DEPOSIT_PERCENT% rounded UP to the centavo: ₱333.33 → ₱33.34, never ₱33.33.
// Integer multiply, then divide by 100, so ₱0.70 or ₱7.00 can't pick up
// float error and round up an extra centavo.
export function minDeposit(total, percent = DEPOSIT_PERCENT) {
  return fromCents(Math.ceil((toCents(total) * percent) / 100));
}

// null when OK, otherwise the message to show the client. The portal offers
// exactly two fixed amounts (no typed amount): the reservation fee, or the
// full bill.
export function depositError(total, amountSent, percent = DEPOSIT_PERCENT) {
  const sent = toCents(amountSent);
  if (!(Number(amountSent) > 0))
    return "Choose the reservation fee or full payment.";
  if (sent === toCents(minDeposit(total, percent)) || sent === toCents(total))
    return null;
  return `Pay either the ₱${minDeposit(total, percent).toFixed(2)} reservation fee (${percent}%) or the full ₱${Number(total).toFixed(2)}.`;
}

export function isFullAmount(total, amountSent) {
  return toCents(amountSent) === toCents(total);
}

export function balanceDue(total, paid) {
  return fromCents(toCents(total) - toCents(paid ?? 0));
}

// One online payment for a multi-item booking: either every item's
// reservation fee (each rounded like a single booking) or every item in full.
// Returns each bill's share, or { error } when the amount is neither.
export function groupDepositShares(totals, amountSent, percent = DEPOSIT_PERCENT) {
  const deposits = totals.map((t) => minDeposit(t, percent));
  const sumCents = (list) => list.reduce((s, v) => s + toCents(v), 0);
  const sent = toCents(amountSent);
  if (sent === sumCents(deposits)) return { shares: deposits, full: false };
  if (sent === sumCents(totals))
    return { shares: totals.map(Number), full: true };
  return {
    error: `Pay either the ₱${fromCents(sumCents(deposits)).toFixed(2)} reservation fee (${percent}%) or the full ₱${fromCents(sumCents(totals)).toFixed(2)}.`,
  };
}

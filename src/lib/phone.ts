/** Normalises Indonesian mobile numbers to the 62xxxxxxxxx form wa.me expects. */
export function normalizePhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (/\D/.test(digits)) return null;
  if (digits.startsWith("0")) digits = "62" + digits.slice(1);
  else if (digits.startsWith("8")) digits = "62" + digits;
  if (!digits.startsWith("628")) return null;
  if (digits.length < 10 || digits.length > 15) return null;
  return digits;
}

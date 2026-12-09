/**
 * Normalizes an Indonesian phone number to a canonical format:
 * 1. Keep digits only.
 * 2. Leading "0062" or "62" -> "0".
 * 3. Leading "8" -> "08".
 * Returns null if the resulting string has fewer than 8 digits.
 */
export function normalizePhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let digits = String(raw).replace(/\D/g, "");
  if (!digits) return null;

  if (digits.startsWith("0062")) {
    digits = "0" + digits.slice(4);
  } else if (digits.startsWith("62")) {
    digits = "0" + digits.slice(2);
  } else if (digits.startsWith("8")) {
    digits = "08" + digits.slice(1);
  }

  if (digits.length < 8) return null;
  return digits;
}

// Phone numbers are stored in one consistent format so the same guest is recognised
// whether they type "098765 43210", "+91 98765-43210" or "9876543210".

const DEFAULT_COUNTRY_CODE = '91'; // India

/** Returns the number as "+<digits>", or null if it isn't a plausible phone number. */
export function normalizePhone(input: string): string | null {
  const trimmed = input.trim();
  if (!/^[+\d\s().-]+$/.test(trimmed)) return null;

  const hasPlus = trimmed.startsWith('+');
  let digits = trimmed.replace(/\D/g, '');

  if (!hasPlus) {
    if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1); // 0 + local number
    if (digits.length === 10) digits = DEFAULT_COUNTRY_CODE + digits; // local number → add +91
  }

  if (digits.length < 7 || digits.length > 15) return null;
  return `+${digits}`;
}

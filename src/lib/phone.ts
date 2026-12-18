export function toInternationalPhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");

  if (!digits) {
    throw new Error("Phone number must contain digits.");
  }

  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

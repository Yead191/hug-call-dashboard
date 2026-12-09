export function isValidPaymentPhoneNumber(value: string): boolean {
  return /^\+?\d{10,15}$/.test(value.trim());
}

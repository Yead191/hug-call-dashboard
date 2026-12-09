const WITHDRAWAL_METHOD_PATTERN = /^[a-z0-9_-]{2,30}$/;

export function normalizeWithdrawalMethod(value: string): string {
  return value.trim().toLowerCase();
}

export function validateWithdrawalMethods(methods: string[]): string | null {
  if (methods.length < 1 || methods.length > 20) {
    return "Add between 1 and 20 withdrawal methods.";
  }
  if (methods.some((method) => !WITHDRAWAL_METHOD_PATTERN.test(method))) {
    return "Methods must be 2–30 lowercase letters, numbers, underscores or hyphens.";
  }
  if (new Set(methods).size !== methods.length) {
    return "Withdrawal methods must be unique.";
  }
  return null;
}

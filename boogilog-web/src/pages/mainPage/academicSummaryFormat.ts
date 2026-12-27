export function formatAcademicValue(value: number | null | undefined, digits = 0): string {
  return value === null || value === undefined
    ? "Not verified"
    : value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

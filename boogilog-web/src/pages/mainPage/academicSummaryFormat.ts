export function formatAcademicValue(value: number | null | undefined, digits = 0): string {
  return value === null || value === undefined
    ? "미확인"
    : value.toLocaleString("ko-KR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

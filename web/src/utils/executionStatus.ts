export function localizeExecutionStatus(
  status: string,
  labels: Record<string, string>,
): string {
  return labels[status] ?? status
}
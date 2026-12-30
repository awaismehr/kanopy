const budgetFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export function formatBudget(budget: number): string {
  return budgetFormat.format(budget);
}

/** Formats a YYYY-MM-DD date, which JavaScript reads as UTC. */
export function formatDate(date: string): string {
  return dateFormat.format(new Date(date));
}

/** Turns "on-hold" into "On hold". */
export function formatLabel(value: string): string {
  return (value[0].toUpperCase() + value.slice(1)).replaceAll("-", " ");
}

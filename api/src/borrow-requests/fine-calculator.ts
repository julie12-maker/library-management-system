const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  const msLate = returnDate.getTime() - dueDate.getTime();
  if (msLate <= 0) return 0;

  const daysLate = Math.ceil(msLate / MS_PER_DAY);
  return daysLate * ratePerDay;
}

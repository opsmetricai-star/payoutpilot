export type RoiInput = { invoices: number; minutes: number; hourly: number; errorRate: number; errorCost: number; reduction: number; planPrice: number };
/** Deterministic estimate; every assumption is user-editable. */
export function roi(i: RoiInput) {
  const hoursNow = (i.invoices * i.minutes) / 60;
  const hoursSaved = hoursNow * (i.reduction / 100);
  const labour = hoursSaved * i.hourly;
  const errors = i.invoices * (i.errorRate / 100) * i.errorCost * (i.reduction / 100);
  const monthly = labour + errors - i.planPrice;
  return { hoursSaved, labour, errors, monthly, annual: monthly * 12, multiple: i.planPrice ? (labour + errors) / i.planPrice : 0 };
}

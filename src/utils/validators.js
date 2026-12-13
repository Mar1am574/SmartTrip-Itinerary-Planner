export function validateActivity(activity) {
  const errors = {};
  if (!activity.title?.trim()) errors.title = "A title is required.";
  if (!Number.isFinite(Number(activity.duration)) || Number(activity.duration) <= 0) {
    errors.duration = "Duration must be greater than zero.";
  }
  if (!Number.isFinite(Number(activity.cost)) || Number(activity.cost) < 0) {
    errors.cost = "Cost must be zero or more.";
  }
  return errors;
}

export function validateBudget(value) {
  return Number.isFinite(Number(value)) && Number(value) >= 0;
}

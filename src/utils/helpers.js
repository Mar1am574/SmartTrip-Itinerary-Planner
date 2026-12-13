export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours ? `${hours}h ${mins}m` : `${mins}m`;
}

export function formatMoney(value, currency = "L.E.") {
  const rates = { "L.E.": 1, USD: 0.032, EUR: 0.029 };
  const converted = value * (rates[currency] || 1);
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: currency === "L.E." ? "EGP" : currency,
    maximumFractionDigits: 2,
  }).format(converted);
}

export function getDayTotals(day, activities) {
  const items = activities.filter((activity) => activity.dayId === day.id);
  return {
    duration: items.reduce((sum, item) => sum + Number(item.duration || 0), 0),
    cost: items.reduce((sum, item) => sum + Number(item.cost || 0), 0),
    count: items.length,
  };
}

export function filterActivities(activities, query, tags) {
  const normalized = query.trim().toLowerCase();
  return activities.filter((item) => {
    const matchesQuery =
      !normalized ||
      `${item.title} ${item.notes} ${item.tags.join(" ")}`.toLowerCase().includes(normalized);
    const matchesTags = tags.length === 0 || tags.some((tag) => item.tags.includes(tag));
    return matchesQuery && matchesTags;
  });
}

export function isTextInput(target) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

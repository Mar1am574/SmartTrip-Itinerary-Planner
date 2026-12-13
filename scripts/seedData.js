import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";

const categories = ["Transit", "Food", "Sightseeing", "Hotel", "Shopping"];
const places = ["Old Cairo walk", "Local breakfast", "Museum visit", "Airport transfer", "Market stop", "Hotel check-in", "Nile view", "Garden visit"];
const days = Array.from({ length: 7 }, (_, index) => ({
  id: randomUUID(), title: `Day ${index + 1}`, version: 1, lastModifiedAt: Date.now(),
}));
const activities = Array.from({ length: 525 }, (_, index) => ({
  id: randomUUID(),
  dayId: days[index % days.length].id,
  title: `${places[index % places.length]} ${Math.floor(index / places.length) + 1}`,
  notes: "Seeded sample activity for testing itinerary performance.",
  duration: 30 + (index % 6) * 15,
  cost: 50 + (index % 20) * 25,
  tags: [categories[index % categories.length]],
  version: 1,
  lastModifiedAt: Date.now(),
}));
const state = { hydrated: true, budget: 25000, days, activities, queue: [], syncError: null };
writeFileSync("seed-data.json", JSON.stringify(state, null, 2));
console.log("Created seed-data.json with 525 activities. Import it in DevTools or replace localStorage key smart-trip-planner-state.");

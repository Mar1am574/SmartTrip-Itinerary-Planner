import { useMemo } from "react";
import DayColumn from "./DayColumn";
import { filterActivities } from "../utils/helpers";

export default function ItineraryBoard({
  days,
  activities,
  query,
  tags,
  ...handlers
}) {
  const filtered = useMemo(
    () => filterActivities(activities, query, tags),
    [activities, query, tags]
  );

  return (
    <main className="board" aria-label="Trip itinerary">
      {days.map((day) => (
        <DayColumn
          key={day.id}
          day={day}
          activities={filtered.filter((item) => item.dayId === day.id)}
          currency={handlers.currency}
          {...handlers}
        />
      ))}

      {days.length === 0 && (
        <div className="empty-state">
          <h2>Your itinerary is ready for a first day</h2>
          <p>Add a day to start arranging your trip.</p>
          <button
            className="primary"
            onClick={handlers.onAddDay}
          >
            Add your first day
          </button>
        </div>
      )}

      {filtered.length === 0 && activities.length > 0 && (
        <p className="no-results">
          No activities match these filters. Try clearing your search or tags.
        </p>
      )}
    </main>
  );
}

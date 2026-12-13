import { useMemo, useState } from "react";
import ActivityCard from "./ActivityCard";
import InlineEditor from "./InlineEditor";
import {
  formatDuration,
  formatMoney,
  getDayTotals,
} from "../utils/helpers";

export default function DayColumn({
  day,
  activities,
  currency,
  onEditDay,
  onArchive,
  onAdd,
  onEditActivity,
  onDeleteActivity,
  onMove,
  onView,
  onDrop,
}) {
  const [editing, setEditing] = useState(false);

  const totals = useMemo(
    () => getDayTotals(day, activities),
    [day, activities]
  );

  return (
    <section
      className="day-column"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        onDrop(event.dataTransfer.getData("text/plain"), day.id);
      }}
    >
      <header className="day-header">
        <div>
          {editing ? (
            <InlineEditor
              value={day.title}
              onSave={(value) => {
                onEditDay({ ...day, title: value });
                setEditing(false);
              }}
              onCancel={() => setEditing(false)}
            />
          ) : (
            <div className="day-title-row">
              <h2>{day.title}</h2>
              <button
                className="icon-button"
                aria-label={`Rename ${day.title}`}
                onClick={() => setEditing(true)}
              >
                ✎
              </button>
            </div>
          )}

          <p>
            {totals.count} activities · {formatDuration(totals.duration)} ·{" "}
            {formatMoney(totals.cost, currency)}
          </p>

          {totals.duration > 720 && (
            <span className="warning" role="status">
              ⚠ Overpacked Day
            </span>
          )}
        </div>

        <button
          className="icon-button"
          aria-label={`Archive ${day.title}`}
          onClick={() => onArchive(day)}
        >
          ⋯
        </button>
      </header>

      <div className="activity-list">
        {activities.map((activity) => (
          <ActivityCard
            key={activity.id}
            activity={activity}
            currency={currency}
            onEdit={onEditActivity}
            onDelete={onDeleteActivity}
            onMove={onMove}
            onView={onView}
          />
        ))}

        {activities.length === 0 && (
          <div className="empty-card">
            No activities yet. Add your first stop.
          </div>
        )}
      </div>

      <button
        className="add-activity"
        onClick={() => onAdd(day.id)}
      >
        ＋ Add activity
      </button>
    </section>
  );
}

import { memo } from "react";
import { formatDuration, formatMoney } from "../utils/helpers";

function ActivityCard({
  activity,
  currency,
  onEdit,
  onDelete,
  onMove,
  onView,
}) {
  return (
    <article
      className="activity-card"
      draggable
      onDragStart={(event) =>
        event.dataTransfer.setData("text/plain", activity.id)
      }
      tabIndex="0"
      aria-label={`${activity.title}, ${formatDuration(
        Number(activity.duration)
      )}`}
    >
      <div className="card-top">
        <span className="category">
          {activity.tags[0] || "Activity"}
        </span>

        <button
          className="icon-button"
          aria-label={`View ${activity.title}`}
          onClick={() => onView(activity)}
        >
          View
        </button>
      </div>

      <button
        className="card-title"
        onClick={() => onView(activity)}
      >
        {activity.title}
      </button>

      <p>{activity.notes || "No notes added."}</p>

      <div className="card-meta">
        <span>◷ {formatDuration(Number(activity.duration))}</span>
        <span>{formatMoney(Number(activity.cost), currency)}</span>
      </div>

      <div className="card-actions">
        <button onClick={() => onEdit(activity)}>Edit</button>

        <button onClick={() => onDelete(activity)}>Delete</button>

        <label className="move-label">
          Move

          <select
            aria-label={`Move ${activity.title}`}
            value={activity.dayId}
            onChange={(event) =>
              onMove(activity.id, event.target.value)
            }
          >
            <option value={activity.dayId}>This day</option>
          </select>
        </label>
      </div>
    </article>
  );
}

export default memo(ActivityCard);

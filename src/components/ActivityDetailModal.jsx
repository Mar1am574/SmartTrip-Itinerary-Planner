import { useEffect, useRef, useState } from "react";
import { validateActivity } from "../utils/validators";

export default function ActivityDetailModal({
  open,
  activity,
  days,
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(
    activity || {
      title: "",
      notes: "",
      duration: 60,
      cost: 0,
      tags: ["Sightseeing"],
      dayId: days[0]?.id,
    }
  );

  const [errors, setErrors] = useState({});
  const first = useRef(null);

  useEffect(() => {
    if (activity) {
      setForm(activity);
    } else {
      setForm({
        title: "",
        notes: "",
        duration: 60,
        cost: 0,
        tags: ["Sightseeing"],
        dayId: days[0]?.id,
      });
    }
  }, [activity, days]);

  useEffect(() => {
    if (!open) return undefined;

    first.current?.focus();

    const handler = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handler);

    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  const update = (key, value) =>
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

  const submit = (event) => {
    event.preventDefault();

    const nextErrors = validateActivity(form);
    setErrors(nextErrors);

    if (!Object.keys(nextErrors).length) {
      onSave({
        ...form,
        duration: Number(form.duration),
        cost: Number(form.cost),
        tags: form.tags,
      });
    }
  };

  return (
    <div className="modal-backdrop">
      <section
        className="modal wide-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-title"
      >
        <div className="modal-heading">
          <h2 id="activity-title">
            {activity ? "Edit activity" : "Add activity"}
          </h2>

          <button aria-label="Close dialog" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={submit} className="activity-form">
          <label>
            Title

            <input
              ref={first}
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              aria-invalid={!!errors.title}
            />

            {errors.title && <small>{errors.title}</small>}
          </label>

          <label>
            Notes / Description

            <textarea
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              rows="3"
            />
          </label>

          <div className="form-grid">
            <label>
              Duration (minutes)

              <input
                type="number"
                min="1"
                value={form.duration}
                onChange={(e) => update("duration", e.target.value)}
              />

              {errors.duration && <small>{errors.duration}</small>}
            </label>

            <label>
              Estimated cost

              <input
                type="number"
                min="0"
                step="0.01"
                value={form.cost}
                onChange={(e) => update("cost", e.target.value)}
              />

              {errors.cost && <small>{errors.cost}</small>}
            </label>
          </div>

          <label>
            Day

            <select
              value={form.dayId || days[0]?.id}
              onChange={(e) => update("dayId", e.target.value)}
            >
              {days.map((day) => (
                <option key={day.id} value={day.id}>
                  {day.title}
                </option>
              ))}
            </select>
          </label>

          <label>
            Category tags

            <select
              value={form.tags[0] || "Sightseeing"}
              onChange={(e) => update("tags", [e.target.value])}
            >
              {[
                "Transit",
                "Food",
                "Sightseeing",
                "Hotel",
                "Shopping",
                "Other",
              ].map((tag) => (
                <option key={tag}>{tag}</option>
              ))}
            </select>
          </label>

          <div className="modal-actions">
            <button type="button" onClick={onClose}>
              Cancel
            </button>

            <button className="primary" type="submit">
              Save activity
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

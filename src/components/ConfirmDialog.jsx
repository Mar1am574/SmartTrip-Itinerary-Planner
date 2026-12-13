import { useEffect, useRef } from "react";

export default function ConfirmDialog({
  open,
  title,
  message,
  onConfirm,
  onCancel,
}) {
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const previous = document.activeElement;

    ref.current?.focus();

    const key = (event) => {
      if (event.key === "Escape") onCancel();

      if (event.key === "Tab") {
        event.preventDefault();
        ref.current?.focus();
      }
    };

    document.addEventListener("keydown", key);

    return () => {
      document.removeEventListener("keydown", key);
      previous?.focus?.();
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="modal-backdrop">
      <section
        className="modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        tabIndex="-1"
        ref={ref}
      >
        <h2 id="confirm-title">{title}</h2>

        <p>{message}</p>

        <div className="modal-actions">
          <button onClick={onCancel}>
            Cancel
          </button>

          <button className="danger" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </section>
    </div>
  );
}

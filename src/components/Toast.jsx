export default function Toast({ message, onClose }) {
  if (!message) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="toast"
    >
      <span>{message}</span>

      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={onClose}
      >
        Close
      </button>
    </div>
  );
}

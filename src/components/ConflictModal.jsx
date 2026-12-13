import { useEffect, useRef } from "react";

export default function ConflictModal({
  conflict,
  onKeep,
  onUseServer,
  onClose,
}) {
  const ref = useRef(null);

  useEffect(() => {
    if (conflict) {
      ref.current?.focus();
    }
  }, [conflict]);

  if (!conflict) return null;

  return (
    <div className="modal-backdrop">
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="conflict-title"
        tabIndex="-1"
        ref={ref}
      >
        <h2 id="conflict-title">
          This activity changed elsewhere
        </h2>

        <p>
          Compare your local draft with the server copy before continuing.
        </p>

        <div className="comparison">
          <div>
            <strong>Your version</strong>
            <pre>
              {JSON.stringify(conflict.local, null, 2)}
            </pre>
          </div>

          <div>
            <strong>Server version</strong>
            <pre>
              {JSON.stringify(conflict.server, null, 2)}
            </pre>
          </div>
        </div>

        <div className="modal-actions">
          <button onClick={onClose}>
            Cancel
          </button>

          <button onClick={onUseServer}>
            Use Server Version
          </button>

          <button className="primary" onClick={onKeep}>
            Keep My Version
          </button>
        </div>
      </section>
    </div>
  );
}

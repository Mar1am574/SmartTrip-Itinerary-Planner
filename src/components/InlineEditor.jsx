import { useState } from "react";

export default function InlineEditor({ value, onSave, onCancel }) {
  const [text, setText] = useState(value);

  return (
    <form
      className="inline-editor"
      onSubmit={(event) => {
        event.preventDefault();

        if (text.trim()) {
          onSave(text.trim());
        }
      }}
    >
      <input
        autoFocus
        aria-label="Edit day name"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />

      <button type="submit">Save</button>

      <button type="button" onClick={onCancel}>
        Cancel
      </button>
    </form>
  );
}

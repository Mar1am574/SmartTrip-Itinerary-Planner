const TAGS = [
  "Transit",
  "Food",
  "Sightseeing",
  "Hotel",
  "Shopping",
  "Other"
];

export default function Toolbar({
  query,
  onQueryChange,
  tags,
  onTagsChange,
  onAddDay,
  onUndo,
  onRedo,
  onQuickAdd
}) {
  const toggle = (tag) =>
    onTagsChange(
      tags.includes(tag)
        ? tags.filter((item) => item !== tag)
        : [...tags, tag]
    );

  return (
    <div className="toolbar">
      <div className="toolbar-top">
        <label className="search-box">
          <span>Search</span>

          <input
            aria-label="Search activities"
            placeholder="Search places, notes, or tags..."
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
          />
        </label>

        <div className="toolbar-actions">
          <button onClick={onUndo}>Undo</button>

          <button onClick={onRedo}>Redo</button>

          <button onClick={onQuickAdd}>Quick add</button>

          <button className="primary" onClick={onAddDay}>
            Add day
          </button>
        </div>
      </div>

      <div className="filter-row">
        <span>FILTER BY</span>

        {TAGS.map((tag) => (
          <button
            key={tag}
            className={tags.includes(tag) ? "tag active" : "tag"}
            aria-pressed={tags.includes(tag)}
            onClick={() => toggle(tag)}
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}

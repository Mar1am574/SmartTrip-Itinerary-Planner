import { formatMoney } from "../utils/helpers";

export default function Header({
  totalCost,
  budget,
  activityCount,
  currency,
  onBudgetChange,
  theme,
  onThemeChange,
  onCurrencyChange
}) {
  return (
    <header className="app-header">
      <div>
        <div className="eyebrow">YOUR NEXT ADVENTURE</div>
        <h1>Smart Trip Planner</h1>
        <p>Plan every stop. Keep your trip on track.</p>
      </div>

      <div className="header-controls">
        <label className="budget-label">
          Trip budget
          <input
            aria-label="Trip budget"
            type="number"
            min="0"
            value={budget}
            onChange={(e) => onBudgetChange(e.target.value)}
          />
        </label>

        <label className="select-label">
          Currency
          <select
            aria-label="Display currency"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value)}
          >
            <option>L.E.</option>
            <option>USD</option>
            <option>EUR</option>
          </select>
        </label>

        <button onClick={onThemeChange} aria-label="Toggle color theme">
          {theme === "light" ? "Dark Mode" : "Light Mode"}
        </button>
      </div>

      <div className="trip-stats">
        <div>
          <span>Estimated spend</span>
          <strong>{formatMoney(totalCost, currency)}</strong>
        </div>

        <div>
          <span>Budget remaining</span>
          <strong className={totalCost > budget ? "over-budget" : ""}>
            {formatMoney(budget - totalCost, currency)}
          </strong>
        </div>

        <div>
          <span>Activities</span>
          <strong>{activityCount}</strong>
        </div>
      </div>
    </header>
  );
}

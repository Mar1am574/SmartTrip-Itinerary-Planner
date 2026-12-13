const STORAGE_KEY = "smart-trip-planner-state";

export async function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export async function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export async function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}

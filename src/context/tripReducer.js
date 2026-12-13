export function tripReducer(state, action) {
  switch (action.type) {
    case "HYDRATE":
      return { ...action.payload, hydrated: true };
    case "ADD_DAY":
      return { ...state, days: [...state.days, action.day] };
    case "UPDATE_DAY":
      return {
        ...state,
        days: state.days.map((day) =>
          day.id === action.day.id
            ? { ...day, ...action.day, version: (day.version || 0) + 1, lastModifiedAt: Date.now() }
            : day,
        ),
      };
    case "ARCHIVE_DAY":
      return { ...state, days: state.days.filter((day) => day.id !== action.id) };
    case "ADD_ACTIVITY":
      return { ...state, activities: [...state.activities, action.activity] };
    case "UPDATE_ACTIVITY":
      return {
        ...state,
        activities: state.activities.map((item) =>
          item.id === action.activity.id
            ? {
                ...item,
                ...action.activity,
                version: (item.version || 0) + 1,
                lastModifiedAt: Date.now(),
              }
            : item,
        ),
      };
    case "DELETE_ACTIVITY":
      return { ...state, activities: state.activities.filter((item) => item.id !== action.id) };
    case "MOVE_ACTIVITY":
      return {
        ...state,
        activities: state.activities.map((item) =>
          item.id === action.id
            ? { ...item, dayId: action.dayId, version: (item.version || 0) + 1, lastModifiedAt: Date.now() }
            : item,
        ),
      };
    case "SET_BUDGET":
      return { ...state, budget: Number(action.value) };
    case "SET_QUEUE":
      return { ...state, queue: action.queue };
    case "SET_SYNC_ERROR":
      return { ...state, syncError: action.error };
    case "RESTORE":
      return { ...action.state, hydrated: true };
    default:
      return state;
  }
}

export function createInitialState() {
  const now = Date.now();
  const dayId = crypto.randomUUID();
  return {
    hydrated: false,
    budget: 5000,
    days: [{ id: dayId, title: "Day 1 · Arrival", version: 1, lastModifiedAt: now }],
    activities: [
      { id: crypto.randomUUID(), dayId, title: "Visit the Egyptian Museum", notes: "Explore the main collection.", duration: 120, cost: 450, tags: ["Sightseeing"], version: 1, lastModifiedAt: now },
      { id: crypto.randomUUID(), dayId, title: "Lunch downtown", notes: "Try a local restaurant.", duration: 75, cost: 250, tags: ["Food"], version: 1, lastModifiedAt: now },
    ],
    queue: [],
    syncError: null,
  };
}

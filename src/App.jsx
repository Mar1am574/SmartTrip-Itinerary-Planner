import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useTrip } from "./context/TripProvider";
import Header from "./components/Header";
import Toolbar from "./components/Toolbar";
import ItineraryBoard from "./components/ItineraryBoard";
import ConfirmDialog from "./components/ConfirmDialog";
import Toast from "./components/Toast";
import { isTextInput } from "./utils/helpers";

const ActivityDetailModal = lazy(() => import("./components/ActivityDetailModal"));
const ConflictModal = lazy(() => import("./components/ConflictModal"));

export default function App() {
  const { state, dispatch, commit, undo, redo } = useTrip();

  const [query, setQuery] = useState(
    () => new URLSearchParams(window.location.search).get("q") || ""
  );

  const [tags, setTags] = useState(
    () => new URLSearchParams(window.location.search).getAll("tag")
  );

  const [currency, setCurrency] = useState("L.E.");

  // Restore the previously selected theme
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("smart-trip-theme") || "light";
  });

  const [modal, setModal] = useState({
    open: false,
    activity: null,
    dayId: null,
  });

  const [viewActivity, setViewActivity] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [conflict, setConflict] = useState(null);
  const [toast, setToast] = useState("");
  const [dragging, setDragging] = useState(false);

  const totalCost = useMemo(
    () =>
      state.activities.reduce(
        (sum, item) => sum + Number(item.cost || 0),
        0
      ),
    [state.activities]
  );

  const filteredCount = state.activities.length;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (query) {
      params.set("q", query);
    } else {
      params.delete("q");
    }

    params.delete("tag");

    tags.forEach((tag) => params.append("tag", tag));

    const next = `${window.location.pathname}${
      params.toString() ? `?${params}` : ""
    }`;

    window.history.replaceState({}, "", next);
  }, [query, tags]);

  // Apply and save the selected theme
  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      theme === "dark"
    );

    localStorage.setItem("smart-trip-theme", theme);
  }, [theme]);

  useEffect(() => {
    const handler = (event) => {
      if (isTextInput(event.target)) return;

      const key = event.key.toLowerCase();

      if ((event.ctrlKey || event.metaKey) && key === "z") {
        event.preventDefault();
        undo();
      }

      if ((event.ctrlKey || event.metaKey) && key === "y") {
        event.preventDefault();
        redo();
      }

      if ((event.ctrlKey || event.metaKey) && key === "n") {
        event.preventDefault();
        openNew();
      }
    };

    window.addEventListener("keydown", handler);

    return () => window.removeEventListener("keydown", handler);
  });

  useEffect(() => {
    const handler = (event) => setConflict(event.detail);

    window.addEventListener("trip-conflict", handler);

    return () => window.removeEventListener("trip-conflict", handler);
  }, []);

  const syncQueue = useCallback(async () => {
    if (!navigator.onLine || !state.queue.length) return;

    for (const mutation of state.queue) {
      try {
        const response = await fetch("/api/mutations", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(mutation),
        });

        if (!response.ok) break;

        dispatch({
          type: "SET_QUEUE",
          queue: state.queue.filter(
            (item) => item.id !== mutation.id
          ),
        });
      } catch {
        break;
      }
    }
  }, [dispatch, state.queue]);

  useEffect(() => {
    window.addEventListener("online", syncQueue);

    const timer = window.setInterval(syncQueue, 45000);

    return () => {
      window.removeEventListener("online", syncQueue);
      window.clearInterval(timer);
    };
  }, [syncQueue]);

  useEffect(() => {
    if (state.syncError) {
      setToast(state.syncError);
    }
  }, [state.syncError]);

  function openNew(dayId) {
    setModal({
      open: true,
      activity: null,
      dayId,
    });
  }

  const saveActivity = (activity) => {
    if (modal.activity) {
      commit(
        { type: "UPDATE_ACTIVITY", activity },
        activity
      );
    } else {
      const created = {
        ...activity,
        id: crypto.randomUUID(),
        version: 1,
        lastModifiedAt: Date.now(),
      };

      commit(
        { type: "ADD_ACTIVITY", activity: created },
        created
      );
    }

    setModal({
      open: false,
      activity: null,
      dayId: null,
    });
  };

  const editActivity = (activity) => {
    setModal({
      open: true,
      activity,
      dayId: activity.dayId,
    });
  };

  const addDay = () => {
    const day = {
      id: crypto.randomUUID(),
      title: `Day ${state.days.length + 1}`,
      version: 1,
      lastModifiedAt: Date.now(),
    };

    commit({ type: "ADD_DAY", day }, day);
  };

  const moveActivity = (id, dayId) => {
    commit(
      { type: "MOVE_ACTIVITY", id, dayId },
      { id, dayId }
    );
  };

  const archiveDay = (day) => {
    setDeleteTarget({
      type: "day",
      item: day,
    });
  };

  const confirmDelete = () => {
    if (deleteTarget?.type === "activity") {
      commit(
        {
          type: "DELETE_ACTIVITY",
          id: deleteTarget.item.id,
        },
        deleteTarget.item
      );
    }

    if (deleteTarget?.type === "day") {
      state.activities
        .filter((item) => item.dayId === deleteTarget.item.id)
        .forEach((item) =>
          commit(
            {
              type: "DELETE_ACTIVITY",
              id: item.id,
            },
            item
          )
        );

      commit(
        {
          type: "ARCHIVE_DAY",
          id: deleteTarget.item.id,
        },
        deleteTarget.item
      );
    }

    setDeleteTarget(null);
  };

  const boardHandlers = {
    currency,

    onEditDay: (day) =>
      commit({ type: "UPDATE_DAY", day }, day),

    onArchive: archiveDay,
    onAdd: openNew,
    onEditActivity: editActivity,

    onDeleteActivity: (activity) =>
      setDeleteTarget({
        type: "activity",
        item: activity,
      }),

    onMove: moveActivity,
    onView: setViewActivity,

    onDrop: (id, dayId) =>
      moveActivity(id, dayId),

    onAddDay: addDay,
  };

  if (!state.hydrated) {
    return (
      <div className="loading-shell">
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-toolbar" />

        <div className="skeleton-grid">
          <div className="skeleton" />
          <div className="skeleton" />
        </div>

        <p>Loading your saved itinerary…</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Header
        totalCost={totalCost}
        budget={state.budget}
        activityCount={filteredCount}
        currency={currency}
        onBudgetChange={(value) =>
          dispatch({
            type: "SET_BUDGET",
            value,
          })
        }
        theme={theme}
        onThemeChange={() =>
          setTheme((current) =>
            current === "light" ? "dark" : "light"
          )
        }
        onCurrencyChange={setCurrency}
      />

      <Toolbar
        query={query}
        onQueryChange={setQuery}
        tags={tags}
        onTagsChange={setTags}
        onAddDay={addDay}
        onUndo={undo}
        onRedo={redo}
        onQuickAdd={() => openNew(state.days[0]?.id)}
      />

      <ItineraryBoard
        days={state.days}
        activities={state.activities}
        query={query}
        tags={tags}
        {...boardHandlers}
      />

      <footer className="app-footer">
        <span>
          {navigator.onLine
            ? "● Online · changes sync automatically"
            : "○ Offline · changes are saved on this device"}
        </span>

        <span>
          Drag cards to move them between days · Ctrl/⌘ + N to add
        </span>
      </footer>

      <Suspense
        fallback={
          <div className="modal-backdrop">
            <div className="modal">Loading dialog…</div>
          </div>
        }
      >
        <ActivityDetailModal
          open={modal.open}
          activity={modal.activity}
          days={state.days}
          onSave={saveActivity}
          onClose={() =>
            setModal({
              open: false,
              activity: null,
              dayId: null,
            })
          }
        />

        <ConflictModal
          conflict={conflict}
          onKeep={() => setConflict(null)}
          onUseServer={() => {
            setConflict(null);
            setToast(
              "Server version selected. Refresh to load the latest server copy."
            );
          }}
          onClose={() => setConflict(null)}
        />
      </Suspense>

      {viewActivity && (
        <div className="modal-backdrop">
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-title"
          >
            <div className="modal-heading">
              <h2 id="detail-title">
                {viewActivity.title}
              </h2>

              <button
                onClick={() => setViewActivity(null)}
                aria-label="Close details"
              >
                ×
              </button>
            </div>

            <p>{viewActivity.notes}</p>

            <p>
              {viewActivity.duration} minutes ·{" "}
              {viewActivity.cost} L.E.
            </p>

            <button
              onClick={() => {
                setViewActivity(null);
                editActivity(viewActivity);
              }}
            >
              Edit activity
            </button>
          </section>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={
          deleteTarget?.type === "day"
            ? "Archive this day?"
            : "Delete this activity?"
        }
        message="This action cannot be undone from the current view."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      <Toast
        message={toast}
        onClose={() => setToast("")}
      />
    </div>
  );
}


import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";

import { createInitialState, tripReducer } from "./tripReducer";
import { loadState, saveState } from "../services/storage";
import { saveMutation } from "../services/api";
import seedData from "../../public/seed-data.json";

const TripContext = createContext(null);

export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(
    tripReducer,
    undefined,
    createInitialState
  );

  const history = useRef({ past: [], future: [] });
  const stateRef = useRef(state);

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const saved = await loadState();

        const isOriginalStarterData =
          saved &&
          Array.isArray(saved.activities) &&
          saved.activities.length <= 2 &&
          saved.activities.some(
            (item) => item.title === "Visit the Egyptian Museum"
          ) &&
          saved.activities.some(
            (item) => item.title === "Lunch downtown"
          );

        if (!saved || isOriginalStarterData) {
          const seededState = {
            ...seedData,
            hydrated: true,
            seedVersion: 2,
          };

          if (!active) return;

          await saveState(seededState);

          if (!active) return;

          dispatch({
            type: "HYDRATE",
            payload: seededState,
          });

          return;
        }

        if (!active) return;

        dispatch({
          type: "HYDRATE",
          payload: {
            ...saved,
            hydrated: true,
          },
        });
      } catch (error) {
        console.error("Failed to initialize trip data:", error);

        if (!active) return;

        dispatch({
          type: "HYDRATE",
          payload: {
            ...seedData,
            hydrated: true,
            seedVersion: 2,
          },
        });
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    stateRef.current = state;

    if (state.hydrated) {
      saveState(state).catch(console.error);
    }
  }, [state]);

  const commit = useCallback(async (action, entity) => {
    const before = stateRef.current;

    history.current.past.push(before);
    history.current.future = [];

    dispatch(action);

    const mutation = {
      id: crypto.randomUUID(),
      action,
      entity,
      createdAt: Date.now(),
    };

    const queue = [...(before.queue || []), mutation];

    dispatch({
      type: "SET_QUEUE",
      queue,
    });

    if (!navigator.onLine) return;

    try {
      await saveMutation(mutation);

      dispatch({
        type: "SET_QUEUE",
        queue: queue.filter(
          (item) => item.id !== mutation.id
        ),
      });

      dispatch({
        type: "SET_SYNC_ERROR",
        error: null,
      });
    } catch (error) {
      if (error.status === 500) {
        dispatch({
          type: "RESTORE",
          state: before,
        });

        dispatch({
          type: "SET_SYNC_ERROR",
          error:
            "The server could not save this change. Your change was rolled back.",
        });
      } else if (error.status === 409) {
        window.dispatchEvent(
          new CustomEvent("trip-conflict", {
            detail: {
              local: entity,
              server: error.serverVersion,
            },
          })
        );
      }
    }
  }, []);

  const undo = useCallback(() => {
    const previous = history.current.past.pop();

    if (!previous) return;

    history.current.future.push(stateRef.current);

    dispatch({
      type: "RESTORE",
      state: previous,
    });
  }, []);

  const redo = useCallback(() => {
    const next = history.current.future.pop();

    if (!next) return;

    history.current.past.push(stateRef.current);

    dispatch({
      type: "RESTORE",
      state: next,
    });
  }, []);

  const value = useMemo(
    () => ({
      state,
      dispatch,
      commit,
      undo,
      redo,
    }),
    [state, commit, undo, redo]
  );

  return (
    <TripContext.Provider value={value}>
      {children}
    </TripContext.Provider>
  );
}

export function useTrip() {
  const value = useContext(TripContext);

  if (!value) {
    throw new Error(
      "useTrip must be used inside TripProvider"
    );
  }

  return value;
}

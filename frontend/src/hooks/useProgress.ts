import { useCallback, useEffect, useState } from "react";
import type { ModuleCategory } from "../types/content";

type ProgressState = Record<string, boolean>;

const STORAGE_KEY = "rust-lesson-progress";
const INITIAL_STATE: ProgressState = {};

function loadState(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ProgressState) : INITIAL_STATE;
  } catch (err) {
    console.warn("Failed to parse progress from storage", err);
    return INITIAL_STATE;
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(() =>
    typeof window !== "undefined" ? loadState() : INITIAL_STATE
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (err) {
      console.warn("Failed to persist progress", err);
    }
  }, [progress]);

  const markCompleted = useCallback((category: ModuleCategory, moduleId: string) => {
    setProgress((prev) => ({ ...prev, [`${category}:${moduleId}`]: true }));
  }, []);

  const resetProgress = useCallback(() => setProgress(INITIAL_STATE), []);

  const isCompleted = useCallback(
    (category: ModuleCategory, moduleId: string) =>
      !!progress[`${category}:${moduleId}`],
    [progress]
  );

  return { progress, isCompleted, markCompleted, resetProgress };
}

import type { Catalog, ModuleCategory } from "../types/content";

type ProgressState = Record<string, boolean>;

interface DashboardProps {
  catalog: Catalog;
  progress: ProgressState;
  onReset: () => void;
}

const CATEGORY_LABELS: Record<ModuleCategory, string> = {
  lessons: "Lessons",
  practice: "Practice",
  projects: "Projects",
};

export function Dashboard({ catalog, progress, onReset }: DashboardProps) {
  const counters = (Object.keys(CATEGORY_LABELS) as ModuleCategory[]).map((category) => {
    const items = catalog[category];
    const completed = items.filter((item) => progress[`${category}:${item.id}`]).length;
    return {
      category,
      total: items.length,
      completed,
    };
  });

  const totalCompleted = counters.reduce((sum, c) => sum + c.completed, 0);
  const totalItems = counters.reduce((sum, c) => sum + c.total, 0);

  return (
    <section className="dashboard">
      <header>
        <h3>Progress</h3>
        <button type="button" className="tertiary" onClick={onReset}>
          Reset progress
        </button>
      </header>
      <p>
        Completed {totalCompleted} of {totalItems} activities.
      </p>
      <ul>
        {counters.map((counter) => (
          <li key={counter.category}>
            <strong>{CATEGORY_LABELS[counter.category]}:</strong> {counter.completed} / {counter.total}
          </li>
        ))}
      </ul>
    </section>
  );
}

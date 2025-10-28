import type { Catalog, ModuleCategory } from "../types/content";

interface SidebarProps {
  catalog: Catalog;
  selectedCategory: ModuleCategory;
  selectedId: string | null;
  onSelect: (category: ModuleCategory, id: string) => void;
  isCompleted: (category: ModuleCategory, id: string) => boolean;
}

const CATEGORY_LABELS: Record<ModuleCategory, string> = {
  lessons: "Lessons",
  practice: "Practice",
  projects: "Projects",
};

const CATEGORY_KEYS: ModuleCategory[] = ["lessons", "practice", "projects"];

export function Sidebar({
  catalog,
  selectedCategory,
  selectedId,
  onSelect,
  isCompleted,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <h1>Rust Studio</h1>
        <p>Hands-on lessons with AI coaching</p>
      </div>
      {CATEGORY_KEYS.map((category) => {
        const entries = catalog[category];
        return (
          <div className="sidebar__section" key={category}>
            <h2>{CATEGORY_LABELS[category]}</h2>
            <ul>
              {entries.map((item) => {
                const active = selectedCategory === category && selectedId === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={active ? "sidebar__item sidebar__item--active" : "sidebar__item"}
                      onClick={() => onSelect(category, item.id)}
                    >
                      <span>{item.title}</span>
                      {isCompleted(category, item.id) && <span className="sidebar__badge">Done</span>}
                    </button>
                    <p className="sidebar__summary">{item.summary}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </aside>
  );
}

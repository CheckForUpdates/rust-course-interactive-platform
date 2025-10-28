import { useEffect, useMemo, useState } from "react";
import "./App.css";
import { Dashboard } from "./components/Dashboard";
import { ModuleDetail } from "./components/ModuleDetail";
import { OverviewPanel } from "./components/OverviewPanel";
import { Sidebar } from "./components/Sidebar";
import { useCatalog } from "./hooks/useCatalog";
import { useProgress } from "./hooks/useProgress";
import type {
  Catalog,
  LessonModule,
  ModuleCategory,
  PracticeModule,
  ProjectModule,
} from "./types/content";

function getModule(
  catalog: Catalog,
  category: ModuleCategory,
  id: string
): LessonModule | PracticeModule | ProjectModule | null {
  const entry = catalog[category].find((item) => item.id === id);
  return entry ?? null;
}

const DEFAULT_CATEGORY: ModuleCategory = "lessons";

function App() {
  const { catalog, loading, error } = useCatalog();
  const { progress, isCompleted, markCompleted, resetProgress } = useProgress();
  const [selectedCategory, setSelectedCategory] = useState<ModuleCategory>(DEFAULT_CATEGORY);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (!catalog) {
      return;
    }

    if (!selectedId) {
      const fallback = catalog[selectedCategory][0]?.id;
      if (fallback) {
        setSelectedId(fallback);
      }
    }
  }, [catalog, selectedCategory, selectedId]);

  const selectedModule = useMemo(() => {
    if (!catalog || !selectedId) {
      return null;
    }
    return getModule(catalog, selectedCategory, selectedId);
  }, [catalog, selectedCategory, selectedId]);

  const handleSelect = (category: ModuleCategory, id: string) => {
    setSelectedCategory(category);
    setSelectedId(id);
  };

  const handleMarkCompleted = () => {
    if (!selectedId) {
      return;
    }
    markCompleted(selectedCategory, selectedId);
  };

  if (loading) {
    return <p className="loading">Loading curriculum…</p>;
  }

  if (error) {
    return <p className="error">Failed to load curriculum: {error}</p>;
  }

  if (!catalog) {
    return <p className="error">No curriculum data found.</p>;
  }

  return (
    <div className="layout">
      <Sidebar
        catalog={catalog}
        selectedCategory={selectedCategory}
        selectedId={selectedId}
        onSelect={handleSelect}
        isCompleted={isCompleted}
      />
      <main className="main">
        <OverviewPanel overview={catalog.overview} />
        <Dashboard catalog={catalog} progress={progress} onReset={resetProgress} />
        {selectedModule ? (
          <ModuleDetail
            category={selectedCategory}
            module={selectedModule}
            onMarkCompleted={handleMarkCompleted}
          />
        ) : (
          <section className="module">
            <p>Select a lesson or exercise to get started.</p>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;

import type { CatalogOverview } from "../types/content";

interface OverviewPanelProps {
  overview: CatalogOverview;
}

export function OverviewPanel({ overview }: OverviewPanelProps) {
  return (
    <section className="overview">
      <h2>{overview.title}</h2>
      <p>{overview.intro}</p>
      <ul>
        {overview.keyPoints.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </section>
  );
}

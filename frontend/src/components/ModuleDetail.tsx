import type {
  AIContext,
  LessonModule,
  ModuleCategory,
  PracticeModule,
  ProjectModule,
} from "../types/content";
import { ExercisePanel } from "./ExercisePanel";

interface ModuleDetailProps {
  category: ModuleCategory;
  module: LessonModule | PracticeModule | ProjectModule;
  onMarkCompleted: () => void;
}

function renderExample(example?: string) {
  if (!example) {
    return null;
  }
  return (
    <section className="module__section">
      <h3>Example</h3>
      <pre className="code-block">{example}</pre>
    </section>
  );
}

function renderConcept(concept?: string) {
  if (!concept) {
    return null;
  }
  return (
    <section className="module__section">
      <h3>Concept</h3>
      <p>{concept}</p>
    </section>
  );
}

export function ModuleDetail({ category, module, onMarkCompleted }: ModuleDetailProps) {
  const aiContext: AIContext | undefined = module.aiContext;

  const exerciseProps = (() => {
    if (category === "lessons") {
      const lesson = module as LessonModule;
      if (!lesson.tryIt) {
        return null;
      }
      return {
        moduleId: lesson.id,
        category,
        moduleTitle: lesson.title,
        prompt: lesson.tryIt.prompt,
        starterCode: lesson.tryIt.starterCode ?? "",
        objectives: lesson.tryIt.objectives,
        aiContext,
      } as const;
    }

    const practiceModule = module as PracticeModule;
    return {
      moduleId: practiceModule.id,
      category,
      moduleTitle: practiceModule.title,
      prompt: practiceModule.prompt,
      starterCode: practiceModule.starterCode ?? "",
      aiContext,
    } as const;
  })();

  return (
    <article className="module">
      <header>
        <h2>{module.title}</h2>
        <p className="module__summary">{module.summary}</p>
      </header>
      {renderConcept((module as LessonModule).concept)}
      {renderExample((module as LessonModule).example)}
      {category === "projects" && (
        <section className="module__section">
          <h3>Project Brief</h3>
          <p>(Plan your implementation and iterate with the AI assistant.)</p>
        </section>
      )}
      {exerciseProps ? (
        <ExercisePanel
          {...exerciseProps}
          onMarkCompleted={onMarkCompleted}
        />
      ) : (
        <section className="module__section">
          <p>No interactive exercise configured yet.</p>
        </section>
      )}
      {aiContext && (
        <section className="module__section module__section--ai">
          <h3>What Success Looks Like</h3>
          <ul>
            {aiContext.successCriteria.map((criterion) => (
              <li key={criterion}>{criterion}</li>
            ))}
          </ul>
          <h4>Watch for</h4>
          <ul>
            {aiContext.commonPitfalls.map((pitfall) => (
              <li key={pitfall}>{pitfall}</li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

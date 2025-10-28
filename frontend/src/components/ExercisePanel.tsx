import { useEffect, useMemo, useState } from "react";
import Editor from "@monaco-editor/react";
import { requestHelp, submitExercise } from "../services/api";
import type { AIContext, AIReply, ModuleCategory } from "../types/content";
import { FeedbackPanel } from "./FeedbackPanel";

interface ExercisePanelProps {
  moduleId: string;
  category: ModuleCategory;
  moduleTitle: string;
  prompt: string;
  starterCode?: string | null;
  objectives?: string[];
  aiContext?: AIContext;
  onMarkCompleted: () => void;
}

const STORAGE_PREFIX = "rust-lesson-code";

export function ExercisePanel({
  moduleId,
  category,
  moduleTitle,
  prompt,
  starterCode,
  objectives,
  aiContext,
  onMarkCompleted,
}: ExercisePanelProps) {
  const [code, setCode] = useState(starterCode ?? "");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<AIReply | null>(null);
  const storageKey = `${STORAGE_PREFIX}:${moduleId}`;

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    if (saved) {
      setCode(saved);
    } else {
      setCode(starterCode ?? "");
    }
  }, [storageKey, starterCode]);

  useEffect(() => {
    window.localStorage.setItem(storageKey, code);
  }, [code, storageKey]);

  const contextText = useMemo(() => {
    const parts = [
      `Module: ${moduleTitle} (${category})`,
      `Prompt: ${prompt}`,
    ];

    if (objectives && objectives.length > 0) {
      parts.push(`Objectives: ${objectives.join("; ")}`);
    }

    if (aiContext) {
      parts.push(`Success criteria: ${aiContext.successCriteria.join("; ")}`);
      parts.push(`Common pitfalls: ${aiContext.commonPitfalls.join("; ")}`);
    }

    return parts.join("\n");
  }, [aiContext, category, moduleTitle, objectives, prompt]);

  const handleSubmit = async () => {
    if (!code.trim()) {
      setFeedback({
        summary: "Add code before submitting.",
        success: false,
      });
      return;
    }

    setLoading(true);
    try {
      const reply = await submitExercise({
        moduleId,
        category,
        code,
        context: contextText,
      });

      setFeedback(reply);
      if (reply.success ?? reply.compiled?.success) {
        onMarkCompleted();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setFeedback({
        summary: `Submission failed: ${message}`,
        success: false,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleHelp = async () => {
    setLoading(true);
    try {
      const reply = await requestHelp({
        moduleId,
        category,
        code,
        context: contextText,
      });
      setFeedback(reply);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setFeedback({
        summary: `Help request failed: ${message}`,
        success: false,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="exercise">
      <header className="exercise__header">
        <div>
          <h3>Try It</h3>
          <p>{prompt}</p>
        </div>
        {objectives && objectives.length > 0 && (
          <ul className="exercise__objectives">
            {objectives.map((objective) => (
              <li key={objective}>{objective}</li>
            ))}
          </ul>
        )}
      </header>
      <div className="exercise__editor">
        <Editor
          height="320px"
          defaultLanguage="rust"
          theme="vs-dark"
          value={code}
          onChange={(value) => setCode(value ?? "")}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: "on",
            scrollBeyondLastLine: false,
          }}
        />
      </div>
      <div className="exercise__actions">
        <button type="button" onClick={handleSubmit} disabled={loading}>
          {loading ? "Submitting..." : "Submit"}
        </button>
        <button type="button" onClick={handleHelp} disabled={loading} className="secondary">
          {loading ? "Hold on..." : "I Need Help"}
        </button>
        <button type="button" onClick={onMarkCompleted} className="tertiary">
          Mark Completed
        </button>
      </div>
      <FeedbackPanel
        feedback={feedback}
        loading={loading}
        onClose={() => setFeedback(null)}
      />
    </div>
  );
}

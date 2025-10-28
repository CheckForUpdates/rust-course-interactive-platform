import type { AIReply } from "../types/content";

interface FeedbackPanelProps {
  feedback: AIReply | null;
  loading: boolean;
  onClose: () => void;
}

export function FeedbackPanel({ feedback, loading, onClose }: FeedbackPanelProps) {
  if (loading) {
    return (
      <section className="feedback">
        <header>
          <h3>AI Feedback</h3>
        </header>
        <p>Analyzing your code...</p>
      </section>
    );
  }

  if (!feedback) {
    return (
      <section className="feedback">
        <header>
          <h3>AI Feedback</h3>
        </header>
        <p>Submit your code or request help to see AI guidance.</p>
      </section>
    );
  }

  return (
    <section className="feedback">
      <header>
        <h3>AI Feedback</h3>
        <button type="button" onClick={onClose} className="link-button">
          Clear
        </button>
      </header>
      <p className="feedback__summary">{feedback.summary}</p>
      {feedback.syntaxFeedback && (
        <div>
          <h4>Syntax</h4>
          <p>{feedback.syntaxFeedback}</p>
        </div>
      )}
      {feedback.logicFeedback && (
        <div>
          <h4>Logic</h4>
          <p>{feedback.logicFeedback}</p>
        </div>
      )}
      {feedback.hints && feedback.hints.length > 0 && (
        <div>
          <h4>Hints</h4>
          <ul>
            {feedback.hints.map((hint, index) => (
              <li key={index}>{hint}</li>
            ))}
          </ul>
        </div>
      )}
      {feedback.compiled && (
        <div>
          <h4>Compiler Check</h4>
          <p>{feedback.compiled.success ? "No syntax errors detected." : "Found compiler issues."}</p>
          {feedback.compiled.stdout && (
            <pre className="code-block">{feedback.compiled.stdout}</pre>
          )}
          {feedback.compiled.stderr && (
            <pre className="code-block code-block--error">{feedback.compiled.stderr}</pre>
          )}
        </div>
      )}
    </section>
  );
}

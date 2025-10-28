import type { AIReply, HelpPayload, SubmitPayload } from "../types/content";

const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:4000/api";

async function postJSON<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  return response.json();
}

export function submitExercise(payload: SubmitPayload): Promise<AIReply> {
  return postJSON<AIReply>("/submit", payload);
}

export function requestHelp(payload: HelpPayload): Promise<AIReply> {
  return postJSON<AIReply>("/help", payload);
}

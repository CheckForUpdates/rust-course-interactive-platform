import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";
import { mkdtemp, rm, writeFile } from "fs/promises";
import os from "os";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = Number(process.env.PORT ?? 4000);
const MODEL = process.env.LLM_MODEL ?? "gpt-4.1-mini";
const API_KEY = process.env.LLM_API_KEY ?? "";
const API_BASE_URL = process.env.LLM_API_URL ?? "";
const RUSTC_PATH = process.env.RUSTC_PATH ?? "rustc";
const openaiClient = API_KEY
  ? new OpenAI({
      apiKey: API_KEY,
      baseURL: API_BASE_URL || undefined,
    })
  : null;

const execFileAsync = promisify(execFile);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", model: API_KEY ? MODEL : "stub", rustc: RUSTC_PATH });
});

async function runRustCheck(code) {
  if (!code?.trim()) {
    return null;
  }

  const tmpDir = await mkdtemp(path.join(os.tmpdir(), "rust-lesson-"));
  const sourcePath = path.join(tmpDir, "main.rs");
  const outputPath = path.join(tmpDir, "main.rmeta");

  try {
    await writeFile(sourcePath, code, "utf8");
    const args = ["--edition", "2021", "--emit", "metadata", sourcePath, "-o", outputPath];
    await execFileAsync(RUSTC_PATH, args, { timeout: 5000 });
    return { success: true, stdout: "Compilation check passed" };
  } catch (err) {
    if (err.code === "ENOENT") {
      return null;
    }
    const stderr = err.stderr?.toString?.() ?? String(err);
    return { success: false, stderr };
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }
}

function buildSystemPrompt(mode) {
  const base = `You are an encouraging Rust mentor guiding a learner through hands-on exercises. Respond with JSON only.`;
  const modeSpecific = mode === "help"
    ? "Provide a step-by-step teaching plan that keeps the learner engaged."
    : "Evaluate the submission clearly, highlight wins, then list corrections or next steps.";
  return `${base} ${modeSpecific}`;
}

function buildUserPrompt({ context, code, mode }) {
  return [
    "Lesson context:",
    context,
    mode === "help" ? "The learner asked for step-by-step help." : "The learner requested a submission review.",
    "---",
    "Learner submission:",
    code ?? "<no code submitted>",
    "Return strictly JSON with: summary (string), syntaxFeedback (string optional), logicFeedback (string optional), hints (array of strings optional), success (boolean).",
    mode === "review" ? "When the solution is correct set success true and celebrate briefly." : "Provide at most three incremental steps in hints, encouraging the learner to try each before revealing more.",
  ].join("\n");
}

async function callLLM({ context, code, mode }) {
  if (!API_KEY) {
    return buildStubResponse({ context, code, mode });
  }

  try {
    if (!openaiClient) {
      throw new Error("OpenAI client is not configured");
    }

    const userPrompt = buildUserPrompt({ context, code, mode });

    const completion = await openaiClient.chat.completions.create({
      model: MODEL,
      messages: [
        { role: "system", content: buildSystemPrompt(mode) },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
      reasoning_effort: "minimal",
    });

    const output = completion?.choices?.[0]?.message?.content?.trim();

    if (!output) {
      throw new Error("LLM returned an empty response");
    }

    return normalizeResponseJSON(output);
  } catch (err) {
    console.warn(`[WARN] OpenAI failed: ${err instanceof Error ? err.message : String(err)}`);
    console.error("LLM request failed", err);
    return {
      summary: "AI service is unavailable right now. Try the built-in tips below.",
      success: false,
      hints: ["Review the success criteria and test with smaller inputs.", "Double-check for ownership or borrowing issues."],
    };
  }
}

function normalizeResponseJSON(payloadText) {
  try {
    const parsed = JSON.parse(payloadText);
    return {
      summary: parsed.summary ?? "Here is what I noticed.",
      syntaxFeedback: parsed.syntaxFeedback ?? parsed.syntax ?? null,
      logicFeedback: parsed.logicFeedback ?? parsed.logic ?? null,
      hints: parsed.hints ?? [],
      success: parsed.success ?? false,
    };
  } catch (err) {
    return {
      summary: payloadText,
      success: false,
    };
  }
}

function buildStubResponse({ context, code, mode }) {
  const encouragement = mode === "help" ? "Let's break this down together." : "Here's what I spotted.";
  const hints = [];

  if (mode === "help") {
    hints.push("Start by outlining the variables and their mutability.");
    hints.push("Identify where ownership moves and whether you need a borrow.");
  } else {
    if (!code || !code.includes("fn main")) {
      hints.push("Add a `fn main()` entry point so the code compiles.");
    }
    if (context?.toLowerCase().includes("mutable")) {
      hints.push("Remember to declare mutable bindings with `mut`.");
    }
  }

  return {
    summary: `${encouragement} (Using local stub responses. Configure LLM_API_KEY for full reviews.)`,
    syntaxFeedback: "No automated syntax analysis without the AI service.",
    logicFeedback: undefined,
    hints,
    success: false,
  };
}

async function handleEvaluation(req, res, mode) {
  const { moduleId, category, code, context } = req.body ?? {};

  if (!moduleId || !category) {
    return res.status(400).json({ message: "moduleId and category are required" });
  }

  const [feedback, compiled] = await Promise.all([
    callLLM({ context, code, mode }),
    runRustCheck(code).catch((err) => {
      console.error("Compilation check failed", err);
      return null;
    }),
  ]);

  if (compiled) {
    feedback.compiled = compiled;
    if (compiled.success) {
      feedback.summary = `${feedback.summary} (Compiler check passed)`;
      if (feedback.success === undefined) {
        feedback.success = true;
      }
    } else {
      feedback.success = false;
      feedback.syntaxFeedback = [feedback.syntaxFeedback, compiled.stderr]
        .filter(Boolean)
        .join("\n\n");
    }
  }

  res.json(feedback);
}

app.post("/api/submit", (req, res) => handleEvaluation(req, res, "review"));
app.post("/api/help", (req, res) => handleEvaluation(req, res, "help"));

app.listen(PORT, () => {
  console.log(`Rust lesson backend listening on http://localhost:${PORT}`);
  if (!API_KEY) {
    console.warn("LLM_API_KEY not set. Using stubbed responses.");
  }
});

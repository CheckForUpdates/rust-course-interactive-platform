export type ModuleCategory = "lessons" | "practice" | "projects";

export interface AIContext {
  successCriteria: string[];
  commonPitfalls: string[];
}

export interface TryItBlock {
  prompt: string;
  starterCode: string | null;
  objectives?: string[];
}

export interface LessonModule {
  id: string;
  title: string;
  summary: string;
  concept?: string;
  example?: string;
  tryIt?: TryItBlock;
  aiContext?: AIContext;
}

export interface PracticeModule {
  id: string;
  title: string;
  summary: string;
  prompt: string;
  starterCode?: string | null;
  aiContext?: AIContext;
}

export type ProjectModule = PracticeModule;

export interface CatalogOverview {
  title: string;
  intro: string;
  keyPoints: string[];
}

export interface Catalog {
  overview: CatalogOverview;
  lessons: LessonModule[];
  practice: PracticeModule[];
  projects: ProjectModule[];
}

export interface AIReply {
  summary: string;
  syntaxFeedback?: string;
  logicFeedback?: string;
  hints?: string[];
  success?: boolean;
  compiled?: {
    success: boolean;
    stdout?: string;
    stderr?: string;
  };
}

export interface SubmitPayload {
  moduleId: string;
  category: ModuleCategory;
  code: string;
  context: string;
}

export interface HelpPayload extends Omit<SubmitPayload, "code"> {
  code?: string;
}

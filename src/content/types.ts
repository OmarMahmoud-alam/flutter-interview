export type CategoryId =
  | "flutter-core"
  | "dart"
  | "state-management"
  | "architecture"
  | "oop"
  | "solid"
  | "design-patterns"
  | "performance"
  | "async-networking"
  | "navigation-testing"
  | "native"
  | "system-design"
  | "scenarios"
  | "debugging"
  | "release"
  | "ai"
  | "firebase"
  | "security";

export type Level = "junior" | "mid" | "senior";

export const LEVELS: Level[] = ["junior", "mid", "senior"];

export type Question = {
  id: string;
  category: CategoryId;
  level: Level;
  tags: string[];
  /** English question, as asked in the interview. */
  question: string;
  /** The question in Egyptian Arabic, keeping English technical terms. */
  questionAr?: string;
  /** English answer, markdown. */
  answer: string;
  /** Short explanation in Egyptian Arabic. */
  arabic: string;
  code?: { lang: string; source: string };
  followUps?: string[];
  /** Public posts/articles where this question appears. */
  sources?: { title: string; url: string }[];
};

export type Category = {
  id: CategoryId;
  title: string;
  arabicTitle: string;
  icon: string;
  description: string;
  arabicDescription: string;
};

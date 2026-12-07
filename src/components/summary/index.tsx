import type { ComponentType } from "react";
import type { CategoryId } from "@/content/types";
import { ArchitectureSummary, DartSummary, FlutterCoreSummary, OopSummary, SolidSummary, StateSummary } from "./core";
import { AiSummary, DebuggingSummary, FirebaseSummary, ReleaseSummary, ScenariosSummary, SecuritySummary } from "./delivery";
import {
  AsyncSummary,
  NativeSummary,
  NavigationTestingSummary,
  PatternsSummary,
  PerformanceSummary,
  SystemDesignSummary,
} from "./engineering";

/** Visual cheat sheet for each category, shown on /summary/. */
export const summaries: Record<CategoryId, ComponentType> = {
  "flutter-core": FlutterCoreSummary,
  dart: DartSummary,
  "state-management": StateSummary,
  architecture: ArchitectureSummary,
  oop: OopSummary,
  solid: SolidSummary,
  "design-patterns": PatternsSummary,
  performance: PerformanceSummary,
  "async-networking": AsyncSummary,
  "navigation-testing": NavigationTestingSummary,
  native: NativeSummary,
  "system-design": SystemDesignSummary,
  scenarios: ScenariosSummary,
  debugging: DebuggingSummary,
  release: ReleaseSummary,
  ai: AiSummary,
  firebase: FirebaseSummary,
  security: SecuritySummary,
};

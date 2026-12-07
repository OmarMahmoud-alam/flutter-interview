import "server-only";
import type { Question } from "@/content/types";
import { highlight } from "./highlight";

/** A question ready for the client: code is already highlighted to HTML. */
export type QuestionView = Question & { codeHtml?: string };

export async function toViews(questions: Question[]): Promise<QuestionView[]> {
  return Promise.all(
    questions.map(async (q) =>
      q.code ? { ...q, codeHtml: await highlight(q.code.source, q.code.lang) } : q,
    ),
  );
}

import "server-only";
import fs from "node:fs";
import path from "node:path";
import { categories } from "@/content/categories";
import { LEVELS, type CategoryId, type Level, type Question } from "@/content/types";

/*
 * Question files live in src/content/questions/<category>.md and use this format:
 *
 *   @@@ <id> | <junior|mid|senior> | tag1, tag2
 *   @@Q        question (English)
 *   @@QAR      optional question in Egyptian Arabic (English technical terms kept)
 *   @@A        answer (English markdown)
 *   @@AR       explanation (Egyptian Arabic)
 *   @@CODE     optional fenced code block (```dart, ```yaml, ```text)
 *   @@FOLLOW   optional "- " bullet list of follow-up questions
 *   @@SOURCE   optional "- Title | https://url" list of public posts where the question appears
 */

const DIR = path.join(process.cwd(), "src/content/questions");

function parseFile(category: CategoryId, text: string): Question[] {
  const blocks = text.split(/^@@@ /m).slice(1);
  return blocks.map((block) => {
    const [header, ...rest] = block.split("\n");
    const [id, level, tags = ""] = header.split("|").map((s) => s.trim());
    if (!LEVELS.includes(level as Level)) {
      throw new Error(`${category}: question "${id}" has invalid level "${level}"`);
    }

    const sections: Record<string, string> = {};
    let current = "";
    for (const line of rest) {
      const m = line.match(/^@@(QAR|Q|A|AR|CODE|FOLLOW|SOURCE)\s*$/);
      if (m) {
        current = m[1];
        sections[current] = "";
      } else if (current) {
        sections[current] += line + "\n";
      }
    }

    for (const key of ["Q", "A", "AR"]) {
      if (!sections[key]?.trim()) throw new Error(`${category}: "${id}" is missing @@${key}`);
    }

    const fence = sections.CODE?.match(/```(\w+)?\n([\s\S]*?)```/);
    const followUps = sections.FOLLOW?.split("\n")
      .map((l) => l.replace(/^-\s*/, "").trim())
      .filter(Boolean);

    const sources = sections.SOURCE?.split("\n")
      .map((l) => l.replace(/^-\s*/, "").trim())
      .filter(Boolean)
      .map((l) => {
        const [title, url] = l.split("|").map((s) => s.trim());
        if (!url?.startsWith("https://")) throw new Error(`${category}: "${id}" has a bad @@SOURCE line`);
        return { title, url };
      });

    return {
      id,
      category,
      level: level as Level,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      question: sections.Q.trim(),
      ...(sections.QAR?.trim() ? { questionAr: sections.QAR.trim() } : {}),
      answer: sections.A.trim(),
      arabic: sections.AR.trim(),
      ...(fence ? { code: { lang: fence[1] ?? "dart", source: fence[2].trimEnd() } } : {}),
      ...(followUps?.length ? { followUps } : {}),
      ...(sources?.length ? { sources } : {}),
    } satisfies Question;
  });
}

let cache: Question[] | null = null;

export function getAllQuestions(): Question[] {
  // Cache only in production builds so edits to the .md files show up in `next dev`.
  if (cache && process.env.NODE_ENV === "production") return cache;
  const all: Question[] = [];
  for (const c of categories) {
    const file = path.join(DIR, `${c.id}.md`);
    if (!fs.existsSync(file)) continue;
    all.push(...parseFile(c.id, fs.readFileSync(file, "utf8")));
  }
  const ids = new Set<string>();
  for (const q of all) {
    if (ids.has(q.id)) throw new Error(`Duplicate question id "${q.id}"`);
    ids.add(q.id);
  }
  cache = all;
  return all;
}

export function getQuestionsByCategory(id: CategoryId) {
  return getAllQuestions().filter((q) => q.category === id);
}

export function getQuestion(id: string) {
  return getAllQuestions().find((q) => q.id === id);
}

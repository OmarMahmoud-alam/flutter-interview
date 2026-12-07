#!/usr/bin/env node
/**
 * Exports every question to public/questions.json (served by the site as /questions.json).
 * Runs automatically before `npm run build`; run it by hand with `npm run export:json`.
 * Reads the same files as the site: src/content/categories.ts and src/content/questions/*.md.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const QUESTIONS_DIR = path.join(ROOT, "src/content/questions");
const OUT = path.join(ROOT, "public/questions.json");
const LEVELS = ["junior", "mid", "senior"];

function loadCategories() {
  const src = fs.readFileSync(path.join(ROOT, "src/content/categories.ts"), "utf8");
  const re =
    /id:\s*"([^"]+)",\s*title:\s*"([^"]+)",\s*arabicTitle:\s*"([^"]+)",\s*icon:\s*"([^"]+)",\s*description:\s*"((?:[^"\\]|\\.)*)",\s*arabicDescription:\s*"((?:[^"\\]|\\.)*)"/g;
  const unescape = (s) => s.replace(/\\"/g, '"');
  return [...src.matchAll(re)].map((m) => ({
    id: m[1],
    title: m[2],
    titleAr: m[3],
    icon: m[4],
    description: unescape(m[5]),
    descriptionAr: unescape(m[6]),
  }));
}

function parseFile(category, text) {
  return text
    .split(/^@@@ /m)
    .slice(1)
    .map((block) => {
      const [header, ...rest] = block.split("\n");
      const [id, level, tags = ""] = header.split("|").map((s) => s.trim());
      if (!LEVELS.includes(level)) throw new Error(`${category}: "${id}" has invalid level "${level}"`);
      const sections = {};
      let current = "";
      for (const line of rest) {
        const m = line.match(/^@@(QAR|Q|A|AR|CODE|FOLLOW|SOURCE)\s*$/);
        if (m) sections[(current = m[1])] = "";
        else if (current) sections[current] += line + "\n";
      }
      const list = (s) =>
        (s ?? "")
          .split("\n")
          .map((l) => l.replace(/^-\s*/, "").trim())
          .filter(Boolean);
      const fence = sections.CODE?.match(/```(\w+)?\n([\s\S]*?)```/);
      return {
        id,
        category,
        level,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        question: sections.Q.trim(),
        questionAr: sections.QAR?.trim() || null,
        answer: sections.A.trim(),
        answerAr: sections.AR.trim(),
        code: fence ? { lang: fence[1] ?? "dart", source: fence[2].trimEnd() } : null,
        followUps: list(sections.FOLLOW),
        sources: list(sections.SOURCE).map((l) => {
          const [title, url] = l.split("|").map((s) => s.trim());
          return { title, url };
        }),
      };
    });
}

const categories = loadCategories();
const questions = categories.flatMap((c) => {
  const file = path.join(QUESTIONS_DIR, `${c.id}.md`);
  return fs.existsSync(file) ? parseFile(c.id, fs.readFileSync(file, "utf8")) : [];
});

const ids = new Set();
for (const q of questions) {
  if (ids.has(q.id)) throw new Error(`Duplicate question id "${q.id}"`);
  ids.add(q.id);
}

const data = {
  name: "Flutter Interview Prep — question bank",
  site: "https://omarmahmoud-alam.github.io/flutter-interview/",
  count: questions.length,
  levels: LEVELS,
  categories: categories.map((c) => ({ ...c, count: questions.filter((q) => q.category === c.id).length })),
  questions,
};

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(data, null, 2) + "\n");
console.log(`Wrote ${questions.length} questions in ${categories.length} categories to ${path.relative(ROOT, OUT)}`);

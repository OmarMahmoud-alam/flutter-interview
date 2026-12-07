"use client";

import Fuse from "fuse.js";
import { useMemo, useState } from "react";
import { categories } from "@/content/categories";
import { LEVELS, type CategoryId, type Level } from "@/content/types";
import type { QuestionView } from "@/lib/data";
import { T, useLang } from "@/lib/lang";
import { useProgress } from "@/lib/progress";
import { QuestionCard } from "./QuestionCard";

type StatusFilter = "all" | "new" | "review" | "known";

export function QuestionExplorer({
  questions,
  showCategoryFilter = false,
}: {
  questions: QuestionView[];
  showCategoryFilter?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [levels, setLevels] = useState<Level[]>([]);
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [tag, setTag] = useState<string | null>(null);
  const progress = useProgress();
  const lang = useLang();

  const fuse = useMemo(
    () =>
      new Fuse(questions, {
        keys: [
          { name: "question", weight: 3 },
          { name: "questionAr", weight: 3 },
          { name: "tags", weight: 2 },
          { name: "answer", weight: 1 },
          { name: "arabic", weight: 0.5 },
        ],
        threshold: 0.25,
        ignoreLocation: true,
      }),
    [questions],
  );

  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    questions.forEach((q) => q.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([t]) => t);
  }, [questions]);

  const results = useMemo(() => {
    const base = query.trim() ? fuse.search(query.trim()).map((r) => r.item) : questions;
    return base.filter((q) => {
      if (levels.length && !levels.includes(q.level)) return false;
      if (category !== "all" && q.category !== category) return false;
      if (tag && !q.tags.includes(tag)) return false;
      const s = progress[q.id];
      if (status === "new" && s) return false;
      if (status === "review" && s !== "review") return false;
      if (status === "known" && s !== "known") return false;
      return true;
    });
  }, [query, fuse, questions, levels, category, tag, status, progress]);

  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1 text-xs font-medium transition ${
      active
        ? "border-brand bg-brand text-white"
        : "border-zinc-300 text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-400"
    }`;

  return (
    <div className="space-y-5">
      <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={lang === "ar" ? "دوّر في الأسئلة والإجابات والـ tags… (مثلاً isolate أو keys أو DIP)" : "Search questions, answers, tags… (e.g. isolate, keys, DIP)"}
          className="w-full rounded-xl border border-zinc-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-zinc-700"
        />
        <div className="flex flex-wrap items-center gap-2">
          {LEVELS.map((l) => (
            <button
              key={l}
              className={`${chip(levels.includes(l))} capitalize`}
              onClick={() => setLevels((ls) => (ls.includes(l) ? ls.filter((x) => x !== l) : [...ls, l]))}
            >
              {l}
            </button>
          ))}
          <span className="mx-1 h-4 w-px bg-zinc-300 dark:bg-zinc-700" />
          {(["all", "new", "review", "known"] as StatusFilter[]).map((s) => (
            <button key={s} className={`${chip(status === s)} capitalize`} onClick={() => setStatus(s)}>
              {s === "all" ? <T en="Any status" ar="أي حالة" /> : s === "new" ? <T en="Not reviewed" ar="ما اتراجعش" /> : s === "review" ? <T en="To review" ar="محتاج مراجعة" /> : <T en="Known" ar="عارفه" />}
            </button>
          ))}
          {showCategoryFilter && (
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryId | "all")}
              className="rounded-full border border-zinc-300 bg-transparent px-3 py-1 text-xs dark:border-zinc-700"
            >
              <option value="all">{lang === "ar" ? "كل الأقسام" : "All categories"}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {lang === "ar" ? c.arabicTitle : c.title}
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <button
              key={t}
              dir="ltr"
              onClick={() => setTag(tag === t ? null : t)}
              className={`rounded-md px-2 py-0.5 text-xs ${
                tag === t
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400"
              }`}
            >
              #{t}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-zinc-500">
        <T en={`${results.length} of ${questions.length} questions`} ar={`${results.length} من ${questions.length} سؤال`} />
      </p>

      <div className="space-y-3">
        {results.map((q) => (
          <QuestionCard key={q.id} q={q} showCategory={showCategoryFilter} />
        ))}
        {results.length === 0 && (
          <p className="rounded-2xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-700">
            <T en="No questions match these filters." ar="مفيش أسئلة على الفلاتر دي." />
          </p>
        )}
      </div>
    </div>
  );
}

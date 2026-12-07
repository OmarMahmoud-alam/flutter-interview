"use client";

import Link from "next/link";
import { useState } from "react";
import { categoryById } from "@/content/categories";
import type { QuestionView } from "@/lib/data";
import { useProgress } from "@/lib/progress";
import { T } from "@/lib/lang";
import { QuestionTitle } from "./QuestionTitle";
import { LevelBadge } from "./LevelBadge";
import { QuestionBody } from "./QuestionBody";
import { StatusButtons } from "./StatusButtons";

export function QuestionCard({
  q,
  showCategory = false,
  defaultOpen = false,
}: {
  q: QuestionView;
  showCategory?: boolean;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const status = useProgress()[q.id];

  return (
    <article className="rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-start gap-3 p-4 text-start sm:p-5"
      >
        <span
          title={status ?? "not reviewed"}
          className={`mt-2 size-2 shrink-0 rounded-full ${
            status === "known" ? "bg-emerald-500" : status === "review" ? "bg-amber-500" : "bg-zinc-300 dark:bg-zinc-700"
          }`}
        />
        <span className="flex-1">
          <span className="block font-medium leading-snug"><QuestionTitle q={q} /></span>
          <span className="mt-2 flex flex-wrap items-center gap-1.5">
            <LevelBadge level={q.level} />
            {showCategory && (
              <span className="text-xs text-zinc-500"><T en={categoryById[q.category].title} ar={categoryById[q.category].arabicTitle} /></span>
            )}
            {q.tags.map((t) => (
              <span key={t} dir="ltr" className="text-xs text-zinc-400">#{t}</span>
            ))}
          </span>
        </span>
        <span className={`mt-1 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
      </button>

      {open && (
        <div className="space-y-5 border-t border-zinc-100 p-4 sm:p-5 dark:border-zinc-800">
          <QuestionBody q={q} />
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <StatusButtons id={q.id} />
            <Link href={`/q/${q.id}/`} className="text-xs text-zinc-500 hover:text-brand">
              <T en="Permalink →" ar="رابط السؤال ←" />
            </Link>
          </div>
        </div>
      )}
    </article>
  );
}

"use client";

import Link from "next/link";
import type { Category } from "@/content/types";
import { resetProgress, useProgress } from "@/lib/progress";
import { InlineCode } from "./InlineCode";
import { ProgressBar } from "./ProgressBits";

type Row = { category: Category; questions: { id: string; question: string }[] };

export function ProgressView({ rows }: { rows: Row[] }) {
  const p = useProgress();
  const allIds = rows.flatMap((r) => r.questions.map((q) => q.id));
  const known = allIds.filter((id) => p[id] === "known").length;
  const review = rows.flatMap((r) => r.questions).filter((q) => p[q.id] === "review");

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your progress</h1>
          <p className="mt-1 text-sm text-zinc-500">Saved in this browser only.</p>
        </div>
        <button
          onClick={() => confirm("Reset all progress? This can't be undone.") && resetProgress()}
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm text-zinc-600 hover:border-rose-500 hover:text-rose-600 dark:border-zinc-700 dark:text-zinc-400"
        >
          Reset progress
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Known" value={known} total={allIds.length} color="text-emerald-600" />
        <Stat label="To review" value={review.length} total={allIds.length} color="text-amber-600" />
        <Stat label="Not reviewed" value={allIds.length - known - review.length} total={allIds.length} color="text-zinc-500" />
      </div>

      <div className="space-y-3">
        {rows.map(({ category: c, questions }) => {
          const k = questions.filter((q) => p[q.id] === "known").length;
          const r = questions.filter((q) => p[q.id] === "review").length;
          return (
            <Link
              key={c.id}
              href={`/c/${c.id}/`}
              className="block rounded-xl border border-zinc-200 bg-white p-4 hover:border-brand/50 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium">{c.icon} {c.title}</span>
                <span className="text-zinc-500">{k}/{questions.length}</span>
              </div>
              <ProgressBar known={k} review={r} total={questions.length} />
            </Link>
          );
        })}
      </div>

      {review.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Marked for review</h2>
            <Link href="/quiz/" className="text-sm text-brand hover:underline">Quiz these →</Link>
          </div>
          <ul className="space-y-2">
            {review.map((q) => (
              <li key={q.id}>
                <Link href={`/q/${q.id}/`} className="block rounded-xl border border-zinc-200 bg-white p-3 text-sm hover:border-brand dark:border-zinc-800 dark:bg-zinc-900">
                  <InlineCode text={q.question} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className={`text-3xl font-semibold ${color}`}>{value}</div>
      <div className="text-sm text-zinc-500">{label} · of {total}</div>
    </div>
  );
}

"use client";

import { T } from "@/lib/lang";
import { setStatus, useProgress } from "@/lib/progress";

export function StatusButtons({ id }: { id: string }) {
  const status = useProgress()[id];
  const base = "rounded-lg border px-3 py-1.5 text-sm font-medium transition";
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => setStatus(id, status === "known" ? null : "known")}
        className={`${base} ${
          status === "known"
            ? "border-emerald-600 bg-emerald-600 text-white"
            : "border-zinc-300 hover:border-emerald-500 hover:text-emerald-700 dark:border-zinc-700 dark:hover:text-emerald-300"
        }`}
      >
        ✓ <T en="I know this" ar="عارفه" />
      </button>
      <button
        onClick={() => setStatus(id, status === "review" ? null : "review")}
        className={`${base} ${
          status === "review"
            ? "border-amber-500 bg-amber-500 text-white"
            : "border-zinc-300 hover:border-amber-500 hover:text-amber-700 dark:border-zinc-700 dark:hover:text-amber-300"
        }`}
      >
        ↻ <T en="Review again" ar="محتاج أراجعه" />
      </button>
    </div>
  );
}

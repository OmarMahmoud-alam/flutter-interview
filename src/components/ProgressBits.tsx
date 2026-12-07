"use client";

import { T } from "@/lib/lang";
import { useProgress } from "@/lib/progress";

function useCounts(ids: string[]) {
  const p = useProgress();
  let known = 0;
  let review = 0;
  for (const id of ids) {
    if (p[id] === "known") known++;
    else if (p[id] === "review") review++;
  }
  return { known, review, total: ids.length };
}

export function ProgressBar({ known, review, total }: { known: number; review: number; total: number }) {
  return (
    <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
      <div className="bg-emerald-500 transition-all" style={{ width: `${(known / total) * 100}%` }} />
      <div className="bg-amber-500 transition-all" style={{ width: `${(review / total) * 100}%` }} />
    </div>
  );
}

export function CategoryProgress({ ids }: { ids: string[] }) {
  const c = useCounts(ids);
  return (
    <div className="mt-4 space-y-1.5">
      <ProgressBar {...c} />
      <p className="text-[11px] text-zinc-500">
        <T en={`${c.known} known · ${c.review} to review`} ar={`${c.known} عارفهم · ${c.review} محتاج تراجعهم`} />
      </p>
    </div>
  );
}

export function OverallProgress({ ids }: { ids: string[] }) {
  const c = useCounts(ids);
  if (c.known + c.review === 0) return null;
  return (
    <div className="max-w-md space-y-1.5 pt-2">
      <ProgressBar {...c} />
      <p className="text-xs text-zinc-500">
        <T
          en={`Your progress: ${c.known} of ${c.total} known, ${c.review} marked for review`}
          ar={`تقدّمك: عارف ${c.known} من ${c.total}، و${c.review} محتاج تراجعهم`}
        />
      </p>
    </div>
  );
}

import type { Level } from "@/content/types";

const styles: Record<Level, string> = {
  junior: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  mid: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  senior: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300",
};

export function LevelBadge({ level }: { level: Level }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${styles[level]}`}>
      {level}
    </span>
  );
}

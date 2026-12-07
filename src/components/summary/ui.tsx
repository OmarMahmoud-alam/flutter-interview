import type { ReactNode } from "react";
import { T } from "@/lib/lang";
import { details } from "./details";
import type { Detail } from "./details/types";

/** Text in both languages, or one string when it reads the same (technical terms). */
export type Txt = string | { en: ReactNode; ar: ReactNode };
export const tr = (en: ReactNode, ar: ReactNode): Txt => ({ en, ar });

export function X({ t }: { t: Txt }) {
  if (typeof t === "string") return <>{t}</>;
  return <T en={t.en} ar={typeof t.ar === "string" ? <Isolated text={t.ar} /> : t.ar} />;
}

/**
 * Arabic sentences mix in English terms, code, brackets and arrows. Left alone, the browser's
 * bidi algorithm reorders them (brackets flip, "A ← B" chains read backwards). Wrapping each
 * English run in <bdi> keeps every run intact and lets the Arabic sentence flow right-to-left.
 */
function Isolated({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  // A run starts with a Latin letter/digit/code char and continues until Arabic text or an arrow.
  const run = /[A-Za-z0-9_$`'.<\[{][^\u0600-\u06FF←→]*/g;
  let last = 0;
  for (const m of text.matchAll(run)) {
    let body = m[0];
    let tail = "";
    // Leave trailing spaces/punctuation and unmatched closing brackets to the Arabic flow.
    for (;;) {
      const ch = body.at(-1);
      if (!ch) break;
      const unmatched =
        (ch === ")" && count(body, "(") < count(body, ")")) ||
        (ch === "]" && count(body, "[") < count(body, "]"));
      if (/[\s،؛:,;.·—"(\[-]/.test(ch) || unmatched) {
        tail = ch + tail;
        body = body.slice(0, -1);
      } else break;
    }
    parts.push(text.slice(last, m.index));
    if (body) parts.push(<bdi key={m.index} dir="ltr">{body}</bdi>);
    parts.push(tail);
    last = m.index + m[0].length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
}

const count = (s: string, ch: string) => s.split(ch).length - 1;

export type Tone = "blue" | "green" | "amber" | "rose" | "violet" | "cyan" | "zinc";

// One quiet surface for every box; colour is kept for meaning only (❌ / ✅ lines).
const surface = "border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900";
const accentInk = "text-brand dark:text-blue-300";
const box: Record<Tone, string> = {
  blue: surface, green: surface, amber: surface, rose: surface, violet: surface, cyan: surface, zinc: surface,
};
const ink: Record<Tone, string> = {
  blue: accentInk, green: accentInk, amber: accentInk, rose: accentInk, violet: accentInk, cyan: accentInk,
  zinc: "text-zinc-800 dark:text-zinc-200",
};
const solid: Record<Tone, string> = {
  blue: "bg-brand", green: "bg-brand", amber: "bg-brand", rose: "bg-brand", violet: "bg-brand", cyan: "bg-brand",
  zinc: "bg-zinc-500",
};

export type Node = { title: Txt; sub?: Txt; tone?: Tone };

/** One coloured box. */
export function Box({ title, sub, tone = "zinc", className = "" }: Node & { className?: string }) {
  return (
    <div className={`rounded-xl border px-3 py-2 ${box[tone]} ${className}`}>
      <div className={`text-sm font-semibold ${ink[tone]}`}><X t={title} /></div>
      {sub && <div className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400"><X t={sub} /></div>}
    </div>
  );
}

/** Arrow that points down on phones and along the reading direction on wider screens. */
function FlowArrow({ label }: { label?: Txt }) {
  return (
    <div className="flex shrink-0 flex-col items-center justify-center px-1 text-zinc-400">
      {label && <span className="text-[10px] leading-tight text-zinc-500"><X t={label} /></span>}
      <span className="sm:hidden">↓</span>
      <span className="hidden sm:inline-block rtl:rotate-180">→</span>
    </div>
  );
}

/** Left-to-right chain of boxes (top-to-bottom on phones). Keep it to ~5 steps. */
export function Flow({ steps, labels, loop }: { steps: Node[]; labels?: (Txt | undefined)[]; loop?: Txt }) {
  return (
    <div>
      <div className="flex flex-col items-stretch sm:flex-row">
        {steps.map((s, i) => (
          <div key={i} className="contents">
            {i > 0 && <FlowArrow label={labels?.[i - 1]} />}
            <Box {...s} className="flex-1" />
          </div>
        ))}
      </div>
      {loop && (
        <div className="mt-2 flex items-center justify-center gap-2 text-xs text-zinc-500">
          <span>↺</span>
          <X t={loop} />
        </div>
      )}
    </div>
  );
}

/** Numbered chips that wrap: for longer sequences (lifecycle, pipelines). */
export function Steps({ steps, tone = "blue" }: { steps: Node[]; tone?: Tone }) {
  return (
    <ol className="flex flex-wrap items-stretch gap-y-2">
      {steps.map((s, i) => (
        <li key={i} className="flex max-w-full items-center">
          {i > 0 && <span className="inline-block px-1.5 text-zinc-400 rtl:rotate-180">→</span>}
          <div className={`flex min-w-0 items-start gap-2 rounded-xl border px-3 py-2 ${box[s.tone ?? tone]}`}>
            <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white ${solid[s.tone ?? tone]}`}>
              {i + 1}
            </span>
            <div>
              <div className={`text-sm font-semibold ${ink[s.tone ?? tone]}`}><X t={s.title} /></div>
              {s.sub && <div className="text-xs text-zinc-600 dark:text-zinc-400"><X t={s.sub} /></div>}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Stacked bands (architecture layers). */
export function Layers({
  items,
  arrow,
}: {
  items: (Node & { chips?: string[] })[];
  /** Label on the arrows between bands, e.g. "depends on". */
  arrow?: Txt;
}) {
  return (
    <div className="space-y-1">
      {items.map((l, i) => (
        <div key={i}>
          {i > 0 && (
            <div className="flex items-center justify-center gap-1.5 py-0.5 text-xs text-zinc-500">
              <span>↓</span>
              {arrow && <X t={arrow} />}
            </div>
          )}
          <div className={`rounded-xl border px-4 py-3 ${box[l.tone ?? "zinc"]}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <div className={`font-semibold ${ink[l.tone ?? "zinc"]}`}><X t={l.title} /></div>
              {l.sub && <div className="text-xs text-zinc-600 dark:text-zinc-400"><X t={l.sub} /></div>}
            </div>
            {l.chips && (
              <div className="mt-2 flex flex-wrap gap-1.5" dir="ltr">
                {l.chips.map((c) => (
                  <span key={c} className="rounded-md bg-white/70 px-2 py-0.5 font-mono text-xs text-zinc-700 dark:bg-zinc-950/50 dark:text-zinc-300">
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export type Card = {
  badge?: string;
  title: Txt;
  body?: Txt;
  tone?: Tone;
  bad?: Txt;
  good?: Txt;
};

/** Grid of cards, each with an optional big badge and a ❌ / ✅ pair. */
export function Cards({ items, cols = 3 }: { items: Card[]; cols?: 2 | 3 | 4 | 5 }) {
  const grid = {
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-2 lg:grid-cols-3",
    4: "sm:grid-cols-2 lg:grid-cols-4",
    5: "sm:grid-cols-2 lg:grid-cols-5",
  }[cols];
  return (
    <div className={`grid gap-3 ${grid}`}>
      {items.map((c, i) => {
        const tone = c.tone ?? "zinc";
        return (
          <div key={i} className={`flex flex-col rounded-xl border p-3 ${box[tone]}`}>
            <div className="flex items-center gap-2">
              {c.badge && (
                <span className={`grid min-w-8 shrink-0 place-items-center rounded-lg px-1.5 py-1 text-sm font-bold text-white ${solid[tone]}`}>
                  {c.badge}
                </span>
              )}
              <div className={`text-sm font-semibold ${ink[tone]}`}><X t={c.title} /></div>
            </div>
            {c.body && <p className="mt-2 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300"><X t={c.body} /></p>}
            {(c.bad || c.good) && (
              <div className="mt-auto space-y-1 pt-2 text-xs">
                {c.bad && <p className="text-rose-700 dark:text-rose-300">❌ <X t={c.bad} /></p>}
                {c.good && <p className="text-emerald-700 dark:text-emerald-300">✅ <X t={c.good} /></p>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Comparison table; the first column is the row label. */
export function Table({ head, rows }: { head: Txt[]; rows: Txt[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
      <table className="w-full border-collapse text-xs sm:text-sm">
        <thead>
          <tr className="bg-zinc-100 dark:bg-zinc-900">
            {head.map((h, i) => (
              <th key={i} className="px-3 py-2 text-start font-semibold"><X t={h} /></th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
              {r.map((c, j) => (
                <td key={j} className={`px-3 py-2 align-top ${j === 0 ? "font-medium text-zinc-900 dark:text-zinc-100" : "text-zinc-600 dark:text-zinc-400"}`}>
                  <X t={c} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Pyramid: first level is the narrow top. */
export function Pyramid({ levels }: { levels: Node[] }) {
  const n = levels.length;
  return (
    <div className="flex flex-col items-center gap-1">
      {levels.map((l, i) => (
        <div
          key={i}
          style={{ width: `${45 + (55 * i) / Math.max(1, n - 1)}%` }}
          className={`rounded-lg border px-3 py-2 text-center ${box[l.tone ?? "zinc"]}`}
        >
          <div className={`text-sm font-semibold ${ink[l.tone ?? "zinc"]}`}><X t={l.title} /></div>
          {l.sub && <div className="text-xs text-zinc-600 dark:text-zinc-400"><X t={l.sub} /></div>}
        </div>
      ))}
    </div>
  );
}

/** Side-by-side columns, each a vertical list of boxes. */
export function Columns({ cols }: { cols: { head: Node; items: Txt[] }[] }) {
  const grid = cols.length === 2 ? "sm:grid-cols-2" : cols.length === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3";
  return (
    <div className={`grid gap-3 ${grid}`}>
      {cols.map((c, i) => {
        const tone = c.head.tone ?? "zinc";
        return (
          <div key={i} className={`rounded-xl border p-3 ${box[tone]}`}>
            <div className={`font-semibold ${ink[tone]}`}><X t={c.head.title} /></div>
            {c.head.sub && <div className="text-xs text-zinc-600 dark:text-zinc-400"><X t={c.head.sub} /></div>}
            <ul className="mt-2 space-y-1">
              {c.items.map((it, j) => (
                <li key={j} className="rounded-md bg-white/70 px-2 py-1 text-xs text-zinc-700 dark:bg-zinc-950/50 dark:text-zinc-300">
                  <X t={it} />
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

/** Monospace block (folder trees, tiny snippets). Always left-to-right. */
export function Mono({ children }: { children: string }) {
  return (
    <pre dir="ltr" className="overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-start font-mono text-xs leading-relaxed text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
      {children}
    </pre>
  );
}

/** "Remember" list under a diagram. */
export function KeyPoints({ items }: { items: Txt[] }) {
  return (
    <ul className="space-y-1 rounded-xl border border-dashed border-brand/40 bg-brand-soft/40 p-3 text-sm dark:bg-brand/10">
      {items.map((it, i) => (
        <li key={i} className="flex gap-2">
          <span className="text-brand">◆</span>
          <span className="text-zinc-700 dark:text-zinc-300"><X t={it} /></span>
        </li>
      ))}
    </ul>
  );
}

/** One titled diagram, followed by its detailed explanation (looked up by the English title). */
export function Diagram({ title, children }: { title: Txt; children: ReactNode }) {
  const key = typeof title === "string" ? title : String(title.en);
  const points = details[key];
  return (
    <figure className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
      <figcaption className="text-sm font-semibold text-zinc-800 dark:text-zinc-200"><X t={title} /></figcaption>
      {children}
      {points && <Details points={points} />}
    </figure>
  );
}

function Details({ points }: { points: Detail[] }) {
  return (
    <details open className="group border-t border-zinc-200 pt-3 dark:border-zinc-800">
      <summary className="cursor-pointer select-none text-sm font-medium text-brand marker:text-brand">
        <T en="In detail" ar="الشرح بالتفصيل" />
      </summary>
      <dl className="mt-3 space-y-3">
        {points.map((pt, i) => (
          <div key={i}>
            <dt className="text-sm font-semibold text-zinc-900 dark:text-zinc-100"><X t={pt.h} /></dt>
            <dd className="mt-0.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400"><X t={pt.p} /></dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

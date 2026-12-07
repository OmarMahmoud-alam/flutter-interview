"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { QuestionView } from "@/lib/data";
import { T } from "@/lib/lang";
import { InlineCode } from "./InlineCode";

/**
 * English mode: English answer, code, then the Arabic explanation.
 * Arabic mode: Arabic explanation, code, then the full English answer (collapsed).
 */
export function QuestionBody({ q }: { q: QuestionView }) {
  const englishAnswer = (
    <div dir="ltr" lang="en" className="answer force-ltr text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{q.answer}</ReactMarkdown>
    </div>
  );
  const arabicBox = (label: string) => (
    <div
      dir="rtl"
      lang="ar"
      className="font-arabic rounded-xl border-s-4 border-brand bg-brand-soft/70 px-4 py-3 text-[15px] leading-loose text-zinc-800 dark:bg-brand/10 dark:text-zinc-200"
    >
      <div className="mb-1 text-xs font-semibold text-brand">{label}</div>
      {q.arabic}
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="lang-en">{englishAnswer}</div>
      <div className="lang-ar">{arabicBox("الإجابة")}</div>

      {q.codeHtml && (
        <div dir="ltr" className="code-block force-ltr" dangerouslySetInnerHTML={{ __html: q.codeHtml }} />
      )}

      <div className="lang-en">{arabicBox("بالمصري")}</div>
      <details className="lang-ar group rounded-xl border border-zinc-200 dark:border-zinc-800">
        <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium text-zinc-600 hover:text-brand dark:text-zinc-400">
          الإجابة الكاملة بالإنجليزي
        </summary>
        <div className="border-t border-zinc-200 px-4 py-3 dark:border-zinc-800">{englishAnswer}</div>
      </details>

      {q.followUps && (
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
            <T en="Possible follow-ups" ar="أسئلة ممكن تيجي بعده" />
          </div>
          <ul dir="ltr" className="force-ltr space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
            {q.followUps.map((f) => (
              <li key={f} className="flex gap-2">
                <span className="text-brand">↳</span>
                <span><InlineCode text={f} /></span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {q.sources && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
          <span className="font-semibold uppercase tracking-wide"><T en="Seen in" ar="اتسأل في" /></span>
          {q.sources.map((s) => (
            <a key={s.url} dir="ltr" href={s.url} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:text-brand hover:underline">
              {s.title} ↗
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

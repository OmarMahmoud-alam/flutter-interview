"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { QuestionView } from "@/lib/data";
import { InlineCode } from "./InlineCode";

/** Answer, code sample, Arabic explanation and follow-up questions. */
export function QuestionBody({ q }: { q: QuestionView }) {
  return (
    <div className="space-y-5">
      <div className="answer text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{q.answer}</ReactMarkdown>
      </div>

      {q.codeHtml && (
        <div className="code-block" dangerouslySetInnerHTML={{ __html: q.codeHtml }} />
      )}

      <div
        dir="rtl"
        lang="ar"
        className="font-arabic rounded-xl border-s-4 border-brand bg-brand-soft/70 px-4 py-3 text-[15px] leading-loose text-zinc-800 dark:bg-brand/10 dark:text-zinc-200"
      >
        <div className="mb-1 text-xs font-semibold text-brand">بالمصري</div>
        {q.arabic}
      </div>

      {q.followUps && (
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Possible follow-ups
          </div>
          <ul className="space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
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
          <span className="font-semibold uppercase tracking-wide">Seen in</span>
          {q.sources.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:text-brand hover:underline">
              {s.title} ↗
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

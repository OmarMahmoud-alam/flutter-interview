import type { Metadata } from "next";
import Link from "next/link";
import { categories } from "@/content/categories";
import { summaries } from "@/components/summary";
import { T } from "@/lib/lang";

export const metadata: Metadata = {
  title: "Visual cheat sheet",
  description: "Every interview topic summarised as diagrams: SOLID, Clean Architecture, the three trees, event loop, BLoC, testing pyramid and more.",
};

export default function SummaryPage() {
  return (
    <div className="space-y-10">
      <div className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight"><T en="Visual cheat sheet" ar="ملخص بالرسم" /></h1>
        <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
          <T
            en="Every topic as diagrams and tables — read it the night before the interview, then open the questions for the details."
            ar="كل موضوع متلخص في رسومات وجداول — راجعه ليلة الإنترفيو، وبعدين افتح الأسئلة للتفاصيل."
          />
        </p>
        <nav className="flex flex-wrap gap-2 pt-1">
          {categories.map((c) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs hover:border-brand/50 hover:text-brand dark:border-zinc-800 dark:bg-zinc-900"
            >
              {c.icon} <T en={c.title} ar={c.arabicTitle} />
            </a>
          ))}
        </nav>
      </div>

      {categories.map((c) => {
        const Summary = summaries[c.id];
        return (
          <section key={c.id} id={c.id} className="scroll-mt-20 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 pb-2 dark:border-zinc-800">
              <h2 className="text-xl font-semibold tracking-tight">
                <span className="me-2">{c.icon}</span>
                <T en={c.title} ar={c.arabicTitle} />
              </h2>
              <Link href={`/c/${c.id}/`} className="text-sm font-medium text-brand hover:underline">
                <T en="Questions →" ar="الأسئلة ←" />
              </Link>
            </div>
            <Summary />
          </section>
        );
      })}
    </div>
  );
}

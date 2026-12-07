import Link from "next/link";
import { categories } from "@/content/categories";
import { getAllQuestions } from "@/lib/questions";
import { CategoryProgress, OverallProgress } from "@/components/ProgressBits";

export default function Home() {
  const all = getAllQuestions();
  const idsByCategory = Object.fromEntries(
    categories.map((c) => [c.id, all.filter((q) => q.category === c.id).map((q) => q.id)]),
  );

  return (
    <div className="space-y-10">
      <section className="space-y-5 pt-4">
        <p className="text-sm font-medium text-brand">Flutter · Dart · Architecture · OOP · SOLID · Patterns</p>
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Get ready for your next Flutter interview.
        </h1>
        <p className="max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
          {all.length} real interview questions with clear English answers, Dart code, and a short
          explanation <span className="font-arabic">بالمصري</span> under each one.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/quiz/" className="rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white hover:opacity-90">
            Start a quiz
          </Link>
          <Link
            href="/all/"
            className="rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            Browse & search all
          </Link>
        </div>
        <OverallProgress ids={all.map((q) => q.id)} />
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">Categories</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/c/${c.id}/`}
              className="group flex flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex items-start justify-between">
                <span className="text-2xl">{c.icon}</span>
                <span className="text-xs text-zinc-500">{idsByCategory[c.id].length} questions</span>
              </div>
              <h3 className="mt-3 font-semibold group-hover:text-brand">{c.title}</h3>
              <p dir="rtl" className="font-arabic text-sm text-zinc-500">{c.arabicTitle}</p>
              <p className="mt-2 flex-1 text-sm text-zinc-600 dark:text-zinc-400">{c.description}</p>
              <CategoryProgress ids={idsByCategory[c.id]} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

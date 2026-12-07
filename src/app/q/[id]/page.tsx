import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryById } from "@/content/categories";
import { toViews } from "@/lib/data";
import { getAllQuestions, getQuestion } from "@/lib/questions";
import { QuestionTitle } from "@/components/QuestionTitle";
import { T } from "@/lib/lang";
import { LevelBadge } from "@/components/LevelBadge";
import { QuestionBody } from "@/components/QuestionBody";
import { StatusButtons } from "@/components/StatusButtons";

export function generateStaticParams() {
  return getAllQuestions().map((q) => ({ id: q.id }));
}

export async function generateMetadata({ params }: PageProps<"/q/[id]">): Promise<Metadata> {
  const { id } = await params;
  const q = getQuestion(id);
  return q ? { title: q.question.replaceAll("`", "") } : {};
}

export default async function QuestionPage({ params }: PageProps<"/q/[id]">) {
  const { id } = await params;
  const raw = getQuestion(id);
  if (!raw) notFound();
  const [q] = await toViews([raw]);
  const c = categoryById[q.category];

  const siblings = getAllQuestions().filter((x) => x.category === q.category);
  const i = siblings.findIndex((x) => x.id === q.id);
  const prev = siblings[i - 1];
  const next = siblings[i + 1];

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <Link href={`/c/${c.id}/`} className="text-sm text-zinc-500 hover:text-brand">
        <T en={`← ${c.icon} ${c.title}`} ar={`→ ${c.icon} ${c.arabicTitle}`} />
      </Link>
      <div className="space-y-3">
        <LevelBadge level={q.level} />
        <h1 className="text-2xl font-semibold leading-snug tracking-tight"><QuestionTitle q={q} /></h1>
      </div>
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <QuestionBody q={q} />
      </div>
      <StatusButtons id={q.id} />
      <nav className="flex justify-between gap-4 border-t border-zinc-200 pt-4 text-sm dark:border-zinc-800">
        {prev ? (
          <Link href={`/q/${prev.id}/`} className="max-w-[45%] text-zinc-500 hover:text-brand"><T en="← " ar="→ " /><QuestionTitle q={prev} /></Link>
        ) : <span />}
        {next && (
          <Link href={`/q/${next.id}/`} className="max-w-[45%] text-end text-zinc-500 hover:text-brand"><QuestionTitle q={next} /><T en=" →" ar=" ←" /></Link>
        )}
      </nav>
    </article>
  );
}

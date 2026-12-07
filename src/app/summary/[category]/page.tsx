import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categories, categoryById } from "@/content/categories";
import type { CategoryId } from "@/content/types";
import { summaries } from "@/components/summary";
import { T } from "@/lib/lang";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/summary/[category]">): Promise<Metadata> {
  const { category } = await params;
  const c = categoryById[category as CategoryId];
  return c ? { title: `${c.title} cheat sheet`, description: c.description } : {};
}

export default async function SummaryPage({ params }: PageProps<"/summary/[category]">) {
  const { category } = await params;
  const c = categoryById[category as CategoryId];
  if (!c) notFound();
  const Summary = summaries[c.id];
  const i = categories.indexOf(c);
  const prev = categories[i - 1];
  const next = categories[i + 1];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link href="/summary/" className="text-sm text-zinc-500 hover:text-brand">
          <T en="← All topics" ar="→ كل المواضيع" />
        </Link>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">
            <span className="me-2">{c.icon}</span>
            <T en={c.title} ar={c.arabicTitle} />
          </h1>
          <Link href={`/c/${c.id}/`} className="text-sm font-medium text-brand hover:underline">
            <T en="Questions on this topic →" ar="أسئلة الموضوع ده ←" />
          </Link>
        </div>
      </div>

      <div className="space-y-5">
        <Summary />
      </div>

      <nav className="flex justify-between gap-3 border-t border-zinc-200 pt-4 text-sm dark:border-zinc-800">
        {prev ? (
          <Link href={`/summary/${prev.id}/`} className="text-zinc-600 hover:text-brand dark:text-zinc-400">
            <T en={`← ${prev.title}`} ar={`→ ${prev.arabicTitle}`} />
          </Link>
        ) : <span />}
        {next && (
          <Link href={`/summary/${next.id}/`} className="font-medium text-brand hover:underline">
            <T en={`${next.title} →`} ar={`${next.arabicTitle} ←`} />
          </Link>
        )}
      </nav>
    </div>
  );
}

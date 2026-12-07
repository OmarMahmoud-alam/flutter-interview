import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categories, categoryById } from "@/content/categories";
import type { CategoryId } from "@/content/types";
import { toViews } from "@/lib/data";
import { getQuestionsByCategory } from "@/lib/questions";
import { QuestionExplorer } from "@/components/QuestionExplorer";
import { T } from "@/lib/lang";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/c/[category]">): Promise<Metadata> {
  const { category } = await params;
  const c = categoryById[category as CategoryId];
  return c ? { title: `${c.title} interview questions`, description: c.description } : {};
}

export default async function CategoryPage({ params }: PageProps<"/c/[category]">) {
  const { category } = await params;
  const c = categoryById[category as CategoryId];
  if (!c) notFound();
  const questions = await toViews(getQuestionsByCategory(c.id));

  return (
    <div className="space-y-6">
      <div>
        <Link href="/" className="text-sm text-zinc-500 hover:text-brand"><T en="← All categories" ar="→ كل الأقسام" /></Link>
        <div className="mt-3 flex items-center gap-3">
          <span className="text-3xl">{c.icon}</span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight"><T en={c.title} ar={c.arabicTitle} /></h1>
            <p dir="rtl" className="lang-en font-arabic text-sm text-zinc-500">{c.arabicTitle}</p>
            <p dir="ltr" className="lang-ar text-sm text-zinc-500">{c.title}</p>
          </div>
        </div>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400"><T en={c.description} ar={c.arabicDescription} /></p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium text-brand">
          <Link href={`/summary/${c.id}/`} className="hover:underline">
            <T en="Visual summary →" ar="الملخص بالرسم ←" />
          </Link>
          <Link href={`/quiz/?c=${c.id}`} className="hover:underline">
            <T en={`Quiz me on ${c.title} →`} ar={`اختبرني في ${c.arabicTitle} ←`} />
          </Link>
        </div>
      </div>
      <QuestionExplorer questions={questions} />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { categories } from "@/content/categories";
import { T } from "@/lib/lang";

export const metadata: Metadata = {
  title: "Visual cheat sheet",
  description: "Every interview topic summarised as diagrams: SOLID, Clean Architecture, the three trees, event loop, BLoC, testing pyramid and more.",
};

export default function SummaryIndex() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight"><T en="Visual cheat sheet" ar="ملخص بالرسم" /></h1>
        <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
          <T
            en="Pick a topic. Each one is a few diagrams you can read in a couple of minutes."
            ar="اختار موضوع. كل موضوع شوية رسومات تقراها في دقيقتين."
          />
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/summary/${c.id}/`}
            className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 hover:border-brand/50 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <span className="text-xl">{c.icon}</span>
            <span className="font-medium"><T en={c.title} ar={c.arabicTitle} /></span>
          </Link>
        ))}
      </div>
    </div>
  );
}

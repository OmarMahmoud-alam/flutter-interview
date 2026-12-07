import type { Metadata } from "next";
import { categories } from "@/content/categories";
import { getAllQuestions } from "@/lib/questions";
import { ProgressView } from "@/components/ProgressView";

export const metadata: Metadata = { title: "Your progress" };

export default function ProgressPage() {
  const all = getAllQuestions();
  const rows = categories.map((c) => ({
    category: c,
    questions: all.filter((q) => q.category === c.id).map((q) => ({ id: q.id, question: q.question, questionAr: q.questionAr })),
  }));
  return <ProgressView rows={rows} />;
}

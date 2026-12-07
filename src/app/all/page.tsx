import type { Metadata } from "next";
import { toViews } from "@/lib/data";
import { getAllQuestions } from "@/lib/questions";
import { QuestionExplorer } from "@/components/QuestionExplorer";
import { T } from "@/lib/lang";

export const metadata: Metadata = { title: "All questions" };

export default async function AllPage() {
  const questions = await toViews(getAllQuestions());
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight"><T en="All questions" ar="كل الأسئلة" /></h1>
      <QuestionExplorer questions={questions} showCategoryFilter />
    </div>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { toViews } from "@/lib/data";
import { getAllQuestions } from "@/lib/questions";
import { Quiz } from "@/components/Quiz";

export const metadata: Metadata = { title: "Quiz" };

export default async function QuizPage() {
  const questions = await toViews(getAllQuestions());
  return (
    <Suspense>
      <Quiz questions={questions} />
    </Suspense>
  );
}

import type { Metadata } from "next";
import { toViews } from "@/lib/data";
import { getAllQuestions } from "@/lib/questions";
import { MockInterview } from "@/components/MockInterview";

export const metadata: Metadata = { title: "Mock interview" };

export default async function MockPage() {
  const questions = await toViews(getAllQuestions());
  return <MockInterview questions={questions} />;
}

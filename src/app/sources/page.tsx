import type { Metadata } from "next";
import Link from "next/link";
import { getAllQuestions } from "@/lib/questions";
import { T } from "@/lib/lang";

export const metadata: Metadata = { title: "Sources" };

/** Extra references used while researching topics (not tied to a single question). */
const research = [
  { title: "dev.to — Flutter Interview Questions series (Anurag Dubey)", url: "https://dev.to/anurag_dev/flutter-interview-questions-2026-part-5-architecture-design-patterns-4o5l" },
  { title: "Kodeco — Flutter Interview Questions and Answers", url: "https://www.kodeco.com/10971345-flutter-interview-questions-and-answers" },
  { title: "Hyring — Flutter Interview Questions (2026)", url: "https://hyring.com/jobseeker-toolkit/interview-questions/technical/flutter" },
  { title: "Hyring — Dart Interview Questions (2026)", url: "https://hyring.com/jobseeker-toolkit/interview-questions/technical/dart" },
  { title: "Lemon.io — Flutter interview questions", url: "https://lemon.io/interview-questions/flutter/" },
  { title: "Educative — Flutter coding interview questions", url: "https://www.educative.io/blog/flutter-coding-interview-questions" },
  { title: "Coddy — SOLID & design patterns questions", url: "https://coddy.tech/interview-questions/oops/solid-design-patterns" },
  { title: "Indeed — SOLID principles interview questions", url: "https://in.indeed.com/career-advice/interviewing/solid-principles-interview-questions" },
  { title: "LinkedIn — flutter_interview_topics post", url: "https://www.linkedin.com/posts/raj-vishwakarma0159_github-debasmitasarkar-flutterinterviewtopics-activity-7046029284653576193-44cg" },
  { title: "Fullscale — AI-proof interview questions for Flutter developers", url: "https://fullscale.io/blog/flutter-developer-interview-questions/" },
];

export default function SourcesPage() {
  const counts = new Map<string, { title: string; count: number }>();
  for (const q of getAllQuestions()) {
    for (const s of q.sources ?? []) {
      const entry = counts.get(s.url) ?? { title: s.title, count: 0 };
      entry.count++;
      counts.set(s.url, entry);
    }
  }
  const linked = [...counts.entries()].sort((a, b) => b[1].count - a[1].count);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight"><T en="Sources" ar="المصادر" /></h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          <T
            en="Questions were collected from public posts, articles, repositories and threads where developers share what they were asked. Answers on this site are written independently — follow the links for the original discussions."
            ar="الأسئلة متجمعة من بوستات ومقالات وrepos ونقاشات عامة المطورين بيحكوا فيها اتسألوا في ايه. الإجابات اللي هنا مكتوبة بشكل مستقل، وتقدر تفتح اللينكات تشوف النقاش الأصلي."
          />
        </p>
      </div>

      <section>
        <h2 className="mb-3 font-semibold"><T en="Linked from questions" ar="مربوطة بأسئلة" /></h2>
        <ul className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {linked.map(([url, { title, count }]) => (
            <li key={url} className="flex items-center justify-between gap-4 p-3 text-sm">
              <a href={url} dir="ltr" target="_blank" rel="noopener noreferrer" className="hover:text-brand hover:underline">
                {title} ↗
              </a>
              <span className="shrink-0 text-xs text-zinc-500"><T en={`${count} question${count === 1 ? "" : "s"}`} ar={`${count} سؤال`} /></span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 font-semibold"><T en="Also used for research" ar="مصادر تانية للبحث" /></h2>
        <ul className="space-y-1.5 text-sm">
          {research.map((r) => (
            <li key={r.url}>
              <a href={r.url} dir="ltr" target="_blank" rel="noopener noreferrer" className="text-zinc-600 hover:text-brand hover:underline dark:text-zinc-400">
                {r.title} ↗
              </a>
            </li>
          ))}
        </ul>
      </section>

      <Link href="/" className="inline-block text-sm text-brand hover:underline"><T en="← Back to categories" ar="→ ارجع للأقسام" /></Link>
    </div>
  );
}

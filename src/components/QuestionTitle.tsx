import { T } from "@/lib/lang";
import { InlineCode } from "./InlineCode";

/** The question in the active language (Arabic falls back to English if not translated yet). */
export function QuestionTitle({ q }: { q: { question: string; questionAr?: string } }) {
  return <T en={<InlineCode text={q.question} />} ar={<InlineCode text={q.questionAr ?? q.question} />} />;
}

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { categories, categoryById } from "@/content/categories";
import { LEVELS, type CategoryId, type Level } from "@/content/types";
import type { QuestionView } from "@/lib/data";
import { setStatus, useProgress } from "@/lib/progress";
import { T } from "@/lib/lang";
import { QuestionTitle } from "./QuestionTitle";
import { LevelBadge } from "./LevelBadge";
import { QuestionBody } from "./QuestionBody";

type Pool = "all" | "new" | "review";
type Answer = { id: string; knew: boolean };

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function Quiz({ questions }: { questions: QuestionView[] }) {
  const params = useSearchParams();
  const initialCat = params.get("c") as CategoryId | null;
  const progress = useProgress();

  const [cats, setCats] = useState<CategoryId[]>(
    initialCat && categoryById[initialCat] ? [initialCat] : [],
  );
  const [levels, setLevels] = useState<Level[]>([]);
  const [pool, setPool] = useState<Pool>("all");
  const [count, setCount] = useState(10);

  const [deck, setDeck] = useState<QuestionView[] | null>(null);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState<Answer[]>([]);

  const eligible = questions.filter((q) => {
    if (cats.length && !cats.includes(q.category)) return false;
    if (levels.length && !levels.includes(q.level)) return false;
    if (pool === "new" && progress[q.id]) return false;
    if (pool === "review" && progress[q.id] !== "review") return false;
    return true;
  });

  function start(list: QuestionView[]) {
    setDeck(list);
    setIndex(0);
    setRevealed(false);
    setAnswers([]);
    window.scrollTo({ top: 0 });
  }

  function grade(knew: boolean) {
    const q = deck![index];
    setStatus(q.id, knew ? "known" : "review");
    setAnswers((a) => [...a, { id: q.id, knew }]);
    setIndex((i) => i + 1);
    setRevealed(false);
    window.scrollTo({ top: 0 });
  }

  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm transition ${
      active
        ? "border-brand bg-brand text-white"
        : "border-zinc-300 text-zinc-700 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-300"
    }`;

  // ---------- Setup ----------
  if (!deck) {
    return (
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight"><T en="Quiz mode" ar="وضع الاختبار" /></h1>
          <p className="mt-1 text-zinc-600 dark:text-zinc-400">
            <T
              en="Read the question, answer it out loud like in a real interview, then reveal and grade yourself."
              ar="اقرا السؤال وجاوب بصوت عالي كأنك في إنترفيو حقيقي، وبعدين اكشف الإجابة وقيّم نفسك."
            />
          </p>
        </div>

        <Section title={<T en="Categories" ar="الأقسام" />} hint={<T en="none selected = all" ar="لو ما اخترتش حاجة = الكل" />}>
          {categories.map((c) => (
            <button
              key={c.id}
              className={chip(cats.includes(c.id))}
              onClick={() => setCats((cs) => (cs.includes(c.id) ? cs.filter((x) => x !== c.id) : [...cs, c.id]))}
            >
              {c.icon} <T en={c.title} ar={c.arabicTitle} />
            </button>
          ))}
        </Section>

        <Section title={<T en="Level" ar="المستوى" />} hint={<T en="none selected = all" ar="لو ما اخترتش حاجة = الكل" />}>
          {LEVELS.map((l) => (
            <button
              key={l}
              className={`${chip(levels.includes(l))} capitalize`}
              onClick={() => setLevels((ls) => (ls.includes(l) ? ls.filter((x) => x !== l) : [...ls, l]))}
            >
              {l}
            </button>
          ))}
        </Section>

        <Section title={<T en="Questions from" ar="الأسئلة من" />}>
          <button className={chip(pool === "all")} onClick={() => setPool("all")}><T en="Everything" ar="الكل" /></button>
          <button className={chip(pool === "new")} onClick={() => setPool("new")}><T en="Not reviewed yet" ar="اللي ما اتراجعش" /></button>
          <button className={chip(pool === "review")} onClick={() => setPool("review")}><T en="Marked for review" ar="المحتاج مراجعة" /></button>
        </Section>

        <Section title={<T en="How many" ar="العدد" />}>
          {[5, 10, 20, 50].map((n) => (
            <button key={n} className={chip(count === n)} onClick={() => setCount(n)}>
              {n}
            </button>
          ))}
        </Section>

        <div className="flex items-center gap-4">
          <button
            disabled={eligible.length === 0}
            onClick={() => start(shuffle(eligible).slice(0, count))}
            className="rounded-xl bg-brand px-6 py-3 font-medium text-white hover:opacity-90 disabled:opacity-40"
          >
            <T en="Start quiz" ar="ابدأ الاختبار" />
          </button>
          <span className="text-sm text-zinc-500">
            <T en={`${eligible.length} matching question${eligible.length === 1 ? "" : "s"}`} ar={`${eligible.length} سؤال مطابق`} />
          </span>
        </div>
      </div>
    );
  }

  // ---------- Results ----------
  if (index >= deck.length) {
    const knew = answers.filter((a) => a.knew).length;
    const missed = deck.filter((q) => answers.find((a) => a.id === q.id && !a.knew));
    const pct = Math.round((knew / deck.length) * 100);
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-5xl font-semibold tracking-tight">{pct}%</div>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            <T en={`You knew ${knew} of ${deck.length} questions.`} ar={`عرفت ${knew} من ${deck.length} سؤال.`} />
          </p>
          <p dir="rtl" className="font-arabic mt-1 text-sm text-zinc-500">
            {pct >= 80 ? "عاش! مستواك ممتاز 👏" : pct >= 50 ? "كويس، راجع اللي فاتك وهتبقى تمام 💪" : "ولا يهمك، راجع الأسئلة دي وجرب تاني 📚"}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {missed.length > 0 && (
              <button onClick={() => start(shuffle(missed))} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white">
                <T en={`Retry the ${missed.length} I missed`} ar={`أعيد الـ ${missed.length} اللي فاتوني`} />
              </button>
            )}
            <button
              onClick={() => setDeck(null)}
              className="rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium dark:border-zinc-700"
            >
              <T en="New quiz" ar="اختبار جديد" />
            </button>
          </div>
        </div>
        {missed.length > 0 && (
          <div>
            <h2 className="mb-3 font-semibold"><T en="To review" ar="محتاج تراجعهم" /></h2>
            <ul className="space-y-2">
              {missed.map((q) => (
                <li key={q.id}>
                  <Link href={`/q/${q.id}/`} className="block rounded-xl border border-zinc-200 bg-white p-3 text-sm hover:border-brand dark:border-zinc-800 dark:bg-zinc-900">
                    <QuestionTitle q={q} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  // ---------- Flashcard ----------
  const q = deck[index];
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between text-sm text-zinc-500">
        <span>
          <T en="Question" ar="سؤال" /> {index + 1} / {deck.length}
        </span>
        <button onClick={() => setDeck(null)} className="hover:text-brand"><T en="End quiz" ar="إنهاء الاختبار" /></button>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div className="h-full bg-brand transition-all" style={{ width: `${(index / deck.length) * 100}%` }} />
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-4 flex items-center gap-2">
          <LevelBadge level={q.level} />
          <span className="text-xs text-zinc-500">
            {categoryById[q.category].icon} <T en={categoryById[q.category].title} ar={categoryById[q.category].arabicTitle} />
          </span>
        </div>
        <h2 className="text-xl font-semibold leading-snug sm:text-2xl"><QuestionTitle q={q} /></h2>

        {!revealed ? (
          <button
            onClick={() => setRevealed(true)}
            className="mt-8 w-full rounded-xl border-2 border-dashed border-zinc-300 py-10 text-zinc-500 hover:border-brand hover:text-brand dark:border-zinc-700"
          >
            <T en="Think about your answer, then click to reveal" ar="فكّر في إجابتك، وبعدين دوس عشان تشوف الإجابة" />
          </button>
        ) : (
          <div className="mt-6 border-t border-zinc-100 pt-6 dark:border-zinc-800">
            <QuestionBody q={q} />
          </div>
        )}
      </div>

      {revealed && (
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => grade(false)} className="rounded-xl bg-amber-500 py-3 font-medium text-white hover:opacity-90">
            ↻ <T en="Need to review" ar="محتاج أراجعه" />
          </button>
          <button onClick={() => grade(true)} className="rounded-xl bg-emerald-600 py-3 font-medium text-white hover:opacity-90">
            ✓ <T en="I knew it" ar="كنت عارفه" />
          </button>
        </div>
      )}
    </div>
  );
}

function Section({ title, hint, children }: { title: React.ReactNode; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline gap-2">
        <h2 className="font-medium">{title}</h2>
        {hint && <span className="text-xs text-zinc-500">{hint}</span>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

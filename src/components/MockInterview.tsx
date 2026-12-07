"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { categoryById } from "@/content/categories";
import { LEVELS, type CategoryId, type Level } from "@/content/types";
import type { QuestionView } from "@/lib/data";
import { setStatus, useProgress, type ProgressMap } from "@/lib/progress";
import { T, useLang } from "@/lib/lang";
import { QuestionTitle } from "./QuestionTitle";
import { LevelBadge } from "./LevelBadge";
import { QuestionBody } from "./QuestionBody";

type Grade = "nailed" | "partly" | "missed";
type Turn = { id: string; seconds: number; grade: Grade };
type Session = { at: string; level: Level; score: number; count: number; minutes: number };

const HISTORY_KEY = "fi-mock-history-v1";
const LENGTHS = [
  { n: 6, en: "Short · 6", ar: "قصير · 6" },
  { n: 10, en: "Standard · 10", ar: "عادي · 10" },
  { n: 15, en: "Long · 15", ar: "طويل · 15" },
];

/**
 * The order of topics in a real interview, per level. Each slot is a group of categories;
 * one question is drawn per slot. A behavioral question always closes the interview.
 */
const BLUEPRINT: Record<Level, CategoryId[][]> = {
  junior: [
    ["flutter-core"], ["dart"], ["state-management"], ["oop"], ["async-networking"],
    ["flutter-core"], ["navigation-testing"], ["debugging"], ["dart"], ["solid", "design-patterns"],
    ["performance"], ["release", "firebase"], ["security"], ["scenarios"],
  ],
  mid: [
    ["dart"], ["flutter-core"], ["state-management"], ["async-networking"], ["architecture"],
    ["performance"], ["native", "navigation-testing"], ["system-design"], ["debugging"],
    ["solid", "design-patterns", "oop"], ["security"], ["release", "firebase"], ["ai"], ["scenarios"],
  ],
  senior: [
    ["flutter-core"], ["dart"], ["architecture"], ["state-management"], ["system-design"],
    ["performance"], ["native"], ["security"], ["system-design"], ["release"],
    ["design-patterns", "solid"], ["ai"], ["async-networking", "firebase"], ["debugging", "navigation-testing"],
  ],
};

const isBehavioral = (q: QuestionView) => q.category === "scenarios" && q.tags.includes("behavioral");

/** Seconds you'd normally get for this question in an interview. */
function budget(q: QuestionView) {
  if (q.category === "system-design") return q.level === "senior" ? 12 * 60 : 8 * 60;
  return { junior: 3, mid: 4, senior: 5 }[q.level] * 60;
}

function shuffle<X>(arr: X[]): X[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Questions not yet known come first, then the rest, each group shuffled. */
function ranked(list: QuestionView[], progress: ProgressMap) {
  return [...shuffle(list.filter((q) => progress[q.id] !== "known")), ...shuffle(list.filter((q) => progress[q.id] === "known"))];
}

function buildInterview(all: QuestionView[], level: Level, count: number, progress: ProgressMap): QuestionView[] {
  const li = LEVELS.indexOf(level);
  const used = new Set<string>();
  const pick = (pool: QuestionView[]) => {
    const q = ranked(pool.filter((x) => !used.has(x.id)), progress)[0];
    if (q) used.add(q.id);
    return q;
  };
  const technical = all.filter((q) => !isBehavioral(q));

  const deck: QuestionView[] = [];
  // Warm-up: one level below (or the same level for juniors).
  const warm = pick(technical.filter((q) => LEVELS.indexOf(q.level) === Math.max(0, li - 1) && q.category === BLUEPRINT[level][0][0]));
  if (warm) deck.push(warm);

  for (const slot of BLUEPRINT[level].slice(1)) {
    if (deck.length >= count - 1) break;
    const inSlot = technical.filter((q) => slot.includes(q.category));
    const q =
      pick(inSlot.filter((x) => x.level === level)) ??
      pick(inSlot.filter((x) => Math.abs(LEVELS.indexOf(x.level) - li) === 1));
    if (q) deck.push(q);
  }
  // Fill any gap with same-level questions from anywhere.
  while (deck.length < count - 1) {
    const q = pick(technical.filter((x) => x.level === level));
    if (!q) break;
    deck.push(q);
  }
  const behavioral = all.filter(isBehavioral);
  const closing =
    pick(behavioral.filter((q) => q.level === level)) ?? pick(behavioral.filter((q) => LEVELS.indexOf(q.level) < li));
  if (closing) deck.push(closing);
  return deck;
}

// Past sessions in localStorage, read through an external store so the first render matches the server.
const NO_HISTORY: Session[] = [];
const historyListeners = new Set<() => void>();
let historyCache: Session[] | null = null;
function readHistory(): Session[] {
  if (historyCache) return historyCache;
  try {
    historyCache = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]") as Session[];
  } catch {
    historyCache = [];
  }
  return historyCache;
}
function saveHistory(h: Session[]) {
  historyCache = h;
  localStorage.setItem(HISTORY_KEY, JSON.stringify(h));
  historyListeners.forEach((l) => l());
}
function subscribeHistory(l: () => void) {
  historyListeners.add(l);
  return () => {
    historyListeners.delete(l);
  };
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function MockInterview({ questions }: { questions: QuestionView[] }) {
  const progress = useProgress();
  const lang = useLang();
  const [level, setLevel] = useState<Level>("mid");
  const [count, setCount] = useState(10);
  const [timed, setTimed] = useState(true);

  const [deck, setDeck] = useState<QuestionView[] | null>(null);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [notes, setNotes] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [questionStart, setQuestionStart] = useState(0);
  const [interviewStart, setInterviewStart] = useState(0);
  const [now, setNow] = useState(0);
  const history = useSyncExternalStore(subscribeHistory, readHistory, () => NO_HISTORY);

  const running = deck !== null && index < deck.length && !revealed;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [running]);

  function start() {
    const d = buildInterview(questions, level, count, progress);
    const t = Date.now();
    setDeck(d);
    setIndex(0);
    setRevealed(false);
    setNotes("");
    setTurns([]);
    setInterviewStart(t);
    setQuestionStart(t);
    setNow(t);
    window.scrollTo({ top: 0 });
  }

  function reveal() {
    setNow(Date.now());
    setRevealed(true);
  }

  function grade(g: Grade) {
    const q = deck![index];
    setStatus(q.id, g === "nailed" ? "known" : "review");
    const nextTurns = [...turns, { id: q.id, seconds: Math.round((now - questionStart) / 1000), grade: g }];
    setTurns(nextTurns);
    const t = Date.now();
    if (index + 1 >= deck!.length) {
      const session: Session = {
        at: new Date().toISOString(),
        level,
        score: scoreOf(nextTurns),
        count: nextTurns.length,
        minutes: Math.round((t - interviewStart) / 60000),
      };
      saveHistory([session, ...history].slice(0, 10));
    }
    setIndex((i) => i + 1);
    setRevealed(false);
    setNotes("");
    setQuestionStart(t);
    setNow(t);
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
          <h1 className="text-2xl font-semibold tracking-tight"><T en="Mock interview" ar="إنترفيو تجريبي" /></h1>
          <p className="mt-1 text-zinc-600 dark:text-zinc-400">
            <T
              en="A realistic interview for your level: a warm-up, core technical topics, design and architecture, and a behavioral question at the end. Each question has a time budget. Answer out loud (or type notes), then compare with the model answer."
              ar="إنترفيو شبه الحقيقي على مستواك: سؤال تسخين، وبعدين المواضيع التقنية الأساسية، والتصميم والـ architecture، وسؤال شخصي في الآخر. كل سؤال ليه وقت. جاوب بصوت عالي (أو اكتب نقط)، وبعدين قارن بالإجابة."
            />
          </p>
        </div>

        <Section title={<T en="Position level" ar="مستوى الوظيفة" />}>
          {LEVELS.map((l) => (
            <button key={l} className={`${chip(level === l)} capitalize`} onClick={() => setLevel(l)}>
              {l}
            </button>
          ))}
        </Section>

        <Section title={<T en="Length" ar="الطول" />}>
          {LENGTHS.map((x) => (
            <button key={x.n} className={chip(count === x.n)} onClick={() => setCount(x.n)}>
              <T en={x.en} ar={x.ar} />
            </button>
          ))}
        </Section>

        <Section title={<T en="Timer" ar="العداد" />}>
          <button className={chip(timed)} onClick={() => setTimed(true)}><T en="On" ar="شغال" /></button>
          <button className={chip(!timed)} onClick={() => setTimed(false)}><T en="Off" ar="مقفول" /></button>
        </Section>

        <button onClick={start} className="rounded-xl bg-brand px-6 py-3 font-medium text-white hover:opacity-90">
          <T en="Start interview" ar="ابدأ الإنترفيو" />
        </button>

        {history.length > 0 && (
          <div>
            <h2 className="mb-3 font-semibold"><T en="Previous interviews" ar="الإنترفيوهات اللي فاتت" /></h2>
            <ul className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white text-sm dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
              {history.map((s) => (
                <li key={s.at} className="flex items-center justify-between gap-3 p-3">
                  <span className="flex items-center gap-2">
                    <LevelBadge level={s.level} />
                    <span className="text-zinc-500" dir="ltr">{new Date(s.at).toLocaleDateString()}</span>
                  </span>
                  <span className="text-zinc-500">
                    <T en={`${s.count} questions · ${s.minutes} min`} ar={`${s.count} سؤال · ${s.minutes} دقيقة`} />
                  </span>
                  <span className="font-semibold">{s.score}%</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  // ---------- Results ----------
  if (index >= deck.length) {
    const score = scoreOf(turns);
    const total = turns.reduce((s, t) => s + t.seconds, 0);
    const weak = [...new Set(turns.filter((t) => t.grade !== "nailed").map((t) => deck.find((q) => q.id === t.id)!.category))];
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-5xl font-semibold tracking-tight">{score}%</div>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            <T
              en={`${turns.filter((t) => t.grade === "nailed").length} nailed · ${turns.filter((t) => t.grade === "partly").length} partly · ${turns.filter((t) => t.grade === "missed").length} missed — ${fmt(total)} total`}
              ar={`${turns.filter((t) => t.grade === "nailed").length} تمام · ${turns.filter((t) => t.grade === "partly").length} نص نص · ${turns.filter((t) => t.grade === "missed").length} فاتوني — ${fmt(total)} إجمالي`}
            />
          </p>
          <p dir="rtl" className="font-arabic mt-2 text-sm text-zinc-500">
            {score >= 80
              ? "جاهز للإنترفيو ده 👏 جرب مستوى أعلى."
              : score >= 55
                ? "قريب جداً 💪 راجع الأسئلة اللي تحت واعمل إنترفيو تاني."
                : "لسه محتاج مراجعة 📚 ابدأ بالأقسام الضعيفة اللي تحت."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button onClick={start} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white">
              <T en="Another interview" ar="إنترفيو تاني" />
            </button>
            <button onClick={() => setDeck(null)} className="rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium dark:border-zinc-700">
              <T en="Change settings" ar="غيّر الإعدادات" />
            </button>
          </div>
        </div>

        {weak.length > 0 && (
          <div>
            <h2 className="mb-3 font-semibold"><T en="Topics to work on" ar="مواضيع محتاجة شغل" /></h2>
            <div className="flex flex-wrap gap-2">
              {weak.map((c) => (
                <Link key={c} href={`/c/${c}/`} className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm hover:border-brand dark:border-zinc-700">
                  {categoryById[c].icon} <T en={categoryById[c].title} ar={categoryById[c].arabicTitle} />
                </Link>
              ))}
            </div>
          </div>
        )}

        <div>
          <h2 className="mb-3 font-semibold"><T en="Question by question" ar="سؤال سؤال" /></h2>
          <ul className="space-y-2">
            {turns.map((t, i) => {
              const q = deck[i];
              const over = t.seconds > budget(q);
              return (
                <li key={t.id}>
                  <Link href={`/q/${q.id}/`} className="flex items-start gap-3 rounded-xl border border-zinc-200 bg-white p-3 text-sm hover:border-brand dark:border-zinc-800 dark:bg-zinc-900">
                    <span className="mt-0.5 shrink-0">{t.grade === "nailed" ? "✅" : t.grade === "partly" ? "🟡" : "❌"}</span>
                    <span className="flex-1"><QuestionTitle q={q} /></span>
                    <span dir="ltr" className={`shrink-0 tabular-nums ${over ? "text-rose-600 dark:text-rose-400" : "text-zinc-500"}`}>
                      {fmt(t.seconds)} / {fmt(budget(q))}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    );
  }

  // ---------- Interview ----------
  const q = deck[index];
  const elapsed = Math.max(0, Math.round((now - questionStart) / 1000));
  const limit = budget(q);
  const over = elapsed > limit;
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between text-sm text-zinc-500">
        <span>
          <T en="Question" ar="سؤال" /> {index + 1} / {deck.length}
          {index === 0 && <span className="ms-2"><T en="· warm-up" ar="· تسخين" /></span>}
          {isBehavioral(q) && <span className="ms-2"><T en="· behavioral" ar="· سؤال شخصي" /></span>}
        </span>
        <span className="flex items-center gap-4">
          <span dir="ltr" className="tabular-nums"><T en="Total" ar="الإجمالي" /> {fmt(Math.round((now - interviewStart) / 1000))}</span>
          <button onClick={() => setDeck(null)} className="hover:text-brand"><T en="End" ar="إنهاء" /></button>
        </span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div className="h-full bg-brand transition-all" style={{ width: `${(index / deck.length) * 100}%` }} />
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <LevelBadge level={q.level} />
          <span className="text-xs text-zinc-500">
            {categoryById[q.category].icon} <T en={categoryById[q.category].title} ar={categoryById[q.category].arabicTitle} />
          </span>
          {timed && (
            <span
              dir="ltr"
              className={`ms-auto rounded-full px-2.5 py-1 text-sm font-medium tabular-nums ${
                over ? "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300" : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
              }`}
            >
              {over ? `+${fmt(elapsed - limit)}` : fmt(limit - elapsed)}
            </span>
          )}
        </div>
        <h2 className="text-xl font-semibold leading-snug sm:text-2xl"><QuestionTitle q={q} /></h2>

        {!revealed ? (
          <div className="mt-6 space-y-3">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={5}
              dir="auto"
              placeholder={lang === "ar" ? "إجابتك: قولها بصوت عالي، أو اكتب النقط الأساسية هنا…" : "Your answer: say it out loud, or jot the key points here…"}
              className="w-full rounded-xl border border-zinc-300 bg-transparent p-3 text-sm outline-none focus:border-brand dark:border-zinc-700"
            />
            <button onClick={reveal} className="w-full rounded-xl bg-zinc-900 py-3 font-medium text-white hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900">
              <T en="I'm done — show the model answer" ar="خلصت — وريني الإجابة" />
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-6 border-t border-zinc-100 pt-6 dark:border-zinc-800">
            {notes.trim() && (
              <div className="rounded-xl bg-zinc-50 p-4 text-sm dark:bg-zinc-950">
                <div className="mb-1 text-xs font-medium text-zinc-500"><T en="Your notes" ar="النقط بتاعتك" /></div>
                <p dir="auto" className="whitespace-pre-wrap">{notes}</p>
              </div>
            )}
            <QuestionBody q={q} />
          </div>
        )}
      </div>

      {revealed && (
        <div className="grid grid-cols-3 gap-3">
          <button onClick={() => grade("missed")} className="rounded-xl bg-rose-600 py-3 text-sm font-medium text-white hover:opacity-90">
            ✗ <T en="Missed it" ar="فاتني" />
          </button>
          <button onClick={() => grade("partly")} className="rounded-xl bg-amber-500 py-3 text-sm font-medium text-white hover:opacity-90">
            ~ <T en="Partly" ar="نص نص" />
          </button>
          <button onClick={() => grade("nailed")} className="rounded-xl bg-emerald-600 py-3 text-sm font-medium text-white hover:opacity-90">
            ✓ <T en="Nailed it" ar="جبته" />
          </button>
        </div>
      )}
    </div>
  );
}

function scoreOf(turns: Turn[]) {
  if (!turns.length) return 0;
  const pts = turns.reduce((s, t) => s + (t.grade === "nailed" ? 1 : t.grade === "partly" ? 0.5 : 0), 0);
  return Math.round((pts / turns.length) * 100);
}

function Section({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-2 font-medium">{title}</h2>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

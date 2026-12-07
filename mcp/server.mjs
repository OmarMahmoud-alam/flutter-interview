#!/usr/bin/env node
/*
 * Flutter Interview — MCP server (stdio, no dependencies).
 *
 * Lets an AI assistant (Claude Code, Claude Desktop, Cursor…) run review
 * sessions from the question bank in src/content/questions/*.md.
 * It only reads the question files; it writes nothing but its own
 * progress file (.practice/progress.json).
 *
 * Run:  node mcp/server.mjs
 */
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const QUESTIONS_DIR = path.join(ROOT, "src/content/questions");
const CATEGORIES_FILE = path.join(ROOT, "src/content/categories.ts");
const PROGRESS_FILE = process.env.FI_PROGRESS_FILE ?? path.join(ROOT, ".practice/progress.json");
const LEVELS = ["junior", "mid", "senior"];

// ---------------------------------------------------------------- data

/** Category order and titles, read from categories.ts so the site stays the single source. */
function loadCategories() {
  const src = fs.readFileSync(CATEGORIES_FILE, "utf8");
  const out = [];
  const re = /id:\s*"([^"]+)",\s*title:\s*"([^"]+)",\s*arabicTitle:\s*"([^"]+)"/g;
  for (const m of src.matchAll(re)) out.push({ id: m[1], title: m[2], arabicTitle: m[3] });
  return out;
}

/** Same format as src/lib/questions.ts. */
function parseFile(category, text) {
  return text
    .split(/^@@@ /m)
    .slice(1)
    .map((block) => {
      const [header, ...rest] = block.split("\n");
      const [id, level, tags = ""] = header.split("|").map((s) => s.trim());
      const sections = {};
      let current = "";
      for (const line of rest) {
        const m = line.match(/^@@(QAR|Q|A|AR|CODE|FOLLOW|SOURCE)\s*$/);
        if (m) {
          current = m[1];
          sections[current] = "";
        } else if (current) {
          sections[current] += line + "\n";
        }
      }
      const list = (s) =>
        (s ?? "")
          .split("\n")
          .map((l) => l.replace(/^-\s*/, "").trim())
          .filter(Boolean);
      return {
        id,
        category,
        level,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        question: (sections.Q ?? "").trim(),
        questionAr: (sections.QAR ?? "").trim(),
        answer: (sections.A ?? "").trim(),
        arabic: (sections.AR ?? "").trim(),
        code: (sections.CODE ?? "").trim(),
        followUps: list(sections.FOLLOW),
        sources: list(sections.SOURCE),
      };
    });
}

/** Re-read on every call so edits to the .md files show up immediately. */
function loadAll() {
  const categories = loadCategories();
  const questions = [];
  for (const c of categories) {
    const file = path.join(QUESTIONS_DIR, `${c.id}.md`);
    if (fs.existsSync(file)) questions.push(...parseFile(c.id, fs.readFileSync(file, "utf8")));
  }
  return { categories, questions };
}

function loadProgress() {
  try {
    return JSON.parse(fs.readFileSync(PROGRESS_FILE, "utf8"));
  } catch {
    return {};
  }
}

function saveProgress(progress) {
  fs.mkdirSync(path.dirname(PROGRESS_FILE), { recursive: true });
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2));
}

// ---------------------------------------------------------------- review logic

const DAY = 24 * 60 * 60 * 1000;

/**
 * Higher = should be asked sooner.
 * Weak ("review") > never seen > known but not seen for a while > known recently.
 */
function priority(q, progress, mode) {
  const p = progress[q.id];
  const jitter = Math.random() * 0.5;
  if (!p) return (mode === "weak" ? 1 : 3) + jitter;
  if (p.status === "review") return (mode === "new" ? 0.5 : 4) + jitter;
  if (mode !== "coverage") return 0.1 + jitter;
  const days = (Date.now() - new Date(p.lastSeen).getTime()) / DAY;
  return Math.min(2, days / 30) + jitter; // known: slowly comes back after ~a month
}

/**
 * Picks a batch that spreads across as many categories and topics (tags) as possible:
 * round-robin over categories (least-covered first), and inside each category
 * prefers high-priority questions whose tags aren't in the batch yet.
 */
function pickBatch({ questions, categories, progress, count, mode, cats, levels }) {
  const pool = questions.filter(
    (q) => (!cats.length || cats.includes(q.category)) && (!levels.length || levels.includes(q.level)),
  );
  const scored = pool
    .filter((q) => {
      if (mode === "weak") return progress[q.id]?.status === "review"; // only questions marked for review
      if (mode === "new") return !progress[q.id]; // only never-practised questions
      return true;
    })
    .map((q) => ({ q, score: priority(q, progress, mode) }));

  const byCat = new Map();
  for (const s of scored) {
    if (!byCat.has(s.q.category)) byCat.set(s.q.category, []);
    byCat.get(s.q.category).push(s);
  }

  const coverage = (catId) => {
    const all = pool.filter((q) => q.category === catId);
    return all.filter((q) => progress[q.id]).length / Math.max(1, all.length);
  };
  const order = categories.map((c) => c.id).filter((id) => byCat.has(id));
  order.sort((a, b) => coverage(a) - coverage(b));

  const usedTags = new Set();
  const picked = [];
  while (picked.length < count && order.some((id) => byCat.get(id).length)) {
    for (const catId of order) {
      if (picked.length >= count) break;
      const list = byCat.get(catId);
      if (!list.length) continue;
      let best = 0;
      let bestValue = -Infinity;
      list.forEach((s, i) => {
        const newTags = s.q.tags.filter((t) => !usedTags.has(t)).length;
        const value = s.score + (newTags ? 0.75 : 0);
        if (value > bestValue) {
          bestValue = value;
          best = i;
        }
      });
      const [chosen] = list.splice(best, 1);
      chosen.q.tags.forEach((t) => usedTags.add(t));
      picked.push(chosen.q);
    }
  }
  return picked;
}

function orderBatch(batch, order, categories) {
  const catIndex = Object.fromEntries(categories.map((c, i) => [c.id, i]));
  const lvl = (q) => LEVELS.indexOf(q.level);
  const copy = [...batch];
  if (order === "level") return copy.sort((a, b) => lvl(a) - lvl(b)); // stable: keeps categories mixed
  if (order === "category") return copy.sort((a, b) => catIndex[a.category] - catIndex[b.category] || lvl(a) - lvl(b));
  if (order === "random") {
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  return copy; // "mixed": the round-robin order itself
}

// ---------------------------------------------------------------- tools

const asList = (v) => (Array.isArray(v) ? v : v ? [v] : []);

function fullQuestion(q, progress) {
  const p = progress[q.id];
  return [
    `# ${q.id} · ${q.category} · ${q.level}${q.tags.length ? ` · tags: ${q.tags.join(", ")}` : ""}`,
    p ? `Your last result: ${p.status} (attempts: ${p.attempts}, last: ${p.lastSeen.slice(0, 10)})` : "Not practised yet.",
    "",
    "## Question",
    q.question,
    q.questionAr ? `\n(بالعربي: ${q.questionAr})` : "",
    "",
    "## Reference answer",
    q.answer,
    "",
    "## Arabic explanation",
    q.arabic,
    q.code ? `\n## Code\n${q.code}` : "",
    q.followUps.length ? `\n## Follow-up questions\n${q.followUps.map((f) => `- ${f}`).join("\n")}` : "",
  ]
    .filter((l) => l !== "")
    .join("\n");
}

const tools = [
  {
    name: "review_overview",
    description:
      "Shows how much of the Flutter interview question bank the user has covered: per category, how many questions exist, " +
      "how many were practised, known, or marked for review, and which topics are still untouched. Call it at the start " +
      "of a review session and when the user asks about progress.",
    inputSchema: { type: "object", properties: {} },
    run() {
      const { categories, questions } = loadAll();
      const progress = loadProgress();
      const rows = categories.map((c) => {
        const qs = questions.filter((q) => q.category === c.id);
        const seen = qs.filter((q) => progress[q.id]);
        const known = seen.filter((q) => progress[q.id].status === "known").length;
        const review = seen.length - known;
        const pct = Math.round((seen.length / Math.max(1, qs.length)) * 100);
        return { c, total: qs.length, seen: seen.length, known, review, pct };
      });
      const total = questions.length;
      const seen = rows.reduce((s, r) => s + r.seen, 0);
      const known = rows.reduce((s, r) => s + r.known, 0);
      const seenTags = new Set(questions.filter((q) => progress[q.id]).flatMap((q) => q.tags));
      const untouchedTags = [...new Set(questions.flatMap((q) => q.tags))].filter((t) => !seenTags.has(t));
      return [
        `Overall: ${seen}/${total} practised (${Math.round((seen / total) * 100)}%), ${known} known, ${seen - known} to review.`,
        "",
        "| Category | Questions | Practised | Known | To review | Coverage |",
        "|---|---|---|---|---|---|",
        ...rows.map((r) => `| ${r.c.title} (\`${r.c.id}\`) | ${r.total} | ${r.seen} | ${r.known} | ${r.review} | ${r.pct}% |`),
        "",
        `Topics (tags) not practised yet: ${untouchedTags.length}${untouchedTags.length ? ` — e.g. ${untouchedTags.slice(0, 25).join(", ")}` : ""}`,
      ].join("\n");
    },
  },
  {
    name: "start_review",
    description:
      "Builds a review batch that covers as much of the material as possible: it spreads questions across all chosen " +
      "categories and topics, prioritising questions marked 'review', then never-practised ones, then known ones not seen " +
      "for a while. Returns the questions WITHOUT answers. Ask them one at a time, wait for the user's answer, then call " +
      "get_question to compare against the reference answer, give feedback, and call record_result.",
    inputSchema: {
      type: "object",
      properties: {
        count: { type: "integer", minimum: 1, maximum: 60, description: "How many questions (default 15)." },
        categories: {
          type: "array",
          items: { type: "string" },
          description: "Category ids to include (default: all). Use review_overview to see ids.",
        },
        levels: {
          type: "array",
          items: { type: "string", enum: LEVELS },
          description: "Levels to include (default: all).",
        },
        mode: {
          type: "string",
          enum: ["coverage", "weak", "new"],
          description:
            "coverage (default): spread over everything, weak and unseen first. weak: only questions marked 'review'. new: only never-practised questions.",
        },
        order: {
          type: "string",
          enum: ["level", "mixed", "category", "random"],
          description:
            "level (default): junior → mid → senior with categories mixed. mixed: alternate categories. category: grouped by category. random: like a real interview.",
        },
      },
    },
    run(args) {
      const { categories, questions } = loadAll();
      const progress = loadProgress();
      const cats = asList(args.categories);
      const unknown = cats.filter((c) => !categories.some((k) => k.id === c));
      if (unknown.length) throw new Error(`Unknown category id(s): ${unknown.join(", ")}`);
      const batch = orderBatch(
        pickBatch({
          questions,
          categories,
          progress,
          count: args.count ?? 15,
          mode: args.mode ?? "coverage",
          cats,
          levels: asList(args.levels),
        }),
        args.order ?? "level",
        categories,
      );
      if (!batch.length) return "No questions match. Try mode 'coverage' or fewer filters.";
      const catCount = new Set(batch.map((q) => q.category)).size;
      return [
        `Review batch: ${batch.length} questions from ${catCount} categories.`,
        "Ask them one at a time. Do not show the reference answer before the user answers.",
        "",
        ...batch.map(
          (q, i) =>
            `${i + 1}. [${q.id} · ${q.category} · ${q.level}]${progress[q.id]?.status === "review" ? " (marked for review)" : ""}\n   ${q.question.replace(/\n/g, "\n   ")}`,
        ),
      ].join("\n");
    },
  },
  {
    name: "get_question",
    description:
      "Returns one question with its reference answer, Arabic explanation, code example and follow-up questions. " +
      "Use it to grade the user's answer during a review, or when the user asks about a specific question id.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "Question id, e.g. dart-05." } },
      required: ["id"],
    },
    run({ id }) {
      const q = loadAll().questions.find((x) => x.id === id);
      if (!q) throw new Error(`No question with id "${id}". Use search_questions to find ids.`);
      return fullQuestion(q, loadProgress());
    },
  },
  {
    name: "record_result",
    description:
      "Saves how the user did on a question so later reviews focus on weak spots. Use 'known' if the answer covered " +
      "the key points of the reference answer, otherwise 'review'.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        result: { type: "string", enum: ["known", "review"] },
        note: { type: "string", description: "Optional short note on what was missing." },
      },
      required: ["id", "result"],
    },
    run({ id, result, note }) {
      if (!loadAll().questions.some((q) => q.id === id)) throw new Error(`No question with id "${id}".`);
      if (!["known", "review"].includes(result)) throw new Error('result must be "known" or "review".');
      const progress = loadProgress();
      const prev = progress[id];
      progress[id] = {
        status: result,
        attempts: (prev?.attempts ?? 0) + 1,
        lastSeen: new Date().toISOString(),
        ...(note ? { note } : prev?.note ? { note: prev.note } : {}),
      };
      saveProgress(progress);
      return `Saved: ${id} → ${result} (attempt ${progress[id].attempts}).`;
    },
  },
  {
    name: "search_questions",
    description:
      "Searches the question bank (questions, answers and tags) for a topic, e.g. 'isolates', 'GlobalKey', 'Riverpod'. " +
      "Returns matching ids and questions without answers.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        category: { type: "string" },
        level: { type: "string", enum: LEVELS },
        limit: { type: "integer", minimum: 1, maximum: 30, description: "Default 8." },
      },
      required: ["query"],
    },
    run({ query, category, level, limit = 8 }) {
      const words = query.toLowerCase().split(/\s+/).filter(Boolean);
      const progress = loadProgress();
      const hits = loadAll()
        .questions.filter((q) => (!category || q.category === category) && (!level || q.level === level))
        .map((q) => {
          const inQ = `${q.question} ${q.tags.join(" ")} ${q.id}`.toLowerCase();
          const inA = q.answer.toLowerCase();
          const score = words.reduce((s, w) => s + (inQ.includes(w) ? 3 : 0) + (inA.includes(w) ? 1 : 0), 0);
          return { q, score };
        })
        .filter((h) => h.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
      if (!hits.length) return `No questions found for "${query}".`;
      return hits
        .map(
          ({ q }) =>
            `- [${q.id} · ${q.category} · ${q.level}]${progress[q.id] ? ` (${progress[q.id].status})` : ""} ${q.question.split("\n")[0]}`,
        )
        .join("\n");
    },
  },
];

const INSTRUCTIONS = `Flutter interview question bank (the questions from the user's own interview-prep site).
For a review session: call review_overview, then start_review (default 15 questions spread over all categories).
Ask ONE question at a time and never reveal the reference answer before the user replies.
After each answer: call get_question, compare with the reference answer, say briefly what was right and what was missing
(the user may answer in Egyptian Arabic; reply in the user's language), optionally ask one follow-up, then call record_result
("known" if the key points were covered, otherwise "review"). At the end, summarise strong and weak topics.`;

// ---------------------------------------------------------------- MCP over stdio (JSON-RPC 2.0, one message per line)

const SERVER_INFO = { name: "flutter-interview", version: "1.0.0" };

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

function handle(msg) {
  const { id, method, params } = msg;
  const isRequest = id !== undefined && id !== null;
  try {
    switch (method) {
      case "initialize":
        return send({
          jsonrpc: "2.0",
          id,
          result: {
            protocolVersion: params?.protocolVersion ?? "2025-06-18",
            capabilities: { tools: {} },
            serverInfo: SERVER_INFO,
            instructions: INSTRUCTIONS,
          },
        });
      case "ping":
        return send({ jsonrpc: "2.0", id, result: {} });
      case "tools/list":
        return send({
          jsonrpc: "2.0",
          id,
          result: { tools: tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) },
        });
      case "tools/call": {
        const tool = tools.find((t) => t.name === params?.name);
        if (!tool) return send({ jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown tool: ${params?.name}` } });
        try {
          const text = tool.run(params.arguments ?? {});
          return send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text }] } });
        } catch (err) {
          return send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: String(err.message ?? err) }], isError: true } });
        }
      }
      default:
        if (isRequest) send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  } catch (err) {
    if (isRequest) send({ jsonrpc: "2.0", id, error: { code: -32603, message: String(err.message ?? err) } });
  }
}

const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (line) => {
  if (!line.trim()) return;
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    return send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
  }
  (Array.isArray(msg) ? msg : [msg]).forEach(handle);
});

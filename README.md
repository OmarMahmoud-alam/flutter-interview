This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Review with an AI assistant (MCP)

`mcp/server.mjs` is a small MCP server (no dependencies) that lets Claude Code, Claude Desktop, Cursor or any MCP client run review sessions from the questions in `src/content/questions/*.md`. It only reads the question files and saves your results to `.practice/progress.json` (git-ignored, separate from the site's browser progress).

Tools:

| Tool | What it does |
|---|---|
| `review_overview` | Coverage per category: practised, known, to review, untouched topics |
| `start_review` | A batch spread over all categories and topics (`count`, `categories`, `levels`, `mode`: coverage/weak/new, `order`: level/mixed/category/random) |
| `get_question` | One question with the reference answer, Arabic explanation and code |
| `record_result` | Saves `known` / `review` so later sessions focus on weak spots |
| `search_questions` | Find questions by topic |

**Claude Code** (available from any folder):

```bash
claude mcp add --scope user flutter-interview -- node "$PWD/mcp/server.mjs"
```

**Claude Desktop / Cursor**: add to the client's MCP config (use the absolute path):

```json
{ "mcpServers": { "flutter-interview": { "command": "node", "args": ["/absolute/path/to/flutter-interview/mcp/server.mjs"] } } }
```

Then ask, for example: "Start a review session, 15 questions" or "Quiz me on my weak questions in state management".

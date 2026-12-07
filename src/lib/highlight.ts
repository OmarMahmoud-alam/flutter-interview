import "server-only";
import { createHighlighter, type Highlighter } from "shiki";

let highlighter: Promise<Highlighter> | null = null;

function getHighlighter() {
  highlighter ??= createHighlighter({
    themes: ["github-light", "github-dark"],
    langs: ["dart", "yaml", "text", "kotlin", "swift", "javascript", "bash"],
  });
  return highlighter;
}

export async function highlight(source: string, lang: string): Promise<string> {
  const h = await getHighlighter();
  return h.codeToHtml(source, {
    lang: h.getLoadedLanguages().includes(lang) ? lang : "text",
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: false,
  });
}

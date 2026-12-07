"use client";

import { setLang, useLang } from "@/lib/lang";

export function LangToggle() {
  const lang = useLang();
  return (
    <button
      onClick={() => setLang(lang === "ar" ? "en" : "ar")}
      aria-label={lang === "ar" ? "Switch to English" : "التحويل للعربي"}
      className="grid h-9 min-w-9 shrink-0 place-items-center rounded-lg px-2 text-sm font-semibold text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-400 dark:hover:bg-zinc-800"
    >
      <span className="lang-en font-arabic">ع</span>
      <span className="lang-ar">EN</span>
    </button>
  );
}

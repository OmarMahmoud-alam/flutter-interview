import type { Metadata } from "next";
import { Geist, Geist_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import Link from "next/link";
import { LangToggle } from "@/components/LangToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { T } from "@/lib/lang";
import { langScript } from "@/lib/lang-script";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-plex-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "Flutter Interview Prep",
    template: "%s · Flutter Interview Prep",
  },
  description:
    "Flutter, Dart, architecture, OOP, SOLID and design pattern interview questions with answers, Dart code and Arabic explanations.",
};

const themeScript = `try{var t=localStorage.getItem('fi-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${plexArabic.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript + langScript }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans">
        <header className="sticky top-0 z-20 border-b border-zinc-200 bg-zinc-50/85 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/85">
          <nav className="mx-auto flex h-14 max-w-5xl items-center gap-0.5 px-3 sm:gap-1 sm:px-4">
            <Link href="/" className="me-auto flex shrink-0 items-center gap-2 font-semibold tracking-tight">
              <span className="grid size-7 place-items-center rounded-lg bg-brand text-sm text-white">F</span>
              <span className="hidden sm:inline"><T en="Flutter Interview Prep" ar="تحضير إنترفيو Flutter" /></span>
            </Link>
            <NavLink href="/all/">
              <span className="sm:hidden"><T en="All" ar="الكل" /></span>
              <span className="hidden sm:inline"><T en="All questions" ar="كل الأسئلة" /></span>
            </NavLink>
            <NavLink href="/summary/"><T en="Cheat sheet" ar="ملخص" /></NavLink>
            <NavLink href="/mock/"><T en="Mock" ar="إنترفيو" /></NavLink>
            <NavLink href="/quiz/"><T en="Quiz" ar="اختبار" /></NavLink>
            <NavLink href="/progress/"><T en="Progress" ar="تقدّمك" /></NavLink>
            <LangToggle />
            <ThemeToggle />
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-zinc-200 py-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
          <T en="Answers written for interview prep — always double-check against" ar="الإجابات مكتوبة للتحضير للإنترفيو، راجعها دايماً على" />{" "}
          <a className="underline" href="https://docs.flutter.dev">docs.flutter.dev</a> <T en="and" ar="و" />{" "}
          <a className="underline" href="https://dart.dev">dart.dev</a>.{" "}
          · <Link className="underline" href="/sources/"><T en="Sources" ar="المصادر" /></Link>
        </footer>
      </body>
    </html>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="whitespace-nowrap rounded-lg px-2 py-1.5 text-sm text-zinc-600 sm:px-3 hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
    >
      {children}
    </Link>
  );
}

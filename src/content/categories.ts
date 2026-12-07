import type { Category } from "./types";

export const categories: Category[] = [
  {
    id: "flutter-core",
    title: "Flutter Core",
    arabicTitle: "أساسيات فلاتر",
    icon: "🧩",
    description: "Widgets, Elements, RenderObjects, lifecycle, keys and BuildContext.",
  },
  {
    id: "dart",
    title: "Dart Language",
    arabicTitle: "لغة Dart",
    icon: "🎯",
    description: "Null safety, async, event loop, isolates, mixins, records and patterns.",
  },
  {
    id: "state-management",
    title: "State Management",
    arabicTitle: "إدارة الحالة",
    icon: "🔄",
    description: "setState, InheritedWidget, Provider, Riverpod, BLoC/Cubit and trade-offs.",
  },
  {
    id: "architecture",
    title: "Architecture & Structure",
    arabicTitle: "المعمارية وتنظيم المشروع",
    icon: "🏛️",
    description: "Clean Architecture, MVVM, repositories, use cases, DI and folder structure.",
  },
  {
    id: "oop",
    title: "OOP",
    arabicTitle: "البرمجة الكائنية",
    icon: "📦",
    description: "Encapsulation, inheritance, polymorphism, abstraction and Dart class modifiers.",
  },
  {
    id: "solid",
    title: "SOLID",
    arabicTitle: "مبادئ SOLID",
    icon: "🧱",
    description: "The five SOLID principles with Flutter examples.",
  },
  {
    id: "design-patterns",
    title: "Design Patterns",
    arabicTitle: "الـ Design Patterns",
    icon: "🧠",
    description: "Singleton, Factory, Builder, Observer, Strategy, Adapter and more.",
  },
  {
    id: "performance",
    title: "Performance & Rendering",
    arabicTitle: "الأداء والرسم",
    icon: "⚡",
    description: "Rebuilds, jank, the rendering pipeline, DevTools and memory.",
  },
  {
    id: "async-networking",
    title: "Async, Networking & Storage",
    arabicTitle: "الـ Async والشبكة والتخزين",
    icon: "🌐",
    description: "FutureBuilder, Streams, HTTP, JSON, error handling and local storage.",
  },
  {
    id: "navigation-testing",
    title: "Navigation, Platform & Testing",
    arabicTitle: "التنقل والمنصات والاختبارات",
    icon: "🧪",
    description: "Navigator, go_router, platform channels, and unit/widget/integration tests.",
  },
  {
    id: "scenarios",
    title: "Scenarios & System Design",
    arabicTitle: "سيناريوهات وتصميم أنظمة",
    icon: "🗺️",
    description: "Real-world senior questions: offline-first, pagination, chat, debugging.",
  },
  {
    id: "debugging",
    title: "Debugging & Common Errors",
    arabicTitle: "الـ Debugging والأخطاء المشهورة",
    icon: "🐞",
    description: "Classic Flutter errors and \"what went wrong?\" questions, with fixes.",
  },
  {
    id: "release",
    title: "Build, Release & CI/CD",
    arabicTitle: "البناء والنشر والـ CI/CD",
    icon: "🚀",
    description: "Build modes, signing, store releases, OTA updates, packages and pipelines.",
  },
  {
    id: "ai",
    title: "AI in Flutter & AI-Assisted Dev",
    arabicTitle: "الذكاء الاصطناعي في فلاتر وفي الشغل",
    icon: "🤖",
    description: "Adding LLM features to apps, on-device ML, AI safety, and working with AI coding tools.",
  },
  {
    id: "firebase",
    title: "Firebase & Backend",
    arabicTitle: "Firebase والباك إند",
    icon: "🔥",
    description: "FlutterFire setup, Auth, Firestore modeling and rules, transactions, App Check and FCM.",
  },
  {
    id: "security",
    title: "Security",
    arabicTitle: "الأمان",
    icon: "🔒",
    description: "Secrets, secure storage, JWT and pinning, attestation, deep links, WebViews and OWASP Mobile Top 10.",
  },
];

export const categoryById = Object.fromEntries(categories.map((c) => [c.id, c])) as Record<
  Category["id"],
  Category
>;

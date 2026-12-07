import { Cards, Columns, Diagram, Flow, KeyPoints, Layers, Steps, Table, tr } from "./ui";

export function ScenariosSummary() {
  return (
    <>
      <Diagram title={tr("Answer any \"how would you build…\"", "جاوب أي \"هتعمل … إزاي\"")}>
        <Steps
          tone="blue"
          steps={[
            { title: tr("Clarify", "اسأل"), sub: tr("scope, users, offline, scale", "النطاق، المستخدمين، أوفلاين") },
            { title: tr("States", "الحالات"), sub: "loading · empty · data · error" },
            { title: tr("Layers", "الطبقات"), sub: "UI · Cubit · Repo · API/DB" },
            { title: tr("Edge cases", "الحالات الطرفية"), sub: tr("retry, permissions, rotation", "retry، permissions، rotation") },
            { title: tr("Test & measure", "اختبر وقيس"), tone: "green" },
          ]}
        />
      </Diagram>

      <Diagram title={tr("Behavioral answers: STAR", "الأسئلة الشخصية: STAR")}>
        <Cards
          cols={4}
          items={[
            { badge: "S", title: "Situation", body: tr("Context in one or two lines.", "السياق في سطر أو اتنين."), tone: "blue" },
            { badge: "T", title: "Task", body: tr("What you owned.", "إنت كنت مسؤول عن إيه."), tone: "violet" },
            { badge: "A", title: "Action", body: tr("What YOU did — most of the time here.", "إنت عملت إيه — أغلب الوقت هنا."), tone: "amber" },
            { badge: "R", title: "Result", body: tr("Numbers + what you learned.", "أرقام + اتعلمت إيه."), tone: "green" },
          ]}
        />
        <KeyPoints
          items={[
            tr("Live coding: talk while you code, start with the simplest working version, then improve.", "الـ live coding: اتكلم وإنت بتكتب، ابدأ بأبسط نسخة شغالة وبعدين حسّن."),
            tr("DSA: restate → examples → brute force → optimise → complexity → test edge cases.", "الـ DSA: أعد السؤال ← أمثلة ← حل بسيط ← تحسين ← complexity ← edge cases."),
            tr("Always have 2–3 questions for them (team, process, challenges).", "خلّي عندك دايماً 2–3 أسئلة ليهم (الفريق، طريقة الشغل، التحديات)."),
          ]}
        />
      </Diagram>
    </>
  );
}

export function DebuggingSummary() {
  return (
    <Diagram title={tr("Classic errors → fix", "أخطاء مشهورة ← الحل")}>
      <Table
        head={[tr("Symptom", "العَرَض"), tr("Usual cause", "السبب المعتاد"), tr("Fix", "الحل")]}
        rows={[
          ["RenderFlex overflowed", tr("child bigger than space", "ابن أكبر من المساحة"), "Expanded / Flexible / scroll / Wrap"],
          [tr("Unbounded height", "ارتفاع unbounded"), tr("ListView inside Column", "ListView جوه Column"), tr("Expanded or a fixed height", "Expanded أو ارتفاع ثابت")],
          ["setState() after dispose()", tr("async finished after leaving the screen", "async خلص بعد ما سبت الشاشة"), tr("if (!mounted) return; cancel work in dispose", "if (!mounted) return؛ والغي الشغل في dispose")],
          [tr("Deactivated widget's ancestor", "ancestor لـ widget متشال"), tr("using context after await / pop", "context بعد await أو pop"), tr("capture navigator/messenger before await; check mounted", "خد الـ navigator قبل الـ await؛ واتأكد من mounted")],
          [tr("setState does nothing", "setState مش بتعمل حاجة"), tr("mutating a copy, same list instance, wrong State", "بتعدّل نسخة، أو نفس الـ list، أو State غلط"), tr("new immutable objects; check keys", "objects جديدة immutable؛ راجع الـ keys")],
          [tr("Grey screen in release", "شاشة رمادي في الـ release"), tr("an exception debug shows as red", "exception بيظهر أحمر في الـ debug"), tr("run --release / profile, read logs, ErrorWidget", "شغّل release واقرا الـ logs")],
          [tr("Works on Android, fails on iOS", "شغال Android ومش شغال iOS"), tr("http (ATS), missing Info.plist permission", "http (ATS) أو permission ناقصة في Info.plist"), tr("https / ATS exception, add usage strings", "https وزوّد الـ usage strings")],
          [tr("Listener fires twice", "الـ listener بيشتغل مرتين"), tr("equal states not equal / listener rebuilt", "states متساوية مش متعرفة كده"), "Equatable / listenWhen"],
          [tr("Controller in build", "controller جوه build"), tr("new controller every rebuild → lost text, leaks", "controller جديد كل rebuild ← النص بيضيع وتسريب"), tr("create in initState, dispose", "اعمله في initState واعمله dispose")],
        ]}
      />
      <KeyPoints items={[tr("Production-only bugs: Crashlytics/Sentry with breadcrumbs, user/device info, feature flags to switch off, reproduce with the same build.", "باجز في الـ production بس: Crashlytics/Sentry بـ breadcrumbs ومعلومات الجهاز، وfeature flags تقفلها، وكرر بنفس الـ build.")]} />
    </Diagram>
  );
}

export function ReleaseSummary() {
  return (
    <>
      <Diagram title={tr("Build modes", "الـ build modes")}>
        <Table
          head={["", tr("Compile", "الترجمة"), tr("Hot reload", "Hot reload"), tr("Asserts / DevTools", "Asserts / DevTools"), tr("Use for", "تستخدمه لـ")]}
          rows={[
            ["debug", "JIT", "✓", "✓ / ✓", tr("development", "التطوير")],
            ["profile", "AOT", "✗", "✗ / ✓", tr("measuring performance", "قياس الأداء")],
            ["release", "AOT", "✗", "✗ / ✗", tr("users", "المستخدمين")],
          ]}
        />
      </Diagram>

      <Diagram title={tr("CI/CD pipeline", "الـ CI/CD pipeline")}>
        <Steps
          tone="green"
          steps={[
            { title: "format + analyze", tone: "zinc" },
            { title: "test", sub: "unit · widget · golden", tone: "blue" },
            { title: "build", sub: "appbundle / ipa, --obfuscate --split-debug-info", tone: "violet" },
            { title: tr("sign", "sign"), sub: tr("keystore / certs from secrets", "keystore وcerts من الـ secrets"), tone: "amber" },
            { title: tr("upload", "رفع"), sub: "Fastlane / Codemagic → Play / TestFlight" },
            { title: tr("staged rollout", "نشر تدريجي"), sub: "1% → 10% → 100%" },
          ]}
        />
      </Diagram>

      <Diagram title={tr("Shipping topics", "مواضيع النشر")}>
        <Cards
          cols={3}
          items={[
            { title: "APK vs AAB", body: tr("AAB → Play builds per-device APKs (smaller downloads). Required for Play.", "AAB ← Play بيعمل APK لكل جهاز (تحميل أصغر). إجباري على Play."), tone: "blue" },
            { title: tr("Hotfix", "Hotfix"), body: tr("New store build, or Shorebird code push for Dart-only changes; force-update screen for breaking APIs.", "build جديد، أو Shorebird لتغييرات Dart بس؛ شاشة force-update للـ APIs اللي اتكسرت."), tone: "rose" },
            { title: tr("App size", "حجم التطبيق"), body: tr("--analyze-size, compress/remote assets, drop unused packages & fonts, deferred components.", "‎--analyze-size، ضغط الـ assets، شيل الـ packages والخطوط الزيادة."), tone: "amber" },
            { title: "pubspec", body: tr("^1.2.0 = >=1.2.0 <2.0.0; commit pubspec.lock for apps; version: 1.4.0+27 (name+build).", "‎^1.2.0 = ‎>=1.2.0 <2.0.0؛ اعمل commit للـ pubspec.lock؛ version: 1.4.0+27."), tone: "violet" },
            { title: tr("Feature flags", "Feature flags"), body: tr("Remote Config: kill switch, gradual rollout, A/B tests.", "Remote Config: kill switch ونشر تدريجي وA/B tests."), tone: "green" },
            { title: tr("Package vs plugin", "Package مقابل plugin"), body: tr("Package = Dart only. Plugin = Dart + native code per platform.", "Package = Dart بس. Plugin = Dart + كود native لكل منصة."), tone: "cyan" },
          ]}
        />
      </Diagram>
    </>
  );
}

export function AiSummary() {
  return (
    <>
      <Diagram title={tr("LLM feature architecture", "معمارية feature بالـ LLM")}>
        <Flow
          steps={[
            { title: tr("Flutter app", "تطبيق Flutter"), sub: tr("UI, streaming text", "الـ UI والنص بيتكتب stream"), tone: "blue" },
            { title: tr("Your backend / proxy", "الباك إند بتاعك / proxy"), sub: tr("API key, auth, rate limit, prompt, logs", "الـ API key والـ auth والـ rate limit والـ prompt"), tone: "violet" },
            { title: "LLM API", sub: "Gemini / Claude / OpenAI", tone: "green" },
          ]}
          labels={[tr("SSE / stream", "SSE / stream"), undefined]}
        />
        <KeyPoints items={[tr("Never ship the LLM API key inside the app. Firebase AI Logic + App Check is the managed option.", "متحطش الـ API key جوه التطبيق أبداً. Firebase AI Logic + App Check هو الحل الجاهز.")]} />
      </Diagram>

      <Diagram title={tr("Tool calling & RAG", "الـ tool calling والـ RAG")}>
        <Flow
          steps={[
            { title: tr("User asks", "المستخدم بيسأل"), tone: "zinc" },
            { title: tr("Model picks a tool", "الموديل بيختار tool"), sub: "searchProducts({q})", tone: "violet" },
            { title: tr("App/backend runs it", "التطبيق أو الباك إند ينفّذها"), sub: tr("validate & authorise!", "اتحقق واعمل authorise!"), tone: "amber" },
            { title: tr("Result → model → answer", "النتيجة ← الموديل ← الإجابة"), tone: "green" },
          ]}
        />
        <Flow
          steps={[
            { title: tr("Question → embedding", "السؤال ← embedding"), tone: "blue" },
            { title: tr("Vector search", "بحث في الـ vectors"), sub: tr("top-k chunks of your docs", "أقرب أجزاء من الداتا بتاعتك"), tone: "cyan" },
            { title: tr("Prompt + chunks → LLM", "Prompt + الأجزاء ← LLM"), sub: tr("grounded, citable answer", "إجابة مبنية على مصادر"), tone: "green" },
          ]}
        />
      </Diagram>

      <Diagram title={tr("Checklist", "قائمة مراجعة")}>
        <Cards
          cols={3}
          items={[
            { title: tr("Structured output", "Output منظم"), body: tr("JSON schema / response schema, then validate & fall back.", "JSON schema وبعدين validate وبديل لو فشل."), tone: "blue" },
            { title: tr("Prompt injection", "Prompt injection"), body: tr("Treat model output & retrieved text as untrusted; least-privilege tools; confirm actions.", "اعتبر الـ output والنصوص المسترجعة مش موثوقة؛ صلاحيات أقل؛ أكّد قبل التنفيذ."), tone: "rose" },
            { title: tr("Cost & latency", "التكلفة والسرعة"), body: tr("Small model first, cache, stream, cap tokens, rate-limit per user.", "موديل صغير الأول، cache، stream، حد للـ tokens."), tone: "amber" },
            { title: tr("On-device vs cloud", "على الجهاز مقابل السحابة"), body: tr("On-device (ML Kit, Gemini Nano): private, offline, small. Cloud: powerful, costs, needs network.", "على الجهاز: خصوصية وأوفلاين وصغير. السحابة: أقوى، بفلوس، محتاجة نت."), tone: "cyan" },
            { title: tr("Testing", "الـ Testing"), body: tr("Mock the client in unit tests; eval sets with assertions on structure, not exact text.", "mock للـ client؛ eval sets بتتأكد من الشكل مش النص بالظبط."), tone: "violet" },
            { title: tr("AI-assisted dev", "التطوير بالـ AI"), body: tr("Rules file (CLAUDE.md), small tasks, read every diff, tests + analyzer as guardrails, MCP for tools.", "ملف rules، مهام صغيرة، اقرا كل diff، tests وanalyzer كحماية، وMCP للأدوات."), tone: "green" },
          ]}
        />
      </Diagram>
    </>
  );
}

export function FirebaseSummary() {
  return (
    <>
      <Diagram title={tr("Firestore essentials", "أساسيات Firestore")}>
        <Columns
          cols={[
            {
              head: { title: tr("Reading", "القراءة"), tone: "blue" },
              items: [
                tr("get() — one-time read", "get() — قراءة مرة واحدة"),
                tr("snapshots() — live stream; cancel on dispose", "snapshots() — stream لحظي؛ اقفله في dispose"),
                tr("Pagination: orderBy + startAfterDocument + limit", "الـ pagination: orderBy + startAfterDocument + limit"),
              ],
            },
            {
              head: { title: tr("Writing", "الكتابة"), tone: "green" },
              items: [
                tr("Transaction — read then write atomically (counters, stock)", "Transaction — قراءة ثم كتابة مع بعض (عدادات، مخزون)"),
                tr("Batch — up to 500 writes, no reads, all-or-nothing", "Batch — لحد 500 كتابة، من غير قراءة، كله أو مفيش"),
                tr("FieldValue.increment / serverTimestamp", "FieldValue.increment / serverTimestamp"),
              ],
            },
            {
              head: { title: tr("Modeling", "تصميم الداتا"), tone: "violet" },
              items: [
                tr("Denormalise for your screens (reads are billed)", "denormalize على حسب الشاشات (القراءات بفلوس)"),
                tr("Subcollection for big/growing lists", "subcollection للستات الكبيرة"),
                tr("Nested map for small, bounded data (doc ≤ 1 MB)", "map جوه الـ doc للداتا الصغيرة (≤ 1MB)"),
              ],
            },
          ]}
        />
      </Diagram>

      <Diagram title={tr("Who checks the request", "مين بيتحقق من الـ request")}>
        <Flow
          steps={[
            { title: tr("App", "التطبيق"), tone: "zinc" },
            { title: "App Check", sub: tr("is it MY genuine app?", "ده تطبيقي الأصلي؟"), tone: "amber" },
            { title: "Auth", sub: tr("who is the user? (custom claims for roles)", "مين المستخدم؟ (custom claims للأدوار)"), tone: "blue" },
            { title: "Security Rules", sub: tr("may they do THIS? Rules are not filters", "مسموح له بده؟ الـ rules مش filters"), tone: "violet" },
            { title: "Firestore", tone: "green" },
          ]}
        />
        <KeyPoints
          items={[
            tr("\"Rules are not filters\": the query itself must only ask for allowed docs (e.g. where('owner', '==', uid)).", "\"الـ rules مش filters\": الـ query نفسها لازم تطلب المسموح بس (where('owner', '==', uid))."),
            tr("FCM: notification message = OS shows it; data message = your code handles it. Topics = fan-out to subscribers.", "FCM: notification = النظام بيعرضها؛ data = الكود بتاعك يتعامل معاها. الـ topics = إرسال للمشتركين."),
          ]}
        />
      </Diagram>
    </>
  );
}

export function SecuritySummary() {
  return (
    <>
      <Diagram title={tr("Defence in layers", "الحماية على طبقات")}>
        <Layers
          items={[
            { title: tr("Device", "الجهاز"), sub: tr("assume it's hostile", "اعتبره عدو"), chips: ["Play Integrity / App Attest", "root/jailbreak signals", "FLAG_SECURE / blur in app switcher"], tone: "rose" },
            { title: tr("App", "التطبيق"), sub: tr("nothing secret in the binary", "مفيش أسرار في الـ binary"), chips: ["--obfuscate", "flutter_secure_storage", "no PII in logs", "validate deep links"], tone: "amber" },
            { title: tr("Network", "الشبكة"), sub: tr("trust only your server", "ثق في السيرفر بتاعك بس"), chips: ["HTTPS only", "certificate pinning", "short-lived JWT + refresh"], tone: "blue" },
            { title: tr("Backend (the real boundary)", "الباك إند (الحماية الحقيقية)"), sub: tr("re-check everything", "اتحقق من كل حاجة تاني"), chips: ["authz per request", "rate limiting", "secrets & 3rd-party keys live here"], tone: "green" },
          ]}
        />
      </Diagram>

      <Diagram title={tr("Secrets: where do they go?", "الأسرار تتحط فين؟")}>
        <Table
          head={["", tr("Safe?", "آمن؟"), tr("Why", "ليه")]}
          rows={[
            [tr("Hard-coded / .env asset", "hard-coded أو .env asset"), "❌", tr("extractable from the APK/IPA in minutes", "بيتطلع من الـ APK في دقايق")],
            ["--dart-define", "❌", tr("compiled into the binary, just less obvious", "بيتترجم جوه الـ binary، بس أقل وضوحاً")],
            [tr("Public client keys (Firebase, Maps)", "مفاتيح عامة (Firebase، Maps)"), "✓", tr("meant to be public — restrict by app id + App Check", "معمولة تبقى عامة — قيّدها بالـ app id وApp Check")],
            [tr("Backend proxy", "proxy في الباك إند"), "✓✓", tr("secret never leaves the server", "السر مبيخرجش من السيرفر")],
          ]}
        />
      </Diagram>

      <Diagram title="OWASP Mobile Top 10 (2024)">
        <Columns
          cols={[
            {
              head: { title: "M1–M5", tone: "rose" },
              items: [
                "M1 Improper Credential Usage",
                "M2 Inadequate Supply Chain Security",
                "M3 Insecure Authentication/Authorization",
                "M4 Insufficient Input/Output Validation",
                "M5 Insecure Communication",
              ],
            },
            {
              head: { title: "M6–M10", tone: "amber" },
              items: [
                "M6 Inadequate Privacy Controls",
                "M7 Insufficient Binary Protections",
                "M8 Security Misconfiguration",
                "M9 Insecure Data Storage",
                "M10 Insufficient Cryptography",
              ],
            },
          ]}
        />
        <KeyPoints items={[tr("WebView: no OAuth login inside it (use the system browser / AppAuth), restrict JS bridges & allowed URLs.", "الـ WebView: متعملش OAuth جواه (استخدم متصفح النظام)، وقيّد الـ JS bridges والـ URLs.")]} />
      </Diagram>
    </>
  );
}

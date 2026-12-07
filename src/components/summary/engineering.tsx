import { Cards, Columns, Diagram, Flow, KeyPoints, Layers, Pyramid, Steps, Table, tr } from "./ui";

export function PatternsSummary() {
  return (
    <>
      <Diagram title={tr("The three families", "العائلات التلاتة")}>
        <Columns
          cols={[
            {
              head: { title: tr("Creational", "Creational — إنشاء"), sub: tr("how objects are made", "إزاي الـ objects بتتعمل"), tone: "blue" },
              items: [
                tr("Singleton — one instance (prefer DI over globals)", "Singleton — نسخة واحدة (الأفضل DI بدل globals)"),
                tr("Factory — factory Model.fromJson, Theme.of", "Factory — factory Model.fromJson"),
                tr("Builder — step-by-step; Flutter's builder: callbacks", "Builder — خطوة بخطوة؛ والـ builder: في Flutter"),
              ],
            },
            {
              head: { title: tr("Structural", "Structural — تركيب"), sub: tr("how objects fit together", "إزاي الـ objects بتتركب"), tone: "green" },
              items: [
                tr("Adapter — wrap an SDK behind your interface", "Adapter — تغلّف SDK ورا interface بتاعك"),
                tr("Decorator — add behaviour by wrapping (Padding(child))", "Decorator — سلوك زيادة بالتغليف (Padding(child))"),
                tr("Facade — one simple API over many services", "Facade — API بسيط فوق خدمات كتير"),
                tr("Composite — the widget tree itself", "Composite — شجرة الـ widgets نفسها"),
              ],
            },
            {
              head: { title: tr("Behavioral", "Behavioral — سلوك"), sub: tr("how objects talk", "إزاي الـ objects بتتكلم"), tone: "violet" },
              items: [
                tr("Observer — ChangeNotifier, Stream, Bloc", "Observer — ChangeNotifier وStream وBloc"),
                tr("Strategy — swap algorithms (payment, sorting)", "Strategy — تبديل خوارزميات (الدفع، الترتيب)"),
                tr("State — sealed UI states", "State — الـ UI states بـ sealed"),
                tr("Command — Intent/Action, undo/redo", "Command — Intent/Action وundo/redo"),
              ],
            },
          ]}
        />
        <KeyPoints items={[tr("Repository = a facade over data sources that hides where data comes from.", "الـ Repository = facade فوق الـ data sources بيخبّي الداتا جاية منين.")]} />
      </Diagram>
    </>
  );
}

export function PerformanceSummary() {
  return (
    <>
      <Diagram title={tr("One frame", "frame واحد")}>
        <Steps
          steps={[
            { title: "vsync", tone: "zinc" },
            { title: "Animate", sub: tr("tickers", "الـ tickers") },
            { title: "Build", sub: tr("dirty elements", "الـ elements المتعلّمة") },
            { title: "Layout", sub: "markNeedsLayout" },
            { title: "Paint", sub: tr("layer tree", "شجرة الـ layers") },
            { title: "Composite", tone: "violet" },
            { title: tr("Raster (GPU thread)", "Raster (GPU thread)"), sub: "Impeller", tone: "violet" },
          ]}
        />
        <KeyPoints items={[tr("Budget: 16.6 ms at 60 Hz, 8.3 ms at 120 Hz — split between UI and raster threads. Over budget = jank.", "الميزانية: 16.6ms على 60Hz و8.3ms على 120Hz بين الـ UI والـ raster threads. أكتر من كده = jank.")]} />
      </Diagram>

      <Diagram title={tr("Fix checklist", "قائمة الحلول")}>
        <Cards
          cols={3}
          items={[
            { title: tr("Fewer rebuilds", "rebuilds أقل"), body: tr("const, widget classes not helper methods, push state down, select / BlocSelector.", "const، و widget classes مش helper methods، ونزّل الـ state لتحت، و select."), tone: "blue" },
            { title: tr("Lazy lists", "لستات lazy"), body: tr("ListView.builder / slivers, itemExtent, no shrinkWrap on long lists.", "ListView.builder والـ slivers وitemExtent ومن غير shrinkWrap."), tone: "green" },
            { title: tr("Cheaper painting", "رسم أرخص"), body: tr("Avoid Opacity/clip/saveLayer in animations; RepaintBoundary for busy parts.", "قلل Opacity والـ clip والـ saveLayer؛ RepaintBoundary للأجزاء اللي بتتحرك."), tone: "violet" },
            { title: tr("Images", "الصور"), body: tr("cacheWidth/cacheHeight, right size from server, WebP, cached_network_image.", "cacheWidth/cacheHeight ومقاس مناسب من السيرفر وWebP."), tone: "amber" },
            { title: tr("Heavy CPU", "شغل تقيل"), body: tr("Isolate.run / compute for JSON parsing, crypto, image processing.", "Isolate.run أو compute للـ JSON الكبير والتشفير والصور."), tone: "rose" },
            { title: tr("Memory leaks", "تسريب الذاكرة"), body: tr("dispose controllers, cancel subscriptions & timers; check DevTools Memory diff.", "dispose للـ controllers والغي الـ subscriptions والـ timers؛ قارن في DevTools Memory."), tone: "cyan" },
          ]}
        />
        <KeyPoints items={[tr("Always measure in profile mode on a real (low-end) device: DevTools Performance, rebuild counts, raster vs UI time.", "قيس دايماً في profile mode على جهاز حقيقي (ضعيف): DevTools Performance وعدد الـ rebuilds.")]} />
      </Diagram>

      <Diagram title="markNeeds…">
        <Table
          head={["", tr("Re-runs", "بيعيد"), tr("Triggered by", "بيحصل من")]}
          rows={[
            ["markNeedsBuild", "build → layout → paint", "setState"],
            ["markNeedsLayout", "layout → paint", tr("size/constraints change", "تغيّر المقاس")],
            ["markNeedsPaint", "paint", tr("colour/animation value", "لون أو قيمة animation")],
          ]}
        />
      </Diagram>
    </>
  );
}

export function AsyncSummary() {
  return (
    <>
      <Diagram title={tr("Networking stack", "طبقات الشبكة")}>
        <Flow
          steps={[
            { title: "Repository", tone: "green" },
            { title: "Dio", sub: tr("timeouts, baseUrl", "timeouts وbaseUrl"), tone: "blue" },
            { title: tr("Interceptors", "الـ Interceptors"), sub: tr("auth header · refresh on 401 · retry · log", "auth header · refresh عند 401 · retry · log"), tone: "violet" },
            { title: "API", tone: "zinc" },
          ]}
          loop={tr("response → fromJson (json_serializable / freezed) → Entity or Failure", "الـ response ← fromJson ← Entity أو Failure")}
        />
      </Diagram>

      <Diagram title={tr("Token refresh", "تجديد الـ token")}>
        <Steps
          tone="amber"
          steps={[
            { title: tr("Request → 401", "Request ← 401") },
            { title: tr("Lock: one refresh only", "قفل: refresh واحد بس"), sub: tr("queue other 401s", "باقي الـ 401 تستنى") },
            { title: tr("POST /refresh", "POST /refresh") },
            { title: tr("Save new tokens", "احفظ الـ tokens"), sub: "secure storage", tone: "green" },
            { title: tr("Replay queued requests", "عيد الـ requests اللي مستنية"), tone: "green" },
            { title: tr("Refresh failed → logout", "الـ refresh فشل ← logout"), tone: "rose" },
          ]}
        />
      </Diagram>

      <Diagram title={tr("Patterns to remember", "أنماط لازم تفتكرها")}>
        <Cards
          cols={3}
          items={[
            { title: "FutureBuilder", bad: tr("future: api.load() inside build → refetch every rebuild", "future: api.load() جوه الـ build ← بيجيب تاني مع كل rebuild"), good: tr("create the Future in initState / state manager", "اعمل الـ Future في initState"), tone: "blue" },
            { title: tr("Parallel calls", "نداءات متوازية"), body: tr("Future.wait([a, b]) — one failure fails all (eagerError); or records (a, b).wait.", "Future.wait([a, b]) — فشل واحد يفشّل الكل؛ أو records (a, b).wait."), tone: "green" },
            { title: tr("Search as you type", "بحث وإنت بتكتب"), body: tr("debounce 300 ms + cancel previous request (switchMap / CancelToken).", "debounce 300ms + إلغاء الـ request اللي قبله."), tone: "violet" },
            { title: tr("Retry", "إعادة المحاولة"), body: tr("Exponential backoff + jitter, only for idempotent / network errors.", "exponential backoff + jitter، للأخطاء المؤقتة بس."), tone: "amber" },
            { title: tr("Offline", "أوفلاين"), body: tr("connectivity_plus = network type only; real check = the request itself.", "connectivity_plus بيقول نوع الشبكة بس؛ الحقيقة = الـ request نفسه."), tone: "rose" },
            { title: "WebSocket", body: tr("Reconnect with backoff, heartbeat, resubscribe, close on dispose.", "reconnect بـ backoff وheartbeat وresubscribe واقفل في dispose."), tone: "cyan" },
          ]}
        />
      </Diagram>

      <Diagram title={tr("Local storage", "التخزين المحلي")}>
        <Table
          head={["", tr("Best for", "الأنسب لـ")]}
          rows={[
            ["shared_preferences", tr("small settings (theme, flags)", "إعدادات صغيرة (theme، flags)")],
            ["flutter_secure_storage", tr("tokens, secrets (Keychain / Keystore)", "الـ tokens والأسرار (Keychain / Keystore)")],
            ["Hive / Isar", tr("fast key-value / objects, offline cache", "key-value سريع، cache أوفلاين")],
            ["sqflite / Drift", tr("relational data, queries, migrations", "داتا relational وqueries وmigrations")],
            [tr("Files (path_provider)", "ملفات (path_provider)"), tr("images, downloads, big blobs", "صور وتحميلات وملفات كبيرة")],
          ]}
        />
      </Diagram>
    </>
  );
}

export function NavigationTestingSummary() {
  return (
    <>
      <Diagram title={tr("Navigation", "التنقل")}>
        <Columns
          cols={[
            {
              head: { title: "Navigator 1.0", sub: tr("imperative stack", "stack أوامر"), tone: "blue" },
              items: [
                "push / pop(result)",
                "pushReplacement — " + "replace top",
                "pushAndRemoveUntil — clear stack (logout)",
              ],
            },
            {
              head: { title: "go_router (Router API)", sub: tr("URL-based, declarative", "مبني على الـ URL"), tone: "violet" },
              items: [
                tr("routes = URLs → deep links & web for free", "الـ routes = URLs ← deep links والويب ببلاش"),
                tr("redirect for auth guards", "redirect للـ auth guards"),
                tr("ShellRoute / StatefulShellRoute for bottom nav", "ShellRoute للـ bottom nav"),
              ],
            },
          ]}
        />
        <Flow
          steps={[
            { title: tr("Link tapped", "لينك اتضغط"), sub: "https://app.com/p/42", tone: "zinc" },
            { title: tr("OS verifies", "النظام بيتأكد"), sub: "assetlinks.json / AASA", tone: "amber" },
            { title: tr("App opens", "التطبيق بيفتح"), tone: "blue" },
            { title: "go_router", sub: tr("validate + route", "تحقق + route"), tone: "violet" },
          ]}
        />
      </Diagram>

      <Diagram title={tr("Testing pyramid", "هرم الـ testing")}>
        <Pyramid
          levels={[
            { title: tr("Integration", "Integration"), sub: tr("few · slow · real device · full flows", "قليلة · بطيئة · جهاز حقيقي · flows كاملة"), tone: "rose" },
            { title: tr("Widget", "Widget"), sub: tr("UI + interaction, fake deps, pump / pumpAndSettle", "UI وتفاعل، deps وهمية، pump / pumpAndSettle"), tone: "amber" },
            { title: tr("Unit", "Unit"), sub: tr("many · fast · cubits, repositories, pure logic (mocktail, bloc_test)", "كتير · سريعة · cubits وrepositories ومنطق (mocktail وbloc_test)"), tone: "green" },
          ]}
        />
        <KeyPoints
          items={[
            tr("Golden tests = screenshot comparison; pin fonts & run on one OS (CI) to avoid flaky diffs.", "الـ golden tests = مقارنة صور؛ ثبّت الخطوط وشغّلها على OS واحد في الـ CI."),
            tr("TDD loop: red → green → refactor.", "دورة الـ TDD: red ← green ← refactor."),
          ]}
        />
      </Diagram>
    </>
  );
}

export function NativeSummary() {
  return (
    <>
      <Diagram title={tr("Platform channel", "الـ platform channel")}>
        <Flow
          steps={[
            { title: "Dart", sub: "MethodChannel.invokeMethod", tone: "blue" },
            { title: tr("Codec", "Codec"), sub: tr("StandardMessageCodec → bytes, async", "StandardMessageCodec ← bytes، async"), tone: "amber" },
            { title: tr("Native (Kotlin / Swift)", "Native (Kotlin / Swift)"), sub: tr("handler on the platform main thread", "handler على الـ main thread بتاع المنصة"), tone: "green" },
          ]}
          loop={tr("result / PlatformException back to Dart; EventChannel = a Stream from native", "النتيجة أو PlatformException راجعة لـ Dart؛ EventChannel = Stream من الـ native")}
        />
      </Diagram>

      <Diagram title={tr("Which bridge?", "أنهي كوبري؟")}>
        <Table
          head={["", tr("When", "إمتى"), tr("Trade-off", "المقابل")]}
          rows={[
            ["MethodChannel", tr("a few simple calls", "نداءات قليلة وبسيطة"), tr("string names, no type safety", "أسماء strings، مفيش type safety")],
            ["Pigeon", tr("real APIs, many methods", "APIs حقيقية، methods كتير"), tr("codegen, type-safe, still async", "codegen وtype-safe، لسه async")],
            ["dart:ffi + build hooks", tr("C/C++/Rust libs, hot paths", "مكتبات C/C++/Rust، شغل سريع"), tr("sync & fast; manage memory yourself", "sync وسريع؛ الذاكرة عليك")],
            ["JNIgen / FFIgen (ObjC/Swift)", tr("call platform APIs directly", "تنادي APIs المنصة مباشرة"), tr("newer, less glue code", "أحدث، كود ربط أقل")],
            [tr("Platform views", "Platform views"), tr("embed native UI (maps, ads)", "UI native جوه Flutter (خرائط، إعلانات)"), tr("costly composition", "تركيب غالي")],
          ]}
        />
      </Diagram>

      <Diagram title={tr("Federated plugin", "الـ federated plugin")}>
        <Layers
          items={[
            { title: "my_plugin", sub: tr("app-facing Dart API", "الـ API اللي التطبيق بيستخدمه"), tone: "blue" },
            { title: "my_plugin_platform_interface", sub: tr("abstract contract", "عقد abstract"), tone: "violet" },
            { title: tr("Implementations", "التنفيذات"), chips: ["my_plugin_android", "my_plugin_ios", "my_plugin_web"], tone: "green" },
          ]}
        />
        <KeyPoints items={[tr("Background work: WorkManager (Android) / BGTaskScheduler (iOS) — the OS decides when; never guaranteed exact.", "الشغل في الخلفية: WorkManager / BGTaskScheduler — النظام بيقرر إمتى، ومفيش ميعاد مضمون.")]} />
      </Diagram>
    </>
  );
}

export function SystemDesignSummary() {
  return (
    <>
      <Diagram title={tr("How to run the interview", "إزاي تمشي في الإنترفيو")}>
        <Steps
          tone="violet"
          steps={[
            { title: tr("Requirements", "المتطلبات"), sub: tr("functional + scale, offline?", "الوظائف + الحجم، أوفلاين؟") },
            { title: tr("API contract", "شكل الـ API"), sub: tr("endpoints, pagination", "endpoints وpagination") },
            { title: tr("Data model", "شكل الداتا"), sub: tr("entities, local DB", "entities وقاعدة محلية") },
            { title: tr("Architecture", "المعمارية"), sub: tr("layers, state, cache", "طبقات وstate وcache") },
            { title: tr("Deep dive", "تعمّق"), sub: tr("the hard part", "الجزء الصعب") },
            { title: tr("Trade-offs", "الموازنات"), sub: tr("errors, metrics, security", "أخطاء وقياس وأمان"), tone: "green" },
          ]}
        />
      </Diagram>

      <Diagram title={tr("Offline-first", "Offline-first")}>
        <Flow
          steps={[
            { title: "UI", sub: tr("watches local DB only", "بتسمع القاعدة المحلية بس"), tone: "blue" },
            { title: tr("Local DB", "القاعدة المحلية"), sub: tr("single source of truth", "مصدر الحقيقة الوحيد"), tone: "violet" },
            { title: tr("Outbox / sync queue", "Outbox / طابور sync"), sub: tr("pending writes + ids", "كتابات مستنية + ids"), tone: "amber" },
            { title: "Server", sub: tr("conflicts: LWW / version / CRDT", "التعارض: LWW / version / CRDT"), tone: "green" },
          ]}
          loop={tr("server changes (delta since lastSync) are written to the local DB → UI updates by itself", "تغييرات السيرفر (delta من آخر sync) تتكتب في القاعدة المحلية ← الـ UI تتحدث لوحدها")}
        />
      </Diagram>

      <Diagram title={tr("Live updates", "التحديثات اللحظية")}>
        <Table
          head={["", tr("Latency", "التأخير"), tr("Cost", "التكلفة"), tr("Use for", "تستخدمه لـ")]}
          rows={[
            ["Polling", tr("seconds+", "ثواني+"), tr("wasteful", "مُهدر"), tr("rare changes, simple", "تغييرات نادرة، بسيط")],
            ["Long polling", tr("low", "قليل"), tr("medium", "متوسط"), tr("fallback", "بديل احتياطي")],
            ["SSE", tr("low", "قليل"), tr("low", "قليل"), tr("server → client stream (LLM, scores)", "stream من السيرفر (LLM، نتايج)")],
            ["WebSocket", tr("lowest", "الأقل"), tr("connection to keep", "connection لازم تحافظ عليه"), tr("chat, live location", "شات، موقع لحظي")],
            ["Push (FCM/APNs)", tr("varies", "متغير"), tr("free, app closed", "ببلاش، والتطبيق مقفول"), tr("wake / notify", "تنبيه / صحيان")],
          ]}
        />
      </Diagram>

      <Diagram title={tr("Pagination", "الـ Pagination")}>
        <Cards
          cols={3}
          items={[
            { title: "Offset", body: "?page=3&limit=20", bad: tr("duplicates/skips when items are inserted", "تكرار أو نط لما عناصر تتضاف"), tone: "amber" },
            { title: "Keyset", body: "?after_id=981", good: tr("stable, fast with an index", "ثابت وسريع مع index"), tone: "green" },
            { title: "Cursor", body: "?cursor=eyJ0…", good: tr("opaque, best for feeds", "مخفي، الأحسن للـ feeds"), tone: "violet" },
          ]}
        />
      </Diagram>
    </>
  );
}

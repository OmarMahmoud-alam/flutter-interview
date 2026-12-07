import { Cards, Diagram, Flow, KeyPoints, Layers, Mono, Steps, Table, tr } from "./ui";

export function FlutterCoreSummary() {
  return (
    <>
      <Diagram title={tr("The three trees", "الـ three trees")}>
        <Flow
          steps={[
            { title: "Widget", sub: tr("Immutable config. Cheap, rebuilt often.", "إعدادات immutable. رخيصة وبتتبني كتير."), tone: "blue" },
            { title: "Element", sub: tr("Lives on, holds State. It IS the BuildContext.", "بيعيش، شايل الـ State. هو نفسه الـ BuildContext."), tone: "violet" },
            { title: "RenderObject", sub: tr("Layout, paint, hit-testing. Expensive, reused.", "layout وpaint وhit test. غالي وبيتعاد استخدامه."), tone: "green" },
          ]}
          labels={[tr("createElement", "createElement"), tr("createRenderObject", "createRenderObject")]}
        />
        <KeyPoints
          items={[
            tr("Rebuild = new widgets; Flutter compares runtimeType + key and updates the existing Element (reconciliation).", "الـ rebuild بيعمل widgets جديدة؛ Flutter بيقارن الـ runtimeType والـ key ويحدّث نفس الـ Element (reconciliation)."),
            tr("const widgets are canonicalised, so the subtree is skipped.", "الـ const widgets نفس الـ instance، فالـ subtree بيتخطّى."),
          ]}
        />
      </Diagram>

      <Diagram title={tr("StatefulWidget lifecycle", "دورة حياة الـ StatefulWidget")}>
        <Steps
          steps={[
            { title: "createState" },
            { title: "initState", sub: tr("controllers, subscriptions (once)", "controllers وsubscriptions (مرة واحدة)") },
            { title: "didChangeDependencies", sub: tr("safe to use .of(context)", "تقدر تستخدم ‎.of(context)") },
            { title: "build", tone: "green" },
            { title: "didUpdateWidget", sub: tr("parent sent new config", "الأب بعت config جديدة"), tone: "amber" },
            { title: "setState", sub: tr("→ build again", "← build تاني"), tone: "amber" },
            { title: "deactivate", tone: "rose" },
            { title: "dispose", sub: tr("cancel/dispose everything", "اقفل وdispose كل حاجة"), tone: "rose" },
          ]}
        />
      </Diagram>

      <Diagram title={tr("Layout rule", "قاعدة الـ layout")}>
        <Flow
          steps={[
            { title: tr("Constraints go down ↓", "الـ constraints بتنزل ↓"), sub: tr("parent: min/max width & height", "الأب بيدي min/max"), tone: "blue" },
            { title: tr("Sizes go up ↑", "الـ sizes بتطلع ↑"), sub: tr("child picks a size inside them", "الابن بيختار مقاسه جواها"), tone: "violet" },
            { title: tr("Parent sets position", "الأب بيحدد المكان"), sub: tr("child doesn't know where it is", "الابن مش عارف هو فين"), tone: "green" },
          ]}
        />
        <KeyPoints items={[tr("Unbounded errors = a child asked for infinity (ListView in Column) → wrap with Expanded / give a height.", "أخطاء unbounded = ابن طلب infinity (ListView جوه Column) ← Expanded أو ارتفاع ثابت.")]} />
      </Diagram>

      <Diagram title={tr("Keys", "الـ Keys")}>
        <Cards
          cols={4}
          items={[
            { badge: "V", title: "ValueKey", body: tr("Identity by a value (id). Reorderable lists.", "هوية بقيمة (id). للستات بتتعاد ترتيبها."), tone: "blue" },
            { badge: "O", title: "ObjectKey", body: tr("Identity by object identity.", "هوية بالـ object نفسه."), tone: "cyan" },
            { badge: "U", title: "UniqueKey", body: tr("New every build → forces a fresh State.", "جديدة كل build ← State جديدة غصب."), tone: "amber" },
            { badge: "G", title: "GlobalKey", body: tr("Unique app-wide; reach State/context, move subtree. Costly.", "فريدة في التطبيق كله؛ توصل للـ State. غالية."), tone: "rose" },
          ]}
        />
      </Diagram>

      <Diagram title={tr("Hiding a widget", "إخفاء widget")}>
        <Table
          head={["", tr("Takes space", "بياخد مساحة"), tr("Paints", "بيرسم"), tr("Keeps state", "بيحفظ الـ state"), tr("Cost", "التكلفة")]}
          rows={[
            [tr("if (show) …", "if (show) …"), "✗", "✗", "✗", tr("cheapest", "الأرخص")],
            ["Visibility", tr("optional", "اختياري"), "✗", tr("optional", "اختياري"), tr("low", "قليلة")],
            ["Offstage", "✗", "✗", "✓", tr("still lays out", "لسه بيعمل layout")],
            ["Opacity(0)", "✓", tr("yes (layer)", "أيوه (layer)"), "✓", tr("highest", "الأغلى")],
          ]}
        />
      </Diagram>

      <Diagram title={tr("Flutter architecture", "طبقات Flutter")}>
        <Layers
          items={[
            { title: tr("Framework (Dart)", "Framework (Dart)"), sub: tr("what you write against", "اللي إنت بتكتب عليه"), chips: ["Material/Cupertino", "Widgets", "Rendering", "Animation/Gestures", "Foundation"], tone: "blue" },
            { title: tr("Engine (C++)", "Engine (C++)"), sub: tr("draws every pixel itself", "بيرسم كل pixel بنفسه"), chips: ["Impeller", "Dart runtime", "Text layout", "Platform channels"], tone: "violet" },
            { title: tr("Embedder (platform)", "Embedder (المنصة)"), sub: tr("surface, input, threads, lifecycle", "الـ surface والـ input والـ threads"), chips: ["Android", "iOS", "Web", "Desktop"], tone: "green" },
          ]}
        />
      </Diagram>
    </>
  );
}

export function DartSummary() {
  return (
    <>
      <Diagram title={tr("Event loop", "الـ event loop")}>
        <Flow
          steps={[
            { title: tr("Run main() sync code", "الكود الـ sync في main()"), tone: "zinc" },
            { title: tr("Microtask queue", "الـ microtask queue"), sub: tr("drained completely: scheduleMicrotask, then()", "بتتفضى كلها: scheduleMicrotask وthen()"), tone: "rose" },
            { title: tr("Event queue", "الـ event queue"), sub: tr("ONE item: Timer, I/O, taps, Future()", "عنصر واحد: Timer وI/O وtaps وFuture()"), tone: "blue" },
          ]}
          loop={tr("repeat: microtasks first, then the next event", "تتكرر: الـ microtasks الأول، وبعدين الـ event اللي بعده")}
        />
        <Mono>{`print('A'); Future(() => print('D')); scheduleMicrotask(() => print('C')); print('B');
// A B C D`}</Mono>
      </Diagram>

      <Diagram title={tr("Variables", "المتغيرات")}>
        <Table
          head={["", tr("Reassign", "تغيير القيمة"), tr("Known at", "معروفة إمتى"), tr("Use for", "تستخدمها في")]}
          rows={[
            ["var", "✓", tr("runtime (type inferred)", "runtime (النوع بيتستنتج)"), tr("local values", "قيم محلية")],
            ["final", "✗", tr("runtime, set once", "runtime، مرة واحدة"), tr("fields, DI", "الـ fields والـ DI")],
            ["const", "✗", tr("compile time, deeply immutable", "compile time، immutable بالكامل"), tr("widgets, literals", "الـ widgets والقيم الثابتة")],
            ["late", tr("once (if final)", "مرة (لو final)"), tr("lazy / later", "بعدين / lazy"), tr("init in initState", "تهيئة في initState")],
            ["dynamic", "✓", tr("no static checks", "مفيش type checks"), tr("avoid; prefer Object?", "ابعد عنه؛ استخدم Object?")],
          ]}
        />
      </Diagram>

      <Diagram title={tr("Null safety operators", "عمليات الـ null safety")}>
        <Cards
          cols={5}
          items={[
            { badge: "?", title: tr("Nullable type", "نوع nullable"), body: "String? name", tone: "blue" },
            { badge: "?.", title: tr("Safe call", "نداء آمن"), body: "user?.name", tone: "cyan" },
            { badge: "??", title: tr("Default", "قيمة افتراضية"), body: "name ?? 'Guest'", tone: "green" },
            { badge: "!", title: tr("I promise not null", "متأكد إنها مش null"), body: tr("throws if null — use rarely", "بيرمي exception لو null — قلل منها"), tone: "rose" },
            { badge: "late", title: tr("Assigned later", "هتتحط بعدين"), body: tr("LateInitializationError if read early", "LateInitializationError لو قريتها بدري"), tone: "amber" },
          ]}
        />
      </Diagram>

      <Diagram title={tr("Async tools", "أدوات الـ async")}>
        <Cards
          cols={4}
          items={[
            { title: "Future", body: tr("One value later (or error).", "قيمة واحدة بعدين (أو error)."), tone: "blue" },
            { title: "Stream", body: tr("Many values over time. Single vs broadcast.", "قيم كتير على مدار الوقت. single أو broadcast."), tone: "violet" },
            { title: "async / await", body: tr("Waits without blocking — still ONE thread.", "بيستنى من غير ما يوقف — لسه thread واحد."), tone: "green" },
            { title: "Isolate / Isolate.run", body: tr("Real parallelism, own memory. Heavy CPU (big JSON, images).", "تنفيذ متوازي بذاكرة منفصلة. للشغل التقيل على الـ CPU."), tone: "amber" },
          ]}
        />
        <KeyPoints items={[tr("JIT in debug (hot reload) · AOT native code in release (fast start).", "JIT في الـ debug (hot reload) · AOT native code في الـ release (تشغيل سريع).")]} />
      </Diagram>
    </>
  );
}

export function StateSummary() {
  return (
    <>
      <Diagram title={tr("From local to app state", "من state محلية لـ state التطبيق")}>
        <Steps
          steps={[
            { title: "setState", sub: tr("one widget", "widget واحدة"), tone: "green" },
            { title: "ValueNotifier", sub: tr("one value, tiny", "قيمة واحدة"), tone: "green" },
            { title: "InheritedWidget", sub: tr("share down the tree", "تشارك لتحت في الشجرة"), tone: "cyan" },
            { title: "Provider", sub: tr("InheritedWidget made easy", "InheritedWidget بسهولة"), tone: "blue" },
            { title: "Riverpod", sub: tr("compile-safe, no context", "آمن ومن غير context"), tone: "violet" },
            { title: "BLoC / Cubit", sub: tr("strict, testable streams", "منظم وسهل في الـ testing"), tone: "violet" },
          ]}
        />
      </Diagram>

      <Diagram title={tr("BLoC vs Cubit", "BLoC مقابل Cubit")}>
        <Flow
          steps={[
            { title: "UI", tone: "zinc" },
            { title: "Event", sub: "LoginPressed()", tone: "amber" },
            { title: "Bloc", sub: tr("on<Event> → logic", "on<Event> ← المنطق"), tone: "violet" },
            { title: "State", sub: "Loading / Success / Failure", tone: "green" },
          ]}
          loop={tr("BlocBuilder rebuilds the UI with the new state", "الـ BlocBuilder بيعيد بناء الـ UI بالـ state الجديدة")}
        />
        <Flow
          steps={[
            { title: "UI", tone: "zinc" },
            { title: tr("cubit.login()", "cubit.login()"), sub: tr("plain method call", "نداء method عادي"), tone: "blue" },
            { title: "emit(State)", tone: "green" },
          ]}
        />
        <KeyPoints items={[tr("Cubit = less code. Bloc = events you can debounce/trace (bloc_concurrency: droppable, restartable, sequential).", "Cubit = كود أقل. Bloc = events تقدر تعملها debounce وتتبعها (bloc_concurrency).")]} />
      </Diagram>

      <Diagram title={tr("Listen the right way", "اسمع صح")}>
        <Table
          head={["", tr("Rebuilds?", "بيعمل rebuild؟"), tr("Use it", "استخدمه")]}
          rows={[
            ["BlocBuilder / context.watch / ref.watch", "✓", tr("inside build", "جوه الـ build")],
            ["BlocSelector / context.select / select()", tr("only when the slice changes", "لما الجزء ده بس يتغير"), tr("big states", "states كبيرة")],
            ["BlocListener / ref.listen", "✗", tr("side effects: SnackBar, navigation", "side effects: SnackBar وnavigation")],
            ["context.read / ref.read", "✗", tr("in callbacks (onPressed)", "في الـ callbacks (onPressed)")],
            ["BlocConsumer", tr("✓ + listener", "✓ + listener"), tr("both at once", "الاتنين مع بعض")],
          ]}
        />
      </Diagram>
    </>
  );
}

export function ArchitectureSummary() {
  return (
    <>
      <Diagram title={tr("Clean Architecture layers", "طبقات الـ Clean Architecture")}>
        <Layers
          arrow={tr("depends on", "بتعتمد على")}
          items={[
            { title: "Presentation", sub: tr("shows state, no business rules", "بتعرض الـ state، مفيهاش business rules"), chips: ["Pages/Widgets", "Cubit / ViewModel", "UI State"], tone: "blue" },
            { title: tr("Domain (pure Dart — the center)", "Domain (Dart صافي — المركز)"), sub: tr("no Flutter, no packages", "من غير Flutter ولا packages"), chips: ["Entities", "UseCases", "Repository interfaces", "Failures"], tone: "violet" },
            { title: "Data", sub: tr("implements domain interfaces", "بتنفّذ الـ interfaces بتاعة الـ domain"), chips: ["RepositoryImpl", "RemoteDataSource", "LocalDataSource", "Models/DTOs + fromJson"], tone: "green" },
          ]}
        />
        <KeyPoints items={[tr("Dependency rule: arrows point inward. Data depends on Domain (implements it), not the other way.", "قاعدة الـ dependency: الأسهم للداخل. الـ Data بتعتمد على الـ Domain (بتنفّذه)، مش العكس.")]} />
      </Diagram>

      <Diagram title={tr("One request through the layers", "request واحد عبر الطبقات")}>
        <Flow
          steps={[
            { title: "Widget", tone: "blue" },
            { title: "Cubit", tone: "blue" },
            { title: "UseCase", tone: "violet" },
            { title: "Repository", sub: tr("cache vs network", "cache ولا network"), tone: "green" },
            { title: "DataSource", sub: "Dio / Hive", tone: "green" },
          ]}
          loop={tr("back: Model → Entity → Either<Failure, T> → State", "راجع: Model ← Entity ← Either<Failure, T> ← State")}
        />
      </Diagram>

      <Diagram title="MVC · MVVM · MVI">
        <Table
          head={["", tr("Who holds logic", "مين شايل المنطق"), tr("View knows", "الـ View تعرف"), tr("In Flutter", "في Flutter")]}
          rows={[
            ["MVC", "Controller", tr("controller & model", "الـ controller والـ model"), tr("rarely used as-is", "نادراً")],
            ["MVVM", "ViewModel", tr("only observable state", "الـ state بس"), "ChangeNotifier / Cubit"],
            ["MVI", tr("reducer: intent → state", "reducer: intent ← state"), tr("one immutable state", "state واحدة immutable"), "Bloc"],
          ]}
        />
      </Diagram>

      <Diagram title={tr("Feature-first folders + DI", "الفولدرات بالـ feature + الـ DI")}>
        <Mono>{`lib/
├─ core/            # network, errors, theme, di (get_it / injectable)
└─ features/
   └─ auth/
      ├─ data/          # models, datasources, repository_impl
      ├─ domain/        # entities, repositories, usecases
      └─ presentation/  # cubit, pages, widgets`}</Mono>
        <KeyPoints
          items={[
            tr("Constructor injection everywhere; a service locator (get_it) only wires things at the root.", "constructor injection في كل حتة؛ الـ service locator (get_it) بس في الـ root."),
            tr("Flavors: dev / staging / prod via --dart-define-from-file + separate Firebase projects.", "الـ flavors: dev / staging / prod بـ --dart-define-from-file ومشاريع Firebase منفصلة."),
          ]}
        />
      </Diagram>
    </>
  );
}

export function OopSummary() {
  return (
    <>
      <Diagram title={tr("Four pillars", "الأعمدة الأربعة")}>
        <Cards
          cols={4}
          items={[
            { badge: "🔒", title: "Encapsulation", body: tr("Hide data (_private), expose behaviour via getters/methods.", "خبّي الداتا (_private) واكشف سلوك بس."), tone: "blue" },
            { badge: "🧬", title: "Inheritance", body: tr("extends: reuse + specialise. Keep shallow.", "extends: إعادة استخدام. خليها قليلة العمق."), tone: "violet" },
            { badge: "🎭", title: "Polymorphism", body: tr("Same call, different behaviour (override).", "نفس النداء، سلوك مختلف (override)."), tone: "green" },
            { badge: "🧩", title: "Abstraction", body: tr("Depend on what, not how (abstract class).", "اعتمد على \"إيه\" مش \"إزاي\"."), tone: "amber" },
          ]}
        />
      </Diagram>

      <Diagram title="extends · implements · with">
        <Table
          head={["", tr("Gets code?", "بياخد الكود؟"), tr("Must override all?", "لازم override للكل؟"), tr("How many", "كام واحد")]}
          rows={[
            ["extends", "✓", "✗", "1"],
            ["implements", "✗", "✓", tr("many", "كتير")],
            ["with (mixin)", "✓", "✗", tr("many, order matters", "كتير، والترتيب مهم")],
          ]}
        />
      </Diagram>

      <Diagram title={tr("Dart 3 class modifiers", "الـ class modifiers في Dart 3")}>
        <Table
          head={["", tr("Extend outside lib", "extend برة الـ library"), tr("Implement outside lib", "implement برة الـ library"), tr("Note", "ملاحظة")]}
          rows={[
            ["abstract", "✓", "✓", tr("can't instantiate", "متقدرش تعمل منه object")],
            ["base", "✓", "✗", tr("keeps implementation", "بيحافظ على التنفيذ")],
            ["interface", "✗", "✓", tr("contract only", "عقد بس")],
            ["final", "✗", "✗", tr("closed type", "نوع مقفول")],
            ["sealed", "✗", "✗", tr("exhaustive switch over subtypes", "switch شامل على الأنواع الفرعية")],
            ["mixin class", tr("✓ and usable with `with`", "✓ وينفع مع with"), "✓", ""],
          ]}
        />
        <KeyPoints items={[tr("Composition over inheritance — Flutter builds UIs by nesting small widgets, not subclassing.", "الـ composition أحسن من الـ inheritance — Flutter بيبني بتركيب widgets صغيرة، مش بالوراثة.")]} />
      </Diagram>
    </>
  );
}

export function SolidSummary() {
  return (
    <>
      <Diagram title={tr("SOLID at a glance", "SOLID في لمحة")}>
        <Cards
          cols={5}
          items={[
            {
              badge: "S",
              title: "Single Responsibility",
              body: tr("One reason to change.", "سبب واحد بس للتغيير."),
              bad: tr("Screen calls http + parses JSON + builds UI", "الشاشة بتنادي http وتعمل parse وتبني UI"),
              good: tr("DataSource → Repository → Cubit → Widget", "DataSource ← Repository ← Cubit ← Widget"),
              tone: "blue",
            },
            {
              badge: "O",
              title: "Open / Closed",
              body: tr("Add behaviour by adding code, not editing it.", "زوّد سلوك بإضافة كود، مش بتعديله."),
              bad: tr("switch(type) grows for every payment", "switch بيكبر مع كل طريقة دفع"),
              good: tr("abstract PaymentMethod + new class per method", "abstract PaymentMethod وكلاس لكل طريقة"),
              tone: "green",
            },
            {
              badge: "L",
              title: "Liskov Substitution",
              body: tr("A subtype must work wherever the parent works.", "الابن يشتغل في أي مكان الأب بيشتغل فيه."),
              bad: tr("ReadOnlyCache.save() throws", "ReadOnlyCache.save() بترمي exception"),
              good: tr("Split ReadableCache / WritableCache", "قسّمها ReadableCache وWritableCache"),
              tone: "amber",
            },
            {
              badge: "I",
              title: "Interface Segregation",
              body: tr("Small, focused interfaces.", "interfaces صغيرة ومتخصصة."),
              bad: tr("One fat Repository with 20 methods", "Repository واحد فيه 20 method"),
              good: tr("AuthReader, AuthWriter …", "AuthReader وAuthWriter …"),
              tone: "violet",
            },
            {
              badge: "D",
              title: "Dependency Inversion",
              body: tr("Depend on abstractions, inject the details.", "اعتمد على abstractions واحقن التفاصيل."),
              bad: tr("Cubit does `DioClient()` inside", "الـ Cubit بيعمل DioClient() جواه"),
              good: tr("Cubit(this.repo) with an interface", "Cubit(this.repo) بـ interface"),
              tone: "rose",
            },
          ]}
        />
      </Diagram>

      <Diagram title={tr("Dependency Inversion picture", "صورة الـ Dependency Inversion")}>
        <Flow
          steps={[
            { title: tr("High level: ProfileCubit", "مستوى عالي: ProfileCubit"), tone: "blue" },
            { title: tr("Abstraction: ProfileRepository", "abstraction: ProfileRepository"), sub: tr("owned by domain", "ملك الـ domain"), tone: "violet" },
            { title: tr("Low level: ApiProfileRepository", "مستوى واطي: ApiProfileRepository"), sub: tr("implements ↑", "بتنفّذ ↑"), tone: "green" },
          ]}
          labels={[tr("uses", "بيستخدم"), tr("implemented by", "متنفّذ بـ")]}
        />
        <KeyPoints
          items={[
            tr("DIP = the principle (direction of dependencies). DI = the technique (passing them in). get_it / Riverpod = tools.", "DIP = المبدأ (اتجاه الاعتماد). DI = الطريقة (تمرّرها). get_it / Riverpod = أدوات."),
            tr("Pay-off: swap a fake repository in tests; swap backend without touching UI.", "المكسب: fake repository في الـ tests، وتغيّر الباك إند من غير ما تلمس الـ UI."),
            tr("Don't over-apply: small app → simple code; add abstractions when a second implementation or a test needs them.", "متبالغش: تطبيق صغير ← كود بسيط؛ زوّد abstractions لما يبقى فيه تنفيذ تاني أو test محتاجها."),
          ]}
        />
      </Diagram>
    </>
  );
}

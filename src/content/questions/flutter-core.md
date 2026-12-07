@@@ fc-01 | junior | widgets, basics
@@Q
What is a widget in Flutter? "Everything is a widget" — what does that mean?
@@QAR
يعني ايه widget في Flutter؟ وجملة "Everything is a widget" معناها ايه؟
@@A
A widget is an **immutable description** of part of the UI — a configuration, not the thing on screen. Layout (`Padding`, `Row`), styling (`Theme`), gestures (`GestureDetector`), even app-level setup (`MaterialApp`) are all widgets that you compose into a tree.

Because widgets are cheap, immutable objects, Flutter can recreate them on every frame and diff them against the previous tree to update only what changed.
@@AR
الويدجت وصف ثابت (immutable) لجزء من الشاشة، مش الحاجة المرسومة نفسها. الـ layout والـ style والـ gestures وحتى MaterialApp كلهم ويدجتس بتركبهم في شجرة. ولأنها رخيصة وثابتة، فلاتر بيعيد بناءها ويقارنها بالقديمة ويحدّث اللي اتغير بس.

@@@ fc-02 | junior | stateless, stateful
@@Q
What is the difference between StatelessWidget and StatefulWidget?
@@QAR
ايه الفرق بين StatelessWidget وStatefulWidget؟
@@A
- **StatelessWidget** has no mutable state; its output depends only on its constructor arguments and inherited data (e.g. `Theme.of`). It rebuilds when its parent rebuilds it with new config or an inherited dependency changes.
- **StatefulWidget** is still immutable itself, but it creates a long-lived **`State` object** that holds mutable data across rebuilds. Calling `setState` marks it dirty so `build` runs again.

Use stateful when the widget owns data that changes over time (form input, animation controllers, toggles) or needs lifecycle hooks.
@@AR
الـ Stateless ملوش حالة متغيرة وشكله معتمد على الباراميترز بس. الـ Stateful الويدجت نفسه برضه immutable، بس بيعمل object اسمه State بيعيش طول عمر الويدجت وشايل البيانات المتغيرة، ولما تنادي setState بيعمل build تاني.
@@CODE
```dart
class Counter extends StatefulWidget {
  const Counter({super.key});
  @override
  State<Counter> createState() => _CounterState();
}

class _CounterState extends State<Counter> {
  int _count = 0;
  @override
  Widget build(BuildContext context) => TextButton(
        onPressed: () => setState(() => _count++),
        child: Text('$_count'),
      );
}
```

@@@ fc-03 | mid | lifecycle
@@Q
Walk through the lifecycle of a StatefulWidget's State.
@@QAR
اشرح الـ lifecycle بتاع الـ State في الـ StatefulWidget.
@@A
1. **`createState()`** — framework creates the `State`.
2. **`initState()`** — called once. Initialise controllers, subscriptions. Don't use `context` for inherited widgets here.
3. **`didChangeDependencies()`** — right after `initState` and whenever an `InheritedWidget` it depends on changes. Safe place for `Theme.of`/`MediaQuery.of`-based setup.
4. **`build()`** — may run many times; must be fast and side-effect free.
5. **`didUpdateWidget(oldWidget)`** — parent rebuilt with a new widget of the same type/key; react to changed config.
6. **`deactivate()`** — removed from the tree (may be reinserted with a GlobalKey).
7. **`dispose()`** — permanently removed. Dispose controllers, cancel streams/timers.

`mounted` is `true` between `initState` and `dispose`; check it before `setState` after an `await`.
@@AR
الترتيب: createState، بعدين initState مرة واحدة للتهيئة، didChangeDependencies لما InheritedWidget يتغير، build ممكن تتنادى كتير ولازم تبقى سريعة، didUpdateWidget لما الأب يبعت config جديد، deactivate لما يتشال، وdispose في الآخر تقفل فيها الـ controllers والـ streams. وبعد أي await اتشيك على mounted قبل setState.
@@CODE
```dart
class _SearchState extends State<Search> {
  late final TextEditingController _controller;
  StreamSubscription<String>? _sub;

  @override
  void initState() {
    super.initState();
    _controller = TextEditingController(text: widget.initial);
    _sub = widget.results.listen((_) {});
  }

  @override
  void didUpdateWidget(covariant Search oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.results != widget.results) {
      _sub?.cancel();
      _sub = widget.results.listen((_) {});
    }
  }

  Future<void> _load() async {
    final data = await fetch();
    if (!mounted) return;
    setState(() {/* use data */});
  }

  @override
  void dispose() {
    _sub?.cancel();
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => TextField(controller: _controller);
}
```

@@@ fc-04 | mid | trees, internals
@@Q
Explain the Widget tree, Element tree and RenderObject tree.
@@QAR
اشرح الـ Widget tree والـ Element tree والـ RenderObject tree.
@@A
- **Widget tree** — immutable configuration, rebuilt often and cheaply.
- **Element tree** — the instantiation of widgets at a location in the tree. Elements are long-lived, hold a reference to the current widget and to the `State` (for stateful widgets), and manage the parent/child relationships. On rebuild, an element compares the new widget with the old one (`runtimeType` and `key`): if they match it **updates** in place, otherwise it unmounts and creates a new subtree.
- **RenderObject tree** — does layout, painting and hit testing. Only `RenderObjectWidget`s (e.g. `Padding`, `Opacity`) create render objects; `StatelessWidget`s don't.

This split is why rebuilding widgets is cheap: the expensive objects (elements, render objects) are reused.
@@AR
فيه تلات شجرات: الـ Widget tree وصف ثابت بيتبني كتير، والـ Element tree هي النسخة الحية اللي بتربط الويدجت بمكانه وشايلة الـ State وبتقارن الويدجت الجديد بالقديم (النوع والـ key) عشان تحدّث بدل ما تعيد إنشاء، والـ RenderObject tree اللي بتعمل layout ورسم. عشان كده الـ rebuild رخيص لأن الحاجات التقيلة بتتعاد استخدامها.
@@FOLLOW
- What is `BuildContext` in terms of these trees?
- When does an element get recreated instead of updated?

@@@ fc-05 | junior | buildcontext
@@Q
What is BuildContext?
@@QAR
يعني ايه BuildContext؟
@@A
`BuildContext` is a handle to the widget's location in the tree — it **is** the `Element`. You use it to look up ancestors: `Theme.of(context)`, `MediaQuery.of(context)`, `Navigator.of(context)`, `context.read<T>()`.

Common mistake: using a context that's *above* the widget you're looking for — e.g. calling `Scaffold.of(context)` with the context of the widget that creates the `Scaffold`. Fix with a `Builder` or by extracting a child widget. Also don't use a `BuildContext` across an `await` without checking `context.mounted`.
@@AR
الـ BuildContext هو مكان الويدجت في الشجرة، وفعلياً هو الـ Element. بتستخدمه عشان تدور على حاجة فوقك زي Theme.of أو Navigator.of. الغلط الشائع إنك تستخدم context أعلى من الحاجة اللي بتدور عليها زي Scaffold.of في نفس الويدجت اللي عامل Scaffold، والحل Builder. وبعد await اتشيك على context.mounted.
@@CODE
```dart
Scaffold(
  body: Builder(
    // this context is BELOW the Scaffold
    builder: (context) => ElevatedButton(
      onPressed: () => ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(content: Text('Hi'))),
      child: const Text('Show'),
    ),
  ),
);
```

@@@ fc-07 | junior | const
@@Q
Why should you use `const` constructors for widgets?
@@QAR
ليه المفروض تستخدم `const` constructors للـ widgets؟
@@A
A `const` widget is created once at compile time and **canonicalised** — every use refers to the same instance. When the parent rebuilds, Flutter sees the child is the *identical* object and skips rebuilding that subtree entirely. It also reduces allocations and GC pressure.

Enable the `prefer_const_constructors` lint and give your own widgets `const` constructors.
@@AR
الويدجت الـ const بيتعمل مرة واحدة وقت الكومبايل، وكل مرة بتستخدمه هو نفس الـ object. فلما الأب يعمل rebuild، فلاتر بيلاقي الابن هو هو فبيتخطى الـ rebuild بتاعه خالص، وكمان بيقلل الـ allocations.
@@CODE
```dart
class Header extends StatelessWidget {
  const Header({super.key});
  @override
  Widget build(BuildContext context) => const Padding(
        padding: EdgeInsets.all(16),
        child: Text('Products'),
      );
}
```

@@@ fc-08 | mid | inherited
@@Q
What is InheritedWidget and how does `of(context)` work?
@@QAR
يعني ايه InheritedWidget، و`of(context)` بتشتغل إزاي؟
@@A
`InheritedWidget` efficiently propagates data **down** the tree. A descendant calls `context.dependOnInheritedWidgetOfExactType<T>()` (wrapped as `T.of(context)`), which is an O(1) lookup and **registers a dependency**. When the inherited widget is replaced and `updateShouldNotify` returns true, only the dependents rebuild.

`Theme`, `MediaQuery`, `Directionality` and Provider are built on it. `getInheritedWidgetOfExactType` reads without subscribing.
@@AR
الـ InheritedWidget بيوصل بيانات لتحت في الشجرة بكفاءة. لما ابن ينادي of(context) بيلاقيه بسرعة وبيسجل نفسه كـ dependent، ولما البيانات تتغير وupdateShouldNotify ترجع true، اللي معتمدين بس هما اللي بيعملوا rebuild. Theme وMediaQuery وProvider مبنيين عليه.
@@CODE
```dart
class UserScope extends InheritedWidget {
  const UserScope({super.key, required this.user, required super.child});
  final String user;

  static UserScope of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<UserScope>()!;

  @override
  bool updateShouldNotify(UserScope old) => old.user != user;
}
```

@@@ fc-09 | junior | hot-reload
@@Q
What is the difference between hot reload, hot restart and full restart?
@@QAR
ايه الفرق بين hot reload وhot restart والـ full restart؟
@@A
- **Hot reload** — injects updated source into the running Dart VM and rebuilds the widget tree. **State is preserved**. Doesn't re-run `main()` or `initState`, and won't pick up changes to static/global initialisers.
- **Hot restart** — reloads the code and restarts the Dart app from `main()`; **state is lost**, but native code isn't rebuilt. Faster than a full restart.
- **Full restart / rebuild** — needed for native changes (new plugin, `AndroidManifest`, `Info.plist`, Gradle/Pods).

Hot reload works because debug builds use the JIT compiler; release builds are AOT-compiled.
@@AR
الـ hot reload بيحقن الكود الجديد ويعمل rebuild ويحافظ على الـ state، بس مش بيعيد main ولا initState. الـ hot restart بيعيد التطبيق من main والـ state بتضيع. والـ full restart لازم لو غيرت حاجة native زي plugin جديد أو Info.plist. الـ hot reload شغال بسبب الـ JIT في الـ debug.

@@@ fc-10 | junior | layout
@@Q
Explain Flutter's layout rule: "Constraints go down, sizes go up, parent sets position."
@@QAR
اشرح قاعدة الـ layout في Flutter: "Constraints go down, sizes go up, parent sets position".
@@A
- A parent passes **constraints** (min/max width and height) to each child.
- The child picks a **size** within those constraints and reports it up.
- The parent decides the child's **position**.

So a widget can't size itself arbitrarily — e.g. a `Container(width: 100)` inside a tight constraint (like the full screen) is forced to the parent's size. This explains errors like "unbounded height" when a `ListView` sits in a `Column` (the column gives infinite height) — fix with `Expanded` or a fixed height.
@@AR
الأب بيدي الابن constraints (أقل وأكبر عرض وطول)، والابن بيختار مقاسه جوه الحدود دي ويبلغ الأب، والأب يحدد مكانه. عشان كده ListView جوه Column بيضرب unbounded height لأن الـ Column بيديله طول لا نهائي، والحل Expanded.
@@CODE
```dart
Column(
  children: [
    const Text('Header'),
    Expanded(               // gives the ListView a bounded height
      child: ListView.builder(
        itemCount: 100,
        itemBuilder: (_, i) => ListTile(title: Text('Item $i')),
      ),
    ),
  ],
);
```

@@@ fc-11 | mid | expanded, flexible
@@Q
What is the difference between Expanded, Flexible and Spacer?
@@QAR
ايه الفرق بين Expanded وFlexible وSpacer؟
@@A
All three work inside `Row`/`Column`/`Flex`:
- **`Flexible`** (`fit: FlexFit.loose`) — child *may* take up to its share of the free space but can be smaller.
- **`Expanded`** — a `Flexible` with `FlexFit.tight`: child *must* fill its share.
- **`Spacer`** — an empty `Expanded`, used to push siblings apart.

`flex` sets the ratio of the remaining space.
@@AR
التلاتة جوه Row أو Column. الـ Flexible بيسمح للابن ياخد لحد نصيبه من المساحة بس ممكن يبقى أصغر، الـ Expanded لازم يملا نصيبه، والـ Spacer مجرد Expanded فاضي بيزق العناصر لبعيد. والـ flex بيحدد النسبة.

@@@ fc-12 | mid | app-lifecycle
@@Q
How do you listen to app lifecycle changes (background/foreground)?
@@QAR
إزاي تسمع لتغييرات الـ app lifecycle (لما التطبيق يروح للخلفية أو يرجع)؟
@@A
Use `AppLifecycleListener` (Flutter 3.13+) or implement `WidgetsBindingObserver` and override `didChangeAppLifecycleState`. States: `resumed`, `inactive`, `hidden`, `paused`, `detached`.

Typical uses: pause video, refresh data on resume, lock the app, flush analytics on pause. Always dispose the listener / remove the observer.
@@AR
استخدم AppLifecycleListener أو WidgetsBindingObserver واسمع للحالات resumed وpaused وغيرها. بنستخدمها عشان نوقف فيديو أو نحدث الداتا لما المستخدم يرجع أو نقفل التطبيق. ومتنساش تعمل dispose.
@@CODE
```dart
class _HomeState extends State<Home> {
  late final AppLifecycleListener _listener;

  @override
  void initState() {
    super.initState();
    _listener = AppLifecycleListener(
      onResume: () => refresh(),
      onPause: () => saveDraft(),
    );
  }

  @override
  void dispose() {
    _listener.dispose();
    super.dispose();
  }
  // ...
}
```

@@@ fc-13 | senior | engine, architecture
@@Q
Describe Flutter's architecture layers. How does Flutter render without native UI components?
@@QAR
اشرح طبقات الـ architecture بتاعة Flutter. إزاي Flutter بيرسم من غير native UI components؟
@@A
- **Framework (Dart)** — Material/Cupertino → Widgets → Rendering → Animation/Painting/Gestures → Foundation.
- **Engine (C++)** — the **Impeller** renderer (Skia on older/some platforms), Dart runtime, text layout, platform channels.
- **Embedder (platform-specific)** — hosts the engine in an Android Activity, iOS UIViewController, desktop window or web page, providing the surface, input, threads and event loop.

Flutter doesn't wrap native widgets: it **paints every pixel itself** onto a surface supplied by the platform. That's why UI looks identical across platforms, and why native views need special embedding (`PlatformView`).
@@AR
فلاتر تلات طبقات: الـ Framework بالـ Dart (الويدجتس والـ rendering)، والـ Engine بالـ C++ وفيه Impeller للرسم والـ Dart runtime، والـ Embedder الخاص بكل منصة اللي بيستضيف الـ engine. فلاتر مش بيستخدم ويدجتس الـ native، هو بيرسم كل بكسل بنفسه، وعشان كده الـ native views محتاجة PlatformView.
@@FOLLOW
- What is Impeller and why did it replace Skia on iOS?

@@@ fc-15 | mid | slivers, scrolling
@@Q
What are Slivers and when do you use CustomScrollView?
@@QAR
يعني ايه Slivers، وامتى تستخدم CustomScrollView؟
@@A
A **sliver** is a portion of a scrollable area that lays itself out lazily using **sliver constraints** (scroll offset, remaining space) instead of box constraints. `CustomScrollView` combines several slivers into **one** scroll view.

Use it when you need mixed scrolling content with a single scroll position: a collapsing `SliverAppBar`, a grid followed by a list, sticky/persistent headers (`SliverPersistentHeader`, `PinnedHeaderSliver`), or `SliverFillRemaining`. Use `SliverToBoxAdapter` to put a normal widget inside.
@@AR
الـ sliver جزء من مساحة الاسكرول بيترسم lazy بـ constraints خاصة بالاسكرول. الـ CustomScrollView بيجمع كذا sliver في اسكرول واحد. بتستخدمه لما تحتاج AppBar بيتقفل، أو grid وبعده list، أو headers ثابتة.
@@CODE
```dart
CustomScrollView(
  slivers: [
    const SliverAppBar(
      expandedHeight: 200,
      pinned: true,
      flexibleSpace: FlexibleSpaceBar(title: Text('Store')),
    ),
    SliverGrid.count(crossAxisCount: 2, children: [for (final c in categories) CategoryTile(c)]),
    SliverList.builder(
      itemCount: products.length,
      itemBuilder: (_, i) => ProductTile(products[i]),
    ),
  ],
);
```
@@SOURCE
- thecodexhub/flutter-interview-questions (GitHub) | https://github.com/thecodexhub/flutter-interview-questions

@@@ fc-16 | mid | animations
@@Q
Implicit vs explicit animations — what's the difference?
@@QAR
ايه الفرق بين الـ implicit والـ explicit animations؟
@@A
- **Implicit** — `AnimatedContainer`, `AnimatedOpacity`, `AnimatedSwitcher`, `TweenAnimationBuilder`: you change a property and the widget animates to it automatically. No controller. Great for simple state-driven transitions.
- **Explicit** — you own an `AnimationController` (needs a `TickerProvider`), control start/stop/reverse/repeat, chain `Tween`s and `CurvedAnimation`s, and render with `AnimatedBuilder` or `*Transition` widgets. Needed for looping, staggered, gesture-driven or coordinated animations.
@@AR
الـ implicit زي AnimatedContainer: بتغير قيمة والويدجت يتحرك لوحده من غير controller. الـ explicit بتمسك AnimationController بنفسك وتتحكم في البداية والتكرار والعكس، ومحتاجه للأنيميشن المتكرر أو المتتابع أو المربوط بحركة الإيد.
@@CODE
```dart
// implicit
AnimatedContainer(
  duration: const Duration(milliseconds: 300),
  width: expanded ? 200 : 80,
  color: expanded ? Colors.blue : Colors.grey,
);

// explicit
class _PulseState extends State<Pulse> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(seconds: 1))
    ..repeat(reverse: true);

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) =>
      ScaleTransition(scale: Tween(begin: 0.9, end: 1.1).animate(_c), child: widget.child);
}
```
@@SOURCE
- thecodexhub/flutter-interview-questions (GitHub) | https://github.com/thecodexhub/flutter-interview-questions
- debasmitasarkar/flutter_interview_topics (GitHub) | https://github.com/debasmitasarkar/flutter_interview_topics

@@@ fc-17 | mid | ticker, vsync
@@Q
What are a Ticker, `vsync` and `TickerProviderStateMixin`?
@@QAR
يعني ايه Ticker و`vsync` و`TickerProviderStateMixin`؟
@@A
A **Ticker** calls a callback **once per frame** (synced with the screen refresh). An `AnimationController` uses one to advance its value.

`vsync: this` gives the controller a `TickerProvider`. With `SingleTickerProviderStateMixin` (one controller) or `TickerProviderStateMixin` (several), tickers are **muted when the widget isn't visible** (e.g. on a route behind another, `TickerMode` disabled), saving battery and CPU.
@@AR
الـ Ticker بينادي callback مرة كل فريم متزامن مع الشاشة، والـ AnimationController بيستخدمه. الـ vsync: this بيديله TickerProvider، والـ mixin بيوقف الـ ticker لما الويدجت مش ظاهرة عشان يوفر بطارية. Single لو controller واحد، والتاني لو أكتر.
@@SOURCE
- LinkedIn — Top 31 Flutter Interview Questions | https://www.linkedin.com/pulse/top-31-flutter-interview-questions-answers-pros-oraxtech-5ap1f
- thecodexhub/flutter-interview-questions (GitHub) | https://github.com/thecodexhub/flutter-interview-questions

@@@ fc-18 | junior | visibility
@@Q
What is the difference between Visibility, Offstage, Opacity and simply not adding the widget?
@@QAR
ايه الفرق بين Visibility وOffstage وOpacity، وإنك ببساطة ما تحطش الـ widget أصلاً؟
@@A
- **`if (show) widget`** — the widget is removed from the tree; its state is lost. Cheapest when hidden.
- **`Opacity(opacity: 0)`** — still laid out, painted (transparent) and **still receives taps**; keeps state.
- **`Offstage`** — laid out but not painted and not hit-testable; keeps state; still costs layout.
- **`Visibility`** — a configurable wrapper: by default removes the child (`replacement`), or with `maintainState`/`maintainSize`/`maintainAnimation` keeps it alive or reserves its space.
@@AR
لو استخدمت if الويدجت بتتشال من الشجرة والـ state بتضيع. الـ Opacity صفر لسه بترسم وبتستقبل اللمس. الـ Offstage بتعمل layout بس من غير رسم ولمس. والـ Visibility بتقدر تظبطها تحافظ على الـ state أو المساحة.
@@SOURCE
- dev.to — Flutter Interview Questions Part 14 | https://dev.to/anurag_dev/flutter-interview-questions-part-14-flutter-3x-latest-features-rapid-fire-413o
- thecodexhub/flutter-interview-questions (GitHub) | https://github.com/thecodexhub/flutter-interview-questions

@@@ fc-19 | junior | container, sizedbox
@@Q
Container vs SizedBox — which should you use?
@@QAR
Container ولا SizedBox، تستخدم أنهي واحد؟
@@A
`Container` is a convenience widget that combines padding, margin, decoration, constraints, alignment and transform — it builds several widgets internally. `SizedBox` only gives a fixed size and has a `const` constructor.

For spacing or a fixed size use `const SizedBox(height: 16)`; use `Container` (or better, the specific widgets `Padding`, `DecoratedBox`, `ColoredBox`) only when you need its extra features. The `sized_box_for_whitespace` lint enforces this.
@@AR
الـ Container ويدجت متجمعة فيها padding وmargin وdecoration وغيرهم. الـ SizedBox بيدي مقاس بس وينفع const. للمسافات استخدم SizedBox، والـ Container لما تحتاج مميزاته، والأحسن تستخدم الويدجت المتخصصة زي Padding وDecoratedBox.
@@SOURCE
- LinkedIn — Top 31 Flutter Interview Questions | https://www.linkedin.com/pulse/top-31-flutter-interview-questions-answers-pros-oraxtech-5ap1f
- thecodexhub/flutter-interview-questions (GitHub) | https://github.com/thecodexhub/flutter-interview-questions

@@@ fc-20 | junior | main, runapp
@@Q
What is the difference between `main()` and `runApp()`? What does `WidgetsFlutterBinding.ensureInitialized()` do?
@@QAR
ايه الفرق بين `main()` و`runApp()`؟ و`WidgetsFlutterBinding.ensureInitialized()` بتعمل ايه؟
@@A
- `main()` is the Dart program's entry point.
- `runApp(widget)` attaches the given widget as the **root** of the widget tree and starts rendering it full-screen.
- `WidgetsFlutterBinding.ensureInitialized()` creates the binding (the glue between the framework and the engine) **before** `runApp`. You need it if you call plugins/platform channels or `await` setup (Firebase, SharedPreferences) before `runApp`.
@@AR
الـ main نقطة بداية البرنامج. الـ runApp بتخلي الويدجت هي جذر الشجرة وتبدأ ترسم. والـ ensureInitialized بتجهز الربط بين الفريمورك والـ engine قبل runApp، ومحتاجها لو بتنادي plugins أو بتعمل await لحاجة زي Firebase قبل runApp.
@@SOURCE
- LinkedIn — Top 31 Flutter Interview Questions | https://www.linkedin.com/pulse/top-31-flutter-interview-questions-answers-pros-oraxtech-5ap1f

@@@ fc-21 | mid | responsive, screenutil
@@Q
How do you build responsive and adaptive layouts? Why do many apps use ScreenUtil, and what are its downsides?
@@QAR
إزاي تعمل layouts تبقى responsive وadaptive؟ وليه تطبيقات كتير بتستخدم ScreenUtil، وايه عيوبه؟
@@A
- **`LayoutBuilder`** — gives the **parent's constraints**; best for components that adapt to the space they get.
- **`MediaQuery.sizeOf(context)`** — the whole window size; use specific getters (`sizeOf`, `paddingOf`) to avoid rebuilding on every MediaQuery change.
- Breakpoints (e.g. compact < 600, medium < 840, expanded) to switch between a bottom nav, navigation rail, and a two-pane layout.
- Flexible widgets: `Expanded`, `Wrap`, `FractionallySizedBox`, `AspectRatio`, `GridView` with `maxCrossAxisExtent`, `ConstrainedBox(maxWidth)`.
- **Adaptive** means also respecting platform conventions (Cupertino vs Material, mouse/keyboard on desktop) and `SafeArea` for notches.

**ScreenUtil** (`flutter_screenutil`) scales every size against the design file (e.g. 375×812): `16.w`, `40.h`, `14.sp`. On phones it matches Figma with little effort. Downsides:
- **It scales, it doesn't adapt.** On a tablet, foldable, desktop or landscape everything just gets bigger; a real responsive UI changes the **layout**.
- Scaling text can fight the user's own font-size setting (accessibility).
- Every number in the app is coupled to the package and its init; values like `100.h` look odd on very tall or short screens.

Balanced approach: layouts from constraints and breakpoints, fixed logical pixels for most spacing, scaling (if any) sparingly.
@@AR
الـ LayoutBuilder بيديك مساحة الأب ومناسب للمكونات، والـ MediaQuery.sizeOf بيديك مقاس الشاشة كلها. اعمل breakpoints تبدل فيها بين bottom nav وrail وشاشة بعمودين، واستخدم Wrap وAspectRatio وGridView المرن وSafeArea، واحترم شكل كل منصة. الـ ScreenUtil بيكبّر ويصغّر المقاسات على حسب مقاس التصميم فالتطبيق بيطلع شبه Figma بسرعة، بس عيبه إنه بيكبّر بس ومش بيغيّر الـ layout، فعلى التابلت كل حاجة بتبقى ضخمة، وممكن يتعارض مع حجم الخط اللي المستخدم مختاره. الأحسن تبني الـ layout بـ breakpoints وتستخدم الـ scaling بحدود.
@@CODE
```dart
// Adapt the layout, not just the sizes
LayoutBuilder(
  builder: (context, constraints) {
    if (constraints.maxWidth >= 840) {
      return const Row(children: [
        SizedBox(width: 320, child: InboxList()),
        Expanded(child: MailDetail()),
      ]);
    }
    return const InboxList();
  },
);
```
@@SOURCE
- thecodexhub/flutter-interview-questions (GitHub) | https://github.com/thecodexhub/flutter-interview-questions
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e

@@@ fc-22 | mid | custompainter
@@Q
When and how do you use CustomPainter?
@@QAR
امتى وإزاي تستخدم CustomPainter؟
@@A
When built-in widgets can't express the drawing: charts, gauges, signatures, custom shapes, game-like graphics. You extend `CustomPainter`, draw on the `Canvas` in `paint`, and return whether to repaint from `shouldRepaint`. Pass a `Listenable` (e.g. an `AnimationController`) to `super(repaint:)` to repaint on every tick without rebuilding widgets. Wrap heavy painters in a `RepaintBoundary`.
@@AR
لما الويدجتس الجاهزة متكفيش: رسوم بيانية، عدادات، توقيع، أشكال خاصة. بتورث CustomPainter وترسم على الـ Canvas، وshouldRepaint تقول امتى يعيد الرسم، وتقدر تمرر AnimationController عشان يعيد الرسم كل فريم من غير rebuild.
@@CODE
```dart
class ProgressRingPainter extends CustomPainter {
  ProgressRingPainter(this.progress);
  final double progress;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = const Color(0xFF0B6BCB)
      ..strokeWidth = 8
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round;
    canvas.drawArc(Offset.zero & size, -1.5708, 6.2832 * progress, false, paint);
  }

  @override
  bool shouldRepaint(ProgressRingPainter old) => old.progress != progress;
}

// CustomPaint(size: const Size(64, 64), painter: ProgressRingPainter(0.7))
```
@@SOURCE
- thecodexhub/flutter-interview-questions (GitHub) | https://github.com/thecodexhub/flutter-interview-questions

@@@ fc-23 | junior | material3, theming
@@Q
How do theming and Material 3 work? What is `ColorScheme.fromSeed`?
@@QAR
الـ theming والـ Material 3 بيشتغلوا إزاي؟ ويعني ايه `ColorScheme.fromSeed`؟
@@A
`ThemeData` defines colours, typography and component styles for the app; widgets read it with `Theme.of(context)`. Material 3 is the default since Flutter 3.16.

`ColorScheme.fromSeed(seedColor: ...)` generates a full, accessible tonal palette (primary, secondary, surface, container colours...) from one colour, with matching light and dark variants. Define both `theme` and `darkTheme` and use `themeMode`. Use colour roles (`colorScheme.primary`, `onPrimary`) instead of hard-coded colours; add custom tokens with `ThemeExtension`.
@@AR
الـ ThemeData بيحدد الألوان والخطوط وستايل المكونات والويدجتس بتقراه بـ Theme.of. Material 3 بقى الافتراضي. الـ fromSeed بيطلع palette كاملة من لون واحد بنسخة فاتحة وغامقة. استخدم أدوار الألوان بدل ما تكتب الألوان بإيدك، وThemeExtension للحاجات الخاصة.
@@CODE
```dart
MaterialApp(
  theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF0B6BCB))),
  darkTheme: ThemeData(
    colorScheme: ColorScheme.fromSeed(
      seedColor: const Color(0xFF0B6BCB),
      brightness: Brightness.dark,
    ),
  ),
  themeMode: ThemeMode.system,
);
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 14 | https://dev.to/anurag_dev/flutter-interview-questions-part-14-flutter-3x-latest-features-rapid-fire-413o

@@@ fc-24 | mid | impeller
@@Q
What is Impeller and why did it replace Skia as the default renderer?
@@QAR
يعني ايه Impeller، وليه بقى الـ renderer الأساسي بدل Skia؟
@@A
Skia compiled **shaders at runtime** the first time an effect was drawn, causing **first-run jank** (stutter on the first animation). Workarounds like shader warm-up were fragile.

**Impeller** precompiles a smaller, fixed set of shaders at **build time** and uses modern GPU APIs (Metal on iOS, Vulkan on Android, with an OpenGL fallback), giving predictable frame times. It's the default on iOS and on modern Android devices.
@@AR
الـ Skia كان بيعمل compile للـ shaders وقت التشغيل أول مرة فكان بيحصل تقطيع في أول أنيميشن. الـ Impeller بيجهز الـ shaders وقت البناء ويستخدم Metal وVulkan، فالأداء بقى ثابت ومتوقع، وهو الافتراضي في iOS وأندرويد الحديث.
@@SOURCE
- dev.to — Flutter Interview Questions Part 14 | https://dev.to/anurag_dev/flutter-interview-questions-part-14-flutter-3x-latest-features-rapid-fire-413o
- dev.to — Flutter Interview Questions Part 9 | https://dev.to/anurag_dev/flutter-interview-questions-part-9-plugins-cicd-deployment-miscellaneous-advanced-4481

@@@ fc-25 | mid | accessibility
@@Q
How do you make a Flutter app accessible?
@@QAR
إزاي تخلي تطبيق Flutter accessible؟
@@A
- Provide **semantic labels**: `Semantics(label: ...)`, `Image(semanticLabel: ...)`, `tooltip` on icon buttons; `ExcludeSemantics` for decorative content.
- Respect **text scaling** — don't use fixed heights that clip text; test with large fonts.
- Sufficient **colour contrast** and don't rely only on colour.
- **Touch targets** at least 48×48.
- Logical focus order and keyboard support (`FocusTraversalGroup`) for desktop/web.
- Test with **TalkBack/VoiceOver**, and add `meetsGuideline(textContrastGuideline)` / `androidTapTargetGuideline` checks in widget tests.
@@AR
حط labels للقارئ الصوتي بـ Semantics وtooltip، واحترم تكبير الخط ومتعملش ارتفاعات ثابتة، وتباين ألوان كويس، وأهداف لمس 48 على الأقل، وترتيب focus منطقي، وجرب بـ TalkBack وVoiceOver، وفيه checks جاهزة في الـ widget tests.
@@CODE
```dart
IconButton(
  tooltip: 'Add to cart',          // read by screen readers
  icon: const Icon(Icons.add_shopping_cart),
  onPressed: addToCart,
);

testWidgets('meets tap target guideline', (tester) async {
  final handle = tester.ensureSemantics();
  await tester.pumpWidget(const MaterialApp(home: ProductPage()));
  await expectLater(tester, meetsGuideline(androidTapTargetGuideline));
  handle.dispose();
});
```
@@SOURCE
- debasmitasarkar/flutter_interview_topics (GitHub) | https://github.com/debasmitasarkar/flutter_interview_topics

@@@ fc-26 | mid | puzzle, lifecycle
@@Q
Rapid fire: Can you call `setState` in `initState`? Can the same widget instance appear twice in the tree? What happens if `build` returns null?
@@QAR
أسئلة سريعة: ينفع تنادي `setState` جوه `initState`؟ ينفع نفس الـ widget instance تظهر مرتين في الشجرة؟ ايه اللي يحصل لو `build` رجّعت null؟
@@A
- **`setState` in `initState`** — pointless (the first `build` hasn't happened yet; just assign the field) and it asserts in debug if called synchronously during build. For work that needs the first frame, use `WidgetsBinding.instance.addPostFrameCallback`.
- **Same widget instance twice** — yes for normal widgets: widgets are just configuration, so one `const Text('x')` can be used in many places; each spot gets its own element. A widget with a **`GlobalKey`** can only appear once.
- **`build` returning null** — not allowed with null safety (`Widget` is non-nullable); return `const SizedBox.shrink()` for "nothing".
@@AR
الـ setState في initState مالهاش لازمة لأن أول build لسه محصلش، اكتب القيمة على طول، ولو محتاج حاجة بعد أول فريم استخدم addPostFrameCallback. نفس الويدجت ينفع تتحط في أكتر من مكان لأنها مجرد config، إلا لو عليها GlobalKey. والـ build مينفعش ترجع null، رجّع SizedBox.shrink.
@@SOURCE
- dev.to — Flutter Interview Questions Part 14 | https://dev.to/anurag_dev/flutter-interview-questions-part-14-flutter-3x-latest-features-rapid-fire-413o

@@@ fc-27 | senior | internals, rendering
@@Q
What is the difference between `markNeedsBuild`, `markNeedsLayout` and `markNeedsPaint`?
@@QAR
ايه الفرق بين `markNeedsBuild` و`markNeedsLayout` و`markNeedsPaint`؟
@@A
They schedule work for different phases of the next frame, from most to least expensive:
- **`markNeedsBuild()`** (Element) — the widget must **rebuild**. This is what `setState` calls. Rebuilding may then trigger layout/paint if the render objects change.
- **`markNeedsLayout()`** (RenderObject) — the **size or position** may change (e.g. new text, padding). Layout propagates up to the nearest **relayout boundary**, then down again; paint follows.
- **`markNeedsPaint()`** (RenderObject) — only the **appearance** changed (colour, opacity of a custom painter); no layout. It repaints up to the nearest **repaint boundary** layer.

Good render objects call the cheapest one possible — e.g. changing only a colour should call `markNeedsPaint`, not `markNeedsLayout`. That's why animating `Transform` or `Opacity` through layers is cheaper than animating `width`.
@@AR
التلاتة بيطلبوا شغل في الفريم الجاي بس في مراحل مختلفة. الـ markNeedsBuild يعني الويدجت تتبني تاني وده اللي setState بتناديه. الـ markNeedsLayout يعني المقاس أو المكان ممكن يتغير وبيطلع لحد أقرب relayout boundary. الـ markNeedsPaint يعني الشكل بس اتغير من غير layout. الأرخص هو الـ paint، وعشان كده تحريك Transform أرخص من تحريك العرض.
@@CODE
```dart
class RenderDot extends RenderBox {
  RenderDot(this._color, this._radius);
  Color _color;
  double _radius;

  set color(Color v) {
    if (v == _color) return;
    _color = v;
    markNeedsPaint();          // appearance only
  }

  set radius(double v) {
    if (v == _radius) return;
    _radius = v;
    markNeedsLayout();         // size changes
  }

  @override
  void performLayout() => size = constraints.constrain(Size.square(_radius * 2));

  @override
  void paint(PaintingContext context, Offset offset) =>
      context.canvas.drawCircle(offset + Offset(_radius, _radius), _radius, Paint()..color = _color);
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 6 | https://dev.to/anurag_dev/flutter-interview-questions-part-6-advanced-flutter-platform-channels-internals-keys--432l

@@@ fc-28 | senior | internals, reconciliation, element
@@Q
What is widget reconciliation? How does Flutter decide whether to update or recreate an element, and what is the Element lifecycle?
@@QAR
يعني ايه widget reconciliation؟ إزاي Flutter بيقرر يحدّث الـ element ولا يعمل واحد جديد، وايه هو الـ Element lifecycle؟
@@A
When a parent rebuilds, each child element compares the **new widget** with its **old widget** using `Widget.canUpdate(old, new)`, which is true when `old.runtimeType == new.runtimeType && old.key == new.key`:
- **true** → the element is **kept** and updated (`element.update(newWidget)`); a `StatefulWidget` keeps its `State` and gets `didUpdateWidget`.
- **false** → the old element (and its whole subtree, state included) is **unmounted**, and a new element is inflated.

For lists of children, `updateChildren` walks from both ends matching by position, then matches the middle by **key** — that's why keys matter when items are reordered. Changing a widget's type at the same spot (e.g. wrapping a child in `Padding` conditionally) also destroys the child's state.

**Element lifecycle**
1. **Created** — `widget.createElement()` (a stateful element also calls `createState()`).
2. **mount** — inserted under its parent, becomes **active**, builds its children (`initState`, then `build`).
3. **update** — when `canUpdate` is true it receives a new widget (`didUpdateWidget`), then rebuilds when dirty.
4. **deactivate** — removed from the tree (`State.deactivate`); sits in an **inactive** list until the end of the frame. With a **GlobalKey** it can be **reactivated** elsewhere in the same frame, keeping its state.
5. **unmount** — if not reused by the end of the frame it becomes **defunct**: `State.dispose()` runs.
@@AR
لما الأب يعمل rebuild، كل element بيقارن الويدجت الجديدة بالقديمة بـ canUpdate: لو نفس النوع ونفس الـ key بيحتفظ بالـ element ويحدّثه والـ State بتفضل، ولو لأ بيشيل الـ element واللي تحته كله ويعمل جديد. في الليستات بيطابق بالمكان وبعدين بالـ key. دورة حياة الـ element: بيتعمل بـ createElement، وبعدين mount فيبقى active ويبني ولاده، وبعدين update لما الأب يبعت ويدجت جديدة، ولما يتشال بيعمل deactivate ويستنى لآخر الفريم، ولو عليه GlobalKey ممكن يرجع في مكان تاني بنفس الـ state، ولو محدش استخدمه بيعمل unmount وdispose.
@@CODE
```dart
// ❌ toggling the wrapper changes the child's position/type in the tree,
//    so CounterField loses its State every time `padded` flips
Widget build(BuildContext context) => padded
    ? const Padding(padding: EdgeInsets.all(8), child: CounterField())
    : const CounterField();

// ✅ keep the same structure; change only configuration
Widget build(BuildContext context) => Padding(
      padding: EdgeInsets.all(padded ? 8 : 0),
      child: const CounterField(),
    );
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 6 | https://dev.to/anurag_dev/flutter-interview-questions-part-6-advanced-flutter-platform-channels-internals-keys--432l

@@@ fc-30 | mid | animations, hero
@@Q
How does the Hero animation work?
@@QAR
الـ Hero animation بتشتغل إزاي؟
@@A
Wrap a widget on **both** routes in `Hero` with the **same `tag`**. When navigating, the `Navigator`'s `HeroController`:
1. finds matching tags on the old and new routes,
2. measures both positions/sizes,
3. lifts the widget into the **Overlay** and animates ("flies") it from the source rect to the destination rect while the route transition runs,
4. drops it into the new route at the end.

Tags must be **unique within each route** (e.g. `'product-${p.id}'`, not just `'image'` in a list). Use `flightShuttleBuilder` to customise the flying widget and `HeroMode` to disable heroes in a subtree.
@@AR
حط Hero بنفس الـ tag في الشاشتين. وقت التنقل الـ HeroController بيلاقي الـ tags المتطابقة ويقيس المكانين ويرفع الويدجت في الـ Overlay ويطيّرها من مكان للتاني وبعدين يحطها في الشاشة الجديدة. الـ tag لازم يبقى فريد في كل شاشة زي product-id مش image بس.
@@CODE
```dart
// list screen
Hero(tag: 'product-${p.id}', child: Image.network(p.imageUrl, width: 80));

// details screen
Hero(tag: 'product-${p.id}', child: Image.network(p.imageUrl, width: double.infinity));
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 6 | https://dev.to/anurag_dev/flutter-interview-questions-part-6-advanced-flutter-platform-channels-internals-keys--432l

@@@ fc-31 | mid | animations, tween, staggered
@@Q
What are Tweens and Curves? How do you build a staggered animation?
@@QAR
يعني ايه Tweens وCurves؟ وإزاي تعمل staggered animation؟
@@A
An `AnimationController` produces values from **0.0 to 1.0** over a duration. A **`Tween<T>`** maps that range to what you need (`Tween(begin: 0.0, end: 300.0)`, `ColorTween`, `AlignmentTween`). A **`Curve`** (via `CurvedAnimation` or `.chain(CurveTween(...))`) changes the speed over time (`easeOut`, `elasticIn`).

A **staggered animation** runs several tweens on **one controller**, each over a different **`Interval`** of the timeline — e.g. fade in during 0.0–0.4, slide during 0.2–0.7, scale during 0.6–1.0.
@@AR
الـ AnimationController بيطلع قيم من 0 لـ 1، والـ Tween بيحوّلها للمدى اللي عايزه زي من 0 لـ 300 أو من لون للون، والـ Curve بيغيّر السرعة زي easeOut. الـ staggered إنك تشغّل كذا tween على controller واحد كل واحد في جزء مختلف من الوقت بـ Interval.
@@CODE
```dart
late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 900));

late final _fade = CurvedAnimation(parent: _c, curve: const Interval(0.0, 0.4, curve: Curves.easeOut));
late final _slide = Tween(begin: const Offset(0, 0.3), end: Offset.zero).animate(
  CurvedAnimation(parent: _c, curve: const Interval(0.2, 0.7, curve: Curves.easeOutCubic)),
);
late final _scale = Tween(begin: 0.8, end: 1.0).animate(
  CurvedAnimation(parent: _c, curve: const Interval(0.6, 1.0, curve: Curves.elasticOut)),
);

@override
Widget build(BuildContext context) => FadeTransition(
      opacity: _fade,
      child: SlideTransition(
        position: _slide,
        child: ScaleTransition(scale: _scale, child: widget.child),
      ),
    );
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 6 | https://dev.to/anurag_dev/flutter-interview-questions-part-6-advanced-flutter-platform-channels-internals-keys--432l

@@@ fc-32 | senior | animations, physics
@@Q
What are physics-based animations in Flutter?
@@QAR
يعني ايه physics-based animations في Flutter؟
@@A
Instead of a fixed duration and curve, the motion is driven by a **physics simulation** — springs, friction, gravity — so it feels natural and can continue from the user's gesture velocity.

- `SpringSimulation(SpringDescription(mass, stiffness, damping), start, end, velocity)` run with `controller.animateWith(simulation)`.
- `controller.fling(velocity: ...)` for flick gestures.
- Scroll physics (`BouncingScrollPhysics`, `ClampingScrollPhysics`) are simulations too.

Typical use: a draggable card that springs back to the centre with the release velocity from `DragEndDetails.velocity`.
@@AR
بدل مدة ثابتة وcurve، الحركة بتمشي بمحاكاة فيزيا زي السوستة والاحتكاك، فبتبان طبيعية وبتكمل بسرعة إيد المستخدم. بتستخدم SpringSimulation مع animateWith أو fling، وكمان الـ scroll physics نفسها محاكاة. مثال: كارت بتسحبه ويرجع مكانه زي السوستة.
@@CODE
```dart
void _onPanEnd(DragEndDetails details) {
  final size = MediaQuery.sizeOf(context);
  final velocity = details.velocity.pixelsPerSecond;
  final unitVelocity = Offset(velocity.dx / size.width, velocity.dy / size.height).distance;

  _animation = _controller.drive(AlignmentTween(begin: _dragAlignment, end: Alignment.center));
  _controller.animateWith(
    SpringSimulation(const SpringDescription(mass: 1, stiffness: 300, damping: 15), 0, 1, -unitVelocity),
  );
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 6 | https://dev.to/anurag_dev/flutter-interview-questions-part-6-advanced-flutter-platform-channels-internals-keys--432l

@@@ fc-33 | mid | keys, globalkey
@@Q
What are Keys in Flutter and when do you need them? LocalKey vs GlobalKey: what happens if two widgets share a GlobalKey, when should you NOT use keys, and what is PageStorageKey?
@@QAR
يعني ايه Keys في Flutter وامتى تحتاجها؟ LocalKey ولا GlobalKey: ايه اللي يحصل لو اتنين widgets ليهم نفس الـ GlobalKey، وامتى ما تستخدمش keys، ويعني ايه PageStorageKey؟
@@A
Keys help Flutter match widgets to existing elements when the **order or number of same-type siblings changes**. Without keys, Flutter matches by position and type, so state (a checkbox's, a text field's) can stick to the wrong item after reordering or removing.

- **LocalKey** (`ValueKey`, `ObjectKey`, `UniqueKey`) must be unique **among siblings** only. Cheap; `ValueKey(item.id)` is the usual choice in lists. `UniqueKey()` gives a new identity every build and forces recreation.
- **GlobalKey** must be unique in the **whole app**. It lets you reach a widget's `State`/`BuildContext` (`formKey.currentState!.validate()`) and **move a widget to another parent while keeping its state** (reparenting). More expensive (global registry, reparenting cost).
- **Two widgets with the same GlobalKey** at the same time → framework error ("Multiple widgets used the same GlobalKey"). Typical cause: creating a GlobalKey inside a list item, or one key used by two screens both on the navigation stack.
- **When NOT to use keys**: static children that never reorder don't need them. And **never create keys in `build`**: a new key every rebuild destroys and recreates the subtree, losing state and hurting performance.
- **PageStorageKey** saves and restores state like **scroll position**, e.g. each tab's list keeps its offset when you switch tabs.
@@AR
الـ Keys بتساعد فلاتر يعرف أنهي ويدجت راحت فين لما ترتيب أو عدد الويدجتس اللي من نفس النوع يتغير، ومن غيرها الـ state ممكن تلزق في العنصر الغلط. الـ LocalKey زي ValueKey لازم يبقى فريد بين الإخوات بس وبنستخدمه في الليستات. الـ GlobalKey لازم يبقى فريد في التطبيق كله، بيوصلك للـ State زي FormState وبيخليك تنقل الويدجت لأب تاني من غير ما الـ state تضيع، بس أتقل. لو ويدجتين عليهم نفس الـ GlobalKey هيضرب error. متستخدمش keys للعناصر الثابتة، وأوعى تعمل key جديد جوه build. والـ PageStorageKey بيحفظ مكان الاسكرول لكل تاب.
@@CODE
```dart
class _HomeState extends State<Home> {
  final _formKey = GlobalKey<FormState>(); // ✅ created once, in State

  @override
  Widget build(BuildContext context) {
    // ❌ final key = GlobalKey();  — new key every build => subtree recreated
    return TabBarView(
      children: [
        ListView(
          key: const PageStorageKey('todos'), // keeps scroll offset per tab
          children: [
            for (final todo in todos)
              CheckboxListTile(
                key: ValueKey(todo.id), // state stays with the right item
                value: todo.done,
                onChanged: (v) => toggle(todo.id),
                title: Text(todo.title),
              ),
          ],
        ),
        Form(key: _formKey, child: const ProfileFields()),
      ],
    );
  }
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 6 | https://dev.to/anurag_dev/flutter-interview-questions-part-6-advanced-flutter-platform-channels-internals-keys--432l

@@@ fc-34 | mid | lifecycle, inheritedwidget
@@Q
`initState` vs `didChangeDependencies`: why does `Theme.of(context)` (or listening with `Provider.of`) inside `initState` cause an error?
@@QAR
`initState` ولا `didChangeDependencies`: ليه `Theme.of(context)` (أو إنك تسمع بـ `Provider.of`) جوه `initState` بيعمل error؟
@@A
`Theme.of`, `MediaQuery.of`, `Provider.of(context)` (with the default `listen: true`) all call `dependOnInheritedWidgetOfExactType`, which **registers a dependency** so the widget rebuilds when the inherited value changes. That registration isn't allowed while `initState` is still running, so in debug you get *"dependOnInheritedWidgetOfExactType ... was called before initState() completed"*.

Options:
- Move the code to **`didChangeDependencies`**. It's called right after `initState` and again every time a dependency changes, so guard one-time work with a flag.
- If you only need the value once without listening, use `context.read<T>()` / `Provider.of<T>(context, listen: false)`. These are fine in `initState`.
- Or defer with `WidgetsBinding.instance.addPostFrameCallback`.
@@AR
الـ Theme.of وMediaQuery.of وProvider.of العادي بيسجلوا dependency عشان الويدجت تعمل rebuild لما القيمة تتغير، وده ممنوع جوه initState. الحل تنقل الكود لـ didChangeDependencies اللي بتتنادى بعد initState وكل ما الـ dependency تتغير، فحط flag لو عايزه مرة واحدة. ولو محتاج القيمة مرة من غير listen استخدم context.read عادي في initState.
@@CODE
```dart
class _ProfileState extends State<Profile> {
  late double _width;
  bool _loaded = false;

  @override
  void initState() {
    super.initState();
    context.read<ProfileCubit>().load(); // OK: no dependency
    // MediaQuery.of(context) here would assert in debug
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _width = MediaQuery.sizeOf(context).width; // updates on rotation
    if (!_loaded) {
      _loaded = true;
      // one-time setup that needs inherited widgets
    }
  }
  // ...
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 10 | https://dev.to/anurag_dev/flutter-interview-questions-part-10-widget-tree-gotchas-state-lifecycle-traps-4b00

@@@ fc-35 | mid | lifecycle, scheduler
@@Q
What is `addPostFrameCallback`, and when do you need it?
@@QAR
يعني ايه `addPostFrameCallback`، وامتى تحتاجها؟
@@A
`WidgetsBinding.instance.addPostFrameCallback((_) {...})` runs a callback **once, after the current frame has been built, laid out and painted**.

Use it when you need something that only exists after the first layout, or when an action isn't allowed during `build`:
- Show a dialog, bottom sheet or SnackBar as soon as a screen opens.
- Measure a widget's size/position via a `GlobalKey` and `RenderBox`.
- Scroll a list to an item after it has been built.
- Navigate on startup based on a check.

Always check `mounted` inside the callback, because the widget may have been removed by then. Don't use it as a workaround for calling `setState` inside `build`; fix the data flow instead.
@@AR
الـ addPostFrameCallback بتشغل كود مرة واحدة بعد ما الفريم الحالي يتبني ويترسم. تستخدمها لما تحتاج حاجة مش موجودة غير بعد أول layout، زي إنك تقيس حجم ويدجت، أو تعرض dialog أول ما الشاشة تفتح، أو تعمل scroll لعنصر. واعمل check على mounted جواها.
@@CODE
```dart
final _key = GlobalKey();

@override
void initState() {
  super.initState();
  WidgetsBinding.instance.addPostFrameCallback((_) {
    if (!mounted) return;
    final box = _key.currentContext!.findRenderObject() as RenderBox;
    debugPrint('header height: ${box.size.height}');
    showDialog(context: context, builder: (_) => const WhatsNewDialog());
  });
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 10 | https://dev.to/anurag_dev/flutter-interview-questions-part-10-widget-tree-gotchas-state-lifecycle-traps-4b00

@@@ fc-36 | mid | tabs, keepalive
@@Q
How do you keep each tab's state in a `TabBarView` or `PageView`? (`AutomaticKeepAliveClientMixin`)
@@QAR
إزاي تحافظ على الـ state بتاع كل tab في `TabBarView` أو `PageView`؟ (`AutomaticKeepAliveClientMixin`)
@@A
`TabBarView`, `PageView` and `ListView` build children lazily and **dispose** the ones that go off-screen. So when you swipe back to a tab, its `State` is new: the scroll position is lost, the form is cleared and the data is fetched again.

Options:
- **`AutomaticKeepAliveClientMixin`** on the tab's `State`: override `wantKeepAlive => true` and call `super.build(context)` in `build`. The lazy parent keeps that child alive.
- **`IndexedStack`** for a bottom navigation bar: it builds all pages and just shows one, so all of them keep their state (they also all stay in memory and are all built at start).
- **`PageStorageKey`** if you only need to restore the scroll position.
- **Lift the state up** (Bloc/Riverpod above the tabs), so the data survives even if the widget is disposed. This is often the cleanest.

Keeping everything alive costs memory, so use it for tabs the user switches between often.
@@AR
الـ TabBarView والـ PageView بيعملوا dispose للتاب اللي مش ظاهرة، فلما ترجعلها الـ scroll بيضيع والداتا بتتحمل تاني. الحل AutomaticKeepAliveClientMixin مع wantKeepAlive = true ومتنساش super.build. أو IndexedStack للـ bottom nav. أو PageStorageKey لو عايز الـ scroll بس. أو ترفع الـ state لفوق في Bloc أو Riverpod.
@@CODE
```dart
class _FeedTabState extends State<FeedTab>
    with AutomaticKeepAliveClientMixin {
  @override
  bool get wantKeepAlive => true;

  @override
  Widget build(BuildContext context) {
    super.build(context); // required
    return ListView.builder(
      itemCount: 100,
      itemBuilder: (_, i) => ListTile(title: Text('Post $i')),
    );
  }
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 10 | https://dev.to/anurag_dev/flutter-interview-questions-part-10-widget-tree-gotchas-state-lifecycle-traps-4b00

@@@ fc-37 | senior | inheritedwidget, inheritedmodel
@@Q
What are `InheritedModel` and `updateShouldNotify`? What is the difference between `dependOnInheritedWidgetOfExactType` and `getInheritedWidgetOfExactType`?
@@QAR
يعني ايه `InheritedModel` و`updateShouldNotify`؟ وايه الفرق بين `dependOnInheritedWidgetOfExactType` و`getInheritedWidgetOfExactType`؟
@@A
- **`updateShouldNotify(old)`** — when an `InheritedWidget` is rebuilt with new data, Flutter calls this. Returning `true` rebuilds **all** dependents; returning `false` rebuilds none. Comparing only the fields that matter avoids useless rebuilds.
- **`InheritedModel<T>`** — an `InheritedWidget` with **aspects**. A dependent subscribes to one aspect (`InheritedModel.inheritFrom(context, aspect: 'size')`) and `updateShouldNotifyDependent` decides per dependent, so a widget that only cares about `size` isn't rebuilt when `padding` changes. `MediaQuery` is an `InheritedModel`; that's what `MediaQuery.sizeOf` uses.
- **`dependOnInheritedWidgetOfExactType<T>()`** — returns the widget **and registers** the element as a dependent → rebuild on change. This is what `X.of(context)` normally uses.
- **`getInheritedWidgetOfExactType<T>()`** — returns the widget **without** registering → no rebuild. Good for one-off reads, e.g. in callbacks. Provider's `context.read` works the same way.
@@AR
الـ updateShouldNotify بتقرر لما الداتا تتغير، هل كل الويدجتس اللي معتمدة عليها تعمل rebuild ولا لأ. الـ InheritedModel بتقسم الداتا لـ aspects، فاللي مهتم بالـ size بس مش هيعمل rebuild لما الـ padding يتغير، وده اللي ورا MediaQuery.sizeOf. الـ dependOn بتسجل dependency وبتعمل rebuild، والـ getInherited بتجيب القيمة من غير تسجيل.
@@CODE
```dart
class AppSettings extends InheritedModel<String> {
  const AppSettings({super.key, required this.locale, required this.theme,
      required super.child});
  final String locale;
  final ThemeMode theme;

  @override
  bool updateShouldNotify(AppSettings old) =>
      locale != old.locale || theme != old.theme;

  @override
  bool updateShouldNotifyDependent(AppSettings old, Set<String> aspects) =>
      (aspects.contains('locale') && locale != old.locale) ||
      (aspects.contains('theme') && theme != old.theme);

  static String localeOf(BuildContext context) =>
      InheritedModel.inheritFrom<AppSettings>(context, aspect: 'locale')!
          .locale;
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 3 | https://dev.to/anurag_dev/flutter-interview-questions-part-3-state-management-deep-dive-1d6i

@@@ fc-38 | mid | web, renderers, seo
@@Q
Flutter Web: what is the difference between the CanvasKit and skwasm (WebAssembly) renderers, and why is SEO weak?
@@QAR
في Flutter Web: ايه الفرق بين الـ CanvasKit renderer والـ skwasm (WebAssembly)، وليه الـ SEO ضعيف؟
@@A
Flutter web draws the UI itself, much like on mobile:
- **Default build** (`flutter build web`): Dart compiled to JavaScript, rendered with **CanvasKit** (Skia compiled to WebAssembly). Pixel-perfect and consistent with mobile, but downloads a few MB of extra code.
- **Wasm build** (`flutter build web --wasm`): Dart compiled to WebAssembly, rendered with **skwasm**, which is faster to start and can use multiple threads. It needs browsers with WasmGC support; otherwise it falls back to JS + CanvasKit automatically.
- The old **HTML renderer** has been deprecated and removed.

**SEO** is weak because the content is pixels on a canvas, not HTML text with headings and links that crawlers index well. A semantics tree exists for accessibility, but it's not a substitute for real HTML.

So Flutter web fits **web apps** (dashboards, admin panels, internal tools, PWAs). For content and marketing sites, use an HTML-first framework and link to the Flutter app. Also use `usePathUrlStrategy()` to remove the `#` from URLs.
@@AR
Flutter Web بيرسم الـ UI بنفسه على canvas. الـ build العادي بيستخدم CanvasKit ومتوافق مع الموبايل بس حجمه كبير، والـ build بـ --wasm بيستخدم skwasm وهو أسرع، ولو المتصفح مش بيدعمه بيرجع لـ CanvasKit. الـ SEO ضعيف لأن المحتوى رسمة مش HTML، فهو مناسب للـ dashboards والـ admin panels مش لمواقع المحتوى.
@@SOURCE
- Flutter docs — Web renderers | https://docs.flutter.dev/platform-integration/web/renderers

@@@ fc-39 | senior | add-to-app, native
@@Q
Add-to-app: how do you add a Flutter module to an existing Android or iOS app?
@@QAR
Add-to-app: إزاي تضيف Flutter module لتطبيق Android أو iOS موجود؟
@@A
"Add-to-app" lets a native app use Flutter for some screens, which is common when a company migrates gradually.

1. **Create a module**: `flutter create -t module my_flutter`. It's a Flutter project without its own native app shell.
2. **Android**: either include the module's source in the host's Gradle build (`settings.gradle` + the module's `include_flutter` script), or build it as AARs (`flutter build aar`) so native developers don't need the Flutter SDK. Show it with `FlutterActivity`, `FlutterFragment` or `FlutterView`.
3. **iOS**: use CocoaPods (`install_all_flutter_pods` in the Podfile) or embed prebuilt frameworks (`flutter build ios-framework`). Show it with `FlutterViewController`.
4. **Pre-warm the engine**: starting a `FlutterEngine` takes time and memory. Create it early (e.g. in `Application`/`AppDelegate`), run the Dart entrypoint, and cache it (`FlutterEngineCache` on Android), so the first Flutter screen opens instantly.
5. **Communication**: native ↔ Flutter via `MethodChannel` or, better, type-safe **Pigeon**. Pass the initial route or arguments when opening a screen.
6. **Several Flutter screens**: use `FlutterEngineGroup` so extra engines share resources.

Pitfalls: engine memory cost, two navigation stacks (native back stack vs Flutter `Navigator`), keeping the Flutter and native dependency versions compatible, and CI that must build both sides.
@@AR
الـ add-to-app معناه إنك تضيف شاشات Flutter لتطبيق native موجود، وده مفيد لو الشركة بتنقل تدريجياً. بتعمل module بـ flutter create -t module، وتضيفه لـ Android كـ source أو AAR ولـ iOS بـ CocoaPods أو frameworks. المهم تعمل pre-warm للـ FlutterEngine بدري عشان أول شاشة تفتح بسرعة، وتتكلم بين الناحيتين بـ MethodChannel أو Pigeon.
@@CODE
```kotlin
// Android: pre-warm and cache an engine in Application
class MyApp : Application() {
    override fun onCreate() {
        super.onCreate()
        val engine = FlutterEngine(this)
        engine.navigationChannel.setInitialRoute("/profile")
        engine.dartExecutor.executeDartEntrypoint(
            DartExecutor.DartEntrypoint.createDefault()
        )
        FlutterEngineCache.getInstance().put("main_engine", engine)
    }
}

// open the Flutter screen
startActivity(
    FlutterActivity.withCachedEngine("main_engine").build(this)
)
```
@@SOURCE
- Medium — Hardest Flutter Interview Questions (Asked in YC-Backed Startups) | https://medium.com/@flutter-interview/hardest-flutter-interview-questions-asked-in-yc-backed-startups-2ae5ccfa786c

@@@ fc-40 | mid | layout, intrinsic
@@Q
What are the intrinsic widgets (`IntrinsicHeight`, `IntrinsicWidth`), and why are they expensive?
@@QAR
يعني ايه الـ intrinsic widgets (`IntrinsicHeight` و`IntrinsicWidth`)، وليه تقيلة؟
@@A
Normally Flutter lays out in **one pass**: constraints go down, sizes come up, each render object is laid out once per frame, so layout is linear in the number of widgets.

`IntrinsicHeight` breaks that rule. Before laying out its child, it asks the subtree *"what height would you need for this width?"* (`getMaxIntrinsicHeight`). Answering means walking the whole subtree in a speculative layout pass, and then the real layout runs again. So the subtree is measured **twice**, and nested intrinsics multiply the cost, which can grow very quickly (worst case O(n²) or more).

Typical (valid) use: make all children of a `Row` as tall as the tallest one, e.g. so a `VerticalDivider` or a coloured side bar stretches to the card's height.

Guidelines:
- Fine for a small, fixed subtree (one card header).
- Avoid it inside list items, around large subtrees, or nested.
- Alternatives: a fixed/known height, `CrossAxisAlignment.stretch` inside a parent with bounded height, `Table`, or a custom layout (`CustomMultiChildLayout` / a `RenderBox`).
@@AR
الـ layout في Flutter بيحصل مرة واحدة عادةً. الـ IntrinsicHeight بيسأل الأولاد الأول "محتاجين ارتفاع قد إيه" وده بيلف على كل الـ subtree، وبعدين يعمل الـ layout الحقيقي، فالشغل بيتعمل مرتين، ولو متداخلين التكلفة بتتضاعف. استخدامه المعروف إن كل عناصر الـ Row تبقى بطول أطول واحد. تمام في جزء صغير، بس ابعد عنه جوه عناصر الـ list.
@@CODE
```dart
// every child gets the height of the tallest one
IntrinsicHeight(
  child: Row(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      Container(width: 4, color: Colors.green), // side bar
      const SizedBox(width: 12),
      const Expanded(child: Text('A long description that wraps...')),
      const VerticalDivider(),
      const Text('\$42'),
    ],
  ),
);
```
@@SOURCE
- Medium — Hardest Flutter Interview Questions (Asked in YC-Backed Startups) | https://medium.com/@flutter-interview/hardest-flutter-interview-questions-asked-in-yc-backed-startups-2ae5ccfa786c

@@@ fc-42 | mid | stateful, state
@@Q
Why is `build()` on the `State` and not on the `StatefulWidget`? How does the `State` read the widget's properties?
@@QAR
ليه `build()` موجودة في الـ `State` مش في الـ `StatefulWidget`؟ وإزاي الـ `State` بتقرا الـ properties بتاعة الـ widget؟
@@A
A `StatefulWidget` is **immutable and short-lived**: every time the parent rebuilds, a **new** widget instance is created with the new configuration. The `State` object is **long-lived**: it stays attached to the same element and survives those rebuilds.

Reasons `build` lives on `State`:
- **Closures capture the right object.** Callbacks created in `build` (e.g. `onPressed: () => ...`) capture `this`. If `build` were on the widget, they would capture an old widget instance with stale configuration. On `State`, they capture the long-lived object, which always reads the *current* values.
- **State and UI stay together**, and subclassing a `StatefulWidget` doesn't force a particular `build` signature (the Flutter docs mention this flexibility).

**Reading the widget's properties:** use the **`widget`** getter (`widget.title`). Flutter updates it to point at the newest widget instance on every rebuild, then calls **`didUpdateWidget(oldWidget)`**, where you can react to changed properties (e.g. restart an animation or reload data when an `id` changes).
@@AR
الـ StatefulWidget نفسها immutable وبتتعمل من جديد كل ما الأب يعمل rebuild، لكن الـ State عايشة طول الوقت. عشان كده الـ build في الـ State: الـ closures اللي جوه build بتمسك الـ State اللي عايشة، فبتقرا دايماً القيم الحالية. وعشان توصل لخصائص الويدجت بتستخدم widget.title، ولما تتغير بتتنادى didUpdateWidget.
@@CODE
```dart
class UserCard extends StatefulWidget {
  const UserCard({super.key, required this.userId});
  final String userId;

  @override
  State<UserCard> createState() => _UserCardState();
}

class _UserCardState extends State<UserCard> {
  @override
  void initState() {
    super.initState();
    _load(widget.userId); // read the widget's field
  }

  @override
  void didUpdateWidget(UserCard oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.userId != widget.userId) _load(widget.userId);
  }

  void _load(String id) {/* fetch */}

  @override
  Widget build(BuildContext context) => Text('User ${widget.userId}');
}
```
@@SOURCE
- Medium — Flutter interview questions and answers (KharagEdition) | https://codingwithtashi.medium.com/flutter-interview-question-and-answer-8cb71438eb61

@@@ fc-43 | junior | container, decoration
@@Q
Can you use `color` and `decoration` together in a `Container`?
@@QAR
ينفع تستخدم `color` و`decoration` مع بعض في `Container`؟
@@A
No. It throws an assertion error: *"Cannot provide both a color and a decoration"*. `color` is just a **shortcut** for `decoration: BoxDecoration(color: ...)`, so giving both is ambiguous.

Put the colour **inside** the decoration instead. Related: `foregroundDecoration` paints *on top of* the child (e.g. a tint or a border over an image), while `decoration` paints behind it.
@@AR
لأ، هيطلع assertion error. الـ color مجرد اختصار لـ BoxDecoration(color)، فلو حطيت الاتنين يبقى فيه تعارض. حط اللون جوه الـ BoxDecoration. وفيه foregroundDecoration لو عايز ترسم فوق الـ child.
@@CODE
```dart
// ❌ assertion error
Container(color: Colors.blue, decoration: BoxDecoration(borderRadius: BorderRadius.circular(12)));

// ✅
Container(
  decoration: BoxDecoration(
    color: Colors.blue,
    borderRadius: BorderRadius.circular(12),
  ),
);
```
@@SOURCE
- Medium — Flutter interview questions and answers (KharagEdition) | https://codingwithtashi.medium.com/flutter-interview-question-and-answer-8cb71438eb61

@@@ fc-44 | senior | platform-views, native
@@Q
What are platform views (`AndroidView`/`UiKitView`, hybrid composition), and what do they cost?
@@QAR
يعني ايه platform views (`AndroidView` و`UiKitView` والـ hybrid composition)، وتكلفتها ايه؟
@@A
Platform views let you **embed a native view inside the Flutter widget tree** when there is no good Flutter equivalent: Google Maps, WebView, native ad views, a vendor's camera or payment SDK view.

How they're composed:
- **Android**: *Hybrid Composition* adds the real native view to the Android view hierarchy and composites Flutter content around it. Very accurate (accessibility, text input), but it can slow down Flutter rendering because it synchronises Flutter's raster work with the platform thread. *Texture Layer Hybrid Composition* draws the native view into a texture, which is faster but some view types (e.g. `SurfaceView`-based ones) don't work well with it. Plugins usually choose the mode for you.
- **iOS** (`UiKitView`): the native `UIView` is composited with Flutter's layers, which adds extra composition work.

Costs and tips:
- Extra memory and composition work, lower frame rates on low-end devices, and more complicated gestures/keyboard handling.
- Keep the number of platform views small; avoid putting many of them in a scrolling list (e.g. a map in every list item → use a static map image instead).
- Prefer a pure-Flutter alternative when one exists.
@@AR
الـ platform views بتخليك تحط view نيتف جوه شجرة Flutter، زي Google Maps أو WebView أو إعلانات، لما مفيش بديل بـ Flutter. على Android فيه Hybrid Composition (دقيقة بس ممكن تبطّأ الرسم) وTexture Layer (أسرع بس مش كل الـ views بتشتغل معاها). على iOS بيتعمل composition للـ UIView مع طبقات Flutter. تكلفتها memory وأداء أقل، فقلّل عددها ومتحطهاش في كل عنصر في list.
@@CODE
```dart
Widget build(BuildContext context) {
  const viewType = 'com.example/native-chart';
  final params = {'symbol': 'AAPL'};

  return switch (defaultTargetPlatform) {
    TargetPlatform.android => AndroidView(
        viewType: viewType,
        creationParams: params,
        creationParamsCodec: const StandardMessageCodec(),
      ),
    TargetPlatform.iOS => UiKitView(
        viewType: viewType,
        creationParams: params,
        creationParamsCodec: const StandardMessageCodec(),
      ),
    _ => const Text('Not supported'),
  };
}
```
@@SOURCE
- Medium — Flutter interview questions and answers (KharagEdition) | https://codingwithtashi.medium.com/flutter-interview-question-and-answer-8cb71438eb61

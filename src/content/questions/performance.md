@@@ perf-01 | junior | jank, fps
@@Q
What is jank, and what is the frame budget?
@@QAR
يعني ايه jank، وايه هو الـ frame budget؟
@@A
Jank is visible stutter caused by **dropped frames**. At 60 Hz each frame has ~**16 ms**; at 120 Hz only ~8 ms. Each frame needs work on the **UI thread** (build, layout, paint → layer tree) and the **raster thread** (turning layers into GPU commands). If either exceeds the budget, a frame is dropped.
@@AR
الـ jank هو التقطيع اللي بتشوفه لما فريمات تقع. على 60 هرتز عندك حوالي 16 مللي ثانية لكل فريم، وعلى 120 هرتز 8 بس. الفريم محتاج شغل على الـ UI thread والـ raster thread، ولو أي واحد فيهم عدى الوقت الفريم بيقع.

@@@ perf-02 | mid | profiling, devtools
@@Q
How do you find and diagnose performance problems in Flutter? Which DevTools features do you use most, and for what?
@@QAR
إزاي تلاقي مشاكل الأداء في Flutter وتعرف سببها؟ وايه أكتر features في DevTools بتستخدمها وفي ايه؟
@@A
1. Run in **profile mode** (`flutter run --profile`) on a **real device** — debug mode is much slower and misleading.
2. Measure before and after each fix.

**DevTools**
- **Performance** — frame chart for red (slow) frames, UI vs raster thread time, **Track widget rebuilds**, shader jank.
- **CPU Profiler** — find expensive Dart functions.
- **Memory** — heap snapshots, allocation tracking, leaks, GC churn.
- **Flutter Inspector** — widget tree, layout explorer (overflow/constraints), "highlight repaints", "slow animations".
- **Network** — inspect HTTP requests/responses and slow calls.
- **Logging** — `dart:developer` `log()` and custom `Timeline` events.
- **App Size** — analyse `--analyze-size` output.
@@AR
شغّل في profile mode على جهاز حقيقي لأن الـ debug بطيء ومضلل، وقيس قبل وبعد كل تعديل. في DevTools: الـ Performance للفريمات الحمرا وهل المشكلة في UI ولا raster والـ rebuilds، والـ CPU Profiler للدوال التقيلة، والـ Memory للـ leaks، والـ Inspector لشجرة الويدجتس ومشاكل الـ layout، والـ Network للريكوستات، والـ Logging، والـ App Size لحجم التطبيق.
@@CODE
```dart
import 'dart:developer' as dev;

void loadFeed() {
  dev.Timeline.startSync('loadFeed'); // shows up in the Performance timeline
  try {
    // ...
    dev.log('feed loaded', name: 'feed');
  } finally {
    dev.Timeline.finishSync();
  }
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 9 | https://dev.to/anurag_dev/flutter-interview-questions-part-9-plugins-cicd-deployment-miscellaneous-advanced-4481

@@@ perf-03 | mid | rebuilds, state-management
@@Q
How do you reduce unnecessary widget rebuilds (including with state management)? And why might a screen rebuild twice for one tap?
@@QAR
إزاي تقلل الـ widget rebuilds اللي ملهاش لازمة (ومع الـ state management كمان)؟ وليه شاشة ممكن تعمل rebuild مرتين في ضغطة واحدة؟
@@A
**Best practices**
- Use `const` constructors.
- Split large widgets into **small widget classes** (not helper methods — a method rebuilds with its parent and can't be `const`).
- Call `setState` in the smallest widget possible; listen to state as **low** in the tree as possible.
- Use selectors: `context.select`, `BlocSelector`, `buildWhen`, Riverpod `select`.
- Make states immutable with proper `==` so identical states don't notify; split big states when unrelated parts change independently.
- Pass static subtrees through the `child` parameter of `AnimatedBuilder`, `ValueListenableBuilder`, `Consumer`.
- Avoid heavy work in `build` (sorting, parsing, creating controllers).

**"Why does it rebuild twice per tap?"** `build` running more than once isn't a bug by itself (it must be cheap and side-effect free), but two rebuilds per tap usually have a cause:
1. The state really changes twice (`emit(Loading())` then `emit(Loaded())`, `notifyListeners()` in two places).
2. Two listeners on the same state: a parent `BlocBuilder`/`watch` rebuilds everything, then the child rebuilds again.
3. An inherited dependency changed: focusing a `TextField` opens the keyboard → `MediaQuery` changes → widgets using `MediaQuery.of` rebuild (use `MediaQuery.sizeOf`).
4. New objects each time: states without value equality, or a `Future`/`Stream` created in `build`.
5. A route animation rebuilding the previous page that depends on `ModalRoute.of(context)`.

Find it with DevTools → **Track widget rebuilds**, a `debugPrint` in `build`, or a `BlocObserver` log.
@@AR
استخدم const، وقسّم الويدجتس الكبيرة لكلاسات صغيرة مش helper methods، واسمع للـ state في أوطى مكان في الشجرة، واستخدم selectors زي select وbuildWhen، وخلي الـ states immutable وفيها == صح، ومرر الأجزاء الثابتة في child، ومتعملش شغل تقيل في build. ولو الشاشة بتعمل rebuild مرتين في كل ضغطة فغالباً الـ state بتتغير مرتين فعلاً، أو فيه اتنين بيسمعوا لنفس الـ state، أو الكيبورد فتح فالـ MediaQuery اتغير، أو الـ state ملهاش ==. استخدم Track widget rebuilds في DevTools عشان تعرف السبب.
@@CODE
```dart
AnimatedBuilder(
  animation: controller,
  child: const ExpensiveLogo(), // built once, reused every frame
  builder: (context, child) => Transform.rotate(
    angle: controller.value * 6.28,
    child: child,
  ),
);

BlocBuilder<CartCubit, CartState>(
  buildWhen: (prev, curr) => prev.total != curr.total,
  builder: (context, state) => Text('Total: ${state.total}'),
);
```
@@SOURCE
- Medium — Flutter Interview Questions Nobody Told Me (After 4+ Years) | https://medium.com/codetodeploy/flutter-interview-questions-nobody-told-me-after-4-years-of-experience-d5a0eae96b78

@@@ perf-04 | junior | lists
@@Q
Why use ListView.builder instead of ListView with children?
@@QAR
ليه تستخدم ListView.builder بدل ListView بالـ children؟
@@A
`ListView(children: [...])` builds **all** children up front — fine for a few items, terrible for hundreds. `ListView.builder` (and `GridView.builder`, `SliverList`) builds items **lazily** as they scroll into view and recycles them, keeping memory and build time constant.

Extras: set `itemExtent` or `prototypeItem` when items have a fixed height (faster layout), and avoid `shrinkWrap: true` inside scroll views for long lists — it forces all items to lay out.
@@AR
الـ ListView العادي بيبني كل العناصر مرة واحدة، والـ builder بيبني اللي ظاهر بس وهو بيسكرول. لو العناصر طولها ثابت حط itemExtent، وابعد عن shrinkWrap مع الليستات الطويلة لأنه بيعمل layout لكل العناصر.
@@CODE
```dart
ListView.builder(
  itemCount: products.length,
  itemExtent: 72,                         // fixed height => cheaper layout
  itemBuilder: (context, i) => ProductTile(product: products[i]),
);
```

@@@ perf-05 | mid | repaint, opacity
@@Q
What are RepaintBoundary and saveLayer, and why are Opacity and clipping expensive?
@@QAR
يعني ايه RepaintBoundary وsaveLayer، وليه الـ Opacity والـ clipping تقال؟
@@A
- **RepaintBoundary** gives a subtree its own layer, so it repaints independently. Useful around frequently-animating widgets (a spinner, a video) so the rest doesn't repaint — but each layer costs memory, so don't add them everywhere.
- **saveLayer** allocates an offscreen buffer; `Opacity` (on non-trivial children), `ShaderMask`, `ColorFilter` and some clips can trigger it — expensive on the raster thread.

Tips: use `AnimatedOpacity`/`FadeTransition` for animations, give colours an alpha instead of wrapping in `Opacity`, avoid `Clip.antiAliasWithSaveLayer`.
@@AR
الـ RepaintBoundary بيدي جزء من الشجرة layer لوحده فيترسم لوحده، مفيد حوالين حاجة بتتحرك كتير بس متحطوش في كل حتة. الـ saveLayer بيعمل buffer خارجي وتقيل، وبيحصل مع Opacity والـ ShaderMask وبعض الـ clips. استخدم FadeTransition أو لون فيه alpha بدل Opacity.
@@CODE
```dart
// ❌ forces saveLayer for the whole subtree
Opacity(opacity: 0.5, child: Container(color: Colors.red));

// ✅ just paint with a transparent colour
Container(color: Colors.red.withValues(alpha: 0.5));

// ✅ for animated fades
FadeTransition(opacity: animation, child: const Card());
```

@@@ perf-06 | mid | images
@@Q
How do you optimise images in a Flutter app?
@@QAR
إزاي تحسّن الصور في تطبيق Flutter؟
@@A
- Decode at display size: `cacheWidth`/`cacheHeight` (or `ResizeImage`) — a 4000px photo in a 100px avatar wastes memory.
- Cache network images (`cached_network_image`).
- Use the right format (WebP), compress assets, provide 2x/3x variants.
- `precacheImage` for images needed immediately on the next screen.
- Use placeholders and fade-in; avoid rebuilding `Image` widgets with new providers each build.
@@AR
اعمل decode للصورة على قد مقاس العرض بـ cacheWidth، واعمل كاش لصور النت، واستخدم WebP وصور مضغوطة، وprecacheImage للصور اللي محتاجها على طول. صورة 4000 بكسل في avatar صغير بتاكل رام على الفاضي.
@@CODE
```dart
Image.network(
  user.avatarUrl,
  width: 48,
  height: 48,
  cacheWidth: 144, // 48 * devicePixelRatio(3)
  fit: BoxFit.cover,
);
```

@@@ perf-07 | mid | memory-leaks
@@Q
What causes memory leaks in Flutter, and how do you find them?
@@QAR
ايه اللي بيعمل memory leaks في Flutter، وإزاي تلاقيها؟
@@A
Common causes:
- Not disposing `AnimationController`, `TextEditingController`, `ScrollController`, `FocusNode`.
- Not cancelling `StreamSubscription`s and `Timer`s.
- Listeners added to long-lived objects (`addListener` on a global notifier) and never removed.
- Closures capturing `BuildContext`/`State` stored in singletons.
- Caches that grow forever.

Find them with DevTools **Memory** (heap snapshots, diff, "retaining path") and the `leak_tracker` package in tests.
@@AR
أشهر الأسباب: ناسي تعمل dispose للـ controllers أو cancel للـ subscriptions والتايمرز، أو listener على object عايش طول التطبيق ومتشالش، أو كاش بيكبر على طول. تلاقيهم من DevTools Memory بالـ heap snapshots والـ retaining path، وباكدج leak_tracker.

@@@ perf-08 | senior | startup
@@Q
How do you improve app startup time?
@@QAR
إزاي تحسّن وقت فتح التطبيق (startup time)؟
@@A
- Measure first: `flutter run --trace-startup --profile`.
- Do minimal work before `runApp`; defer non-critical init (analytics, remote config) until after the first frame.
- Initialise independent services **in parallel** with `Future.wait`.
- Lazy-load features (`deferred as` imports on web/Android, lazy singletons).
- Keep the native splash screen lightweight; avoid heavy synchronous I/O on start.
- Reduce shader jank on first animations (Impeller removes most shader compilation jank).
@@AR
قيس الأول بـ trace-startup. اعمل أقل شغل ممكن قبل runApp وأجّل الحاجات المش ضرورية لبعد أول فريم، وشغّل الـ init المستقل بالتوازي بـ Future.wait، واستخدم lazy loading، وخلي الـ splash خفيفة.
@@CODE
```dart
Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Future.wait([
    Firebase.initializeApp(),
    initDi(),
  ]);
  runApp(const App());
  // non-critical work after first frame
  WidgetsBinding.instance.addPostFrameCallback((_) => initAnalytics());
}
```

@@@ perf-09 | senior | rendering-pipeline
@@Q
Describe Flutter's rendering pipeline for one frame.
@@QAR
اشرح الـ rendering pipeline بتاع Flutter في frame واحد.
@@A
On each vsync signal:
1. **Animate** — tickers advance animations.
2. **Build** — dirty elements rebuild their widgets.
3. **Layout** — render objects compute sizes (constraints down, sizes up). `relayoutBoundary` limits how far changes propagate.
4. **Compositing bits** update.
5. **Paint** — render objects record drawing commands into layers.
6. **Composite** — the layer tree is sent to the engine.
7. **Rasterize** — on the raster thread, Impeller/Skia turns layers into GPU commands.

Steps 1–6 run on the UI thread; step 7 on the raster thread.
@@AR
مع كل vsync: الأنيميشن بيتقدم، بعدين build للعناصر الـ dirty، بعدين layout، بعدين paint بيسجل أوامر الرسم في layers، والـ layer tree بتروح للـ engine، وفي الآخر الـ raster thread بيحولها لأوامر GPU. كله على الـ UI thread ما عدا الخطوة الأخيرة.

@@@ perf-11 | mid | helper-methods
@@Q
Why does the Flutter team recommend widget classes over helper methods that return widgets?
@@QAR
ليه فريق Flutter بينصح بـ widget classes بدل helper methods بترجّع widgets؟
@@A
A method like `Widget _buildHeader()` is just inlined into its parent's `build`: it **always rebuilds** when the parent rebuilds, can't be `const`, has no own `BuildContext` (so `Theme.of`/`InheritedWidget` lookups use the parent's context and rebuild the parent), and doesn't show up as a separate node in DevTools.

A separate `StatelessWidget` gets its own element, can be `const`, rebuilds independently and is easier to test and reuse.
@@AR
الميثود اللي بترجع ويدجت بتبقى جزء من build الأب، فبتتعاد كل مرة الأب يتعاد، ومينفعش تبقى const، وملهاش context خاص بيها. الكلاس المنفصل ليه element وcontext خاصين بيه، وينفع const، وبيعمل rebuild لوحده، وأسهل في التست.

@@@ perf-12 | mid | mediaquery, rebuilds
@@Q
What is the difference between `MediaQuery.of(context)` and `MediaQuery.sizeOf(context)`, and how does each affect rebuilds?
@@QAR
ايه الفرق بين `MediaQuery.of(context)` و`MediaQuery.sizeOf(context)`، وكل واحد بيأثر على الـ rebuilds إزاي؟
@@A
`MediaQuery.of(context)` makes the widget depend on the **whole** `MediaQueryData`: size, padding, view insets (keyboard), text scale, brightness and more. Any change to any field rebuilds it. When the keyboard opens, `viewInsets` changes on every animation frame, so every widget that called `MediaQuery.of` rebuilds about 15–20 times, even if it only needed the screen width.

Since Flutter 3.10, `MediaQuery` is an `InheritedModel` with aspect-specific getters: `MediaQuery.sizeOf`, `paddingOf`, `viewInsetsOf`, `textScalerOf`, `platformBrightnessOf`... Each subscribes **only** to that field, so a widget that uses `sizeOf` doesn't rebuild when the keyboard opens.

Rule: always use the specific `xxxOf` getter. Use `of` only if you really need several fields.
@@AR
الـ MediaQuery.of بتخلي الويدجت معتمدة على كل الداتا: الحجم والـ padding والكيبورد وحجم الخط. فلما الكيبورد يفتح، كل ويدجت نادت of بتعمل rebuild في كل فريم من الأنيميشن. الـ sizeOf بتشترك في الحجم بس، فمش بتتأثر بالكيبورد. فاستخدم دايماً الـ getter المحدد زي sizeOf أو paddingOf.
@@CODE
```dart
// rebuilds on keyboard, padding, text scale... changes
final width = MediaQuery.of(context).size.width;

// rebuilds only when the size changes
final width2 = MediaQuery.sizeOf(context).width;
final bottomInset = MediaQuery.viewInsetsOf(context).bottom;
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 10 | https://dev.to/anurag_dev/flutter-interview-questions-part-10-widget-tree-gotchas-state-lifecycle-traps-4b00


@@@ dart-01 | junior | final, const
@@Q
What is the difference between `final` and `const`?
@@QAR
ايه الفرق بين `final` و`const`؟
@@A
- **`final`** — assigned once, value determined at **runtime**. The object itself can still be mutable (`final list = []; list.add(1);` is fine).
- **`const`** — a **compile-time constant**, deeply immutable and canonicalised (identical `const` expressions share one instance). Everything inside must also be constant.

Use `final` by default for variables that don't get reassigned; use `const` for values known at compile time and for widget instances.
@@AR
الـ final بتتحدد مرة واحدة وقت التشغيل، والـ object نفسه ممكن يتغير جواه. الـ const ثابتة وقت الكومبايل وimmutable بالكامل وأي const متطابقين بيبقوا نفس الـ object. استخدم final كافتراضي وconst للحاجات المعروفة وقت الكومبايل والويدجتس.
@@CODE
```dart
final now = DateTime.now();        // runtime value — OK for final
// const now = DateTime.now();     // ❌ not a compile-time constant

final list = [1, 2];
list.add(3);                       // OK: reference is final, list is mutable

const fixed = [1, 2];
// fixed.add(3);                   // ❌ throws: const list is unmodifiable

print(identical(const [1], const [1])); // true (canonicalised)
```

@@@ dart-02 | junior | null-safety, late
@@Q
Explain sound null safety in Dart and the operators `?`, `!`, `??`, `?.` and `late`. Why can a `late final` field compile but crash at runtime?
@@QAR
اشرح الـ sound null safety في Dart والـ operators `?` و`!` و`??` و`?.` و`late`. وليه field نوعه `late final` ممكن يعدّي في الـ compile ويضرب وقت التشغيل؟
@@A
With sound null safety, types are non-nullable by default: a `String` can never be `null`; only `String?` can. The compiler enforces it, and because it's **sound** the runtime can rely on it too.

- `T?` — nullable type.
- `x!` — null assertion: "I'm sure it's not null" (throws if it is). Avoid where possible.
- `a ?? b` — use `b` if `a` is null. `a ??= b` assigns only if null.
- `x?.foo` — null-aware access; result is null if `x` is null.
- `late` — non-nullable variable initialised later (or lazily).
- `required` — named parameter that must be passed.

**The `late` trap:** `late` moves the "is it initialised?" check from compile time to **runtime**. If code reads the field before it's set (wrong call order, a listener firing before `init()`, `build` running before async setup finishes), Dart throws **`LateInitializationError`**. Assigning a `late final` twice throws too. Safer: initialise in the constructor, use a lazy initialiser (`late final x = compute();`), or make it nullable and handle `null`.
@@AR
مع الـ null safety أي نوع مش بيقبل null إلا لو حطيت علامة ?. الـ ! معناها أنا متأكد إنه مش null وبترمي error لو طلع null، فقللها. الـ ?? قيمة بديلة، والـ ?. وصول آمن، والـ late متغير هتديله قيمة بعدين. الـ late بتأجل التشيك لوقت التشغيل، فلو قريته قبل ما تديله قيمة هيرمي LateInitializationError، ولو ديت late final قيمة مرتين برضه هيضرب. الأأمن تديله قيمة في الـ constructor أو تخليه lazy أو nullable.
@@CODE
```dart
String? nickname;
String display = nickname ?? 'Guest';
int? len = nickname?.length;

late final config = loadConfig(); // lazy: computed on first access
void greet({required String name, int? age}) {}
String loadConfig() => 'cfg';

class Session {
  late final String token;
  void init(String t) => token = t;
}

void main() {
  print(Session().token); // ❌ LateInitializationError
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ dart-03 | junior | future, stream
@@Q
What is the difference between a Future and a Stream? And between single-subscription and broadcast streams?
@@QAR
ايه الفرق بين Future وStream؟ وبين الـ single-subscription والـ broadcast streams؟
@@A
- A **Future<T>** represents a **single** value (or error) that will be available later — an HTTP request, reading a file.
- A **Stream<T>** is a **sequence** of async values over time — WebSocket messages, location updates, Firestore snapshots, BLoC states.

You `await` a future; you `listen` to a stream or iterate it with `await for`.

**Stream types**
- **Single-subscription** (default) — one listener only; events are buffered until someone listens. Used for things that must not be missed, like a file or an HTTP response body. A second `listen` throws.
- **Broadcast** — any number of listeners; events go to current listeners only and are **not buffered** (a late listener misses earlier events).

Create with `StreamController()` vs `StreamController.broadcast()`, or convert with `asBroadcastStream()`. Always `close()` controllers you own.
@@AR
الـ Future قيمة واحدة هتيجي بعدين زي ريكوست HTTP. الـ Stream سلسلة قيم بتيجي على مدار الوقت زي رسايل WebSocket أو حالات BLoC. الـ Future بتعملها await، والـ Stream بتعمل listen أو await for. الـ stream العادي single-subscription: listener واحد بس وبيخزن الأحداث لحد ما حد يسمع، ولو عملت listen تاني هيضرب. الـ broadcast يقبل أي عدد بس مش بيخزن، فاللي يجي متأخر يفوته اللي فات. ولازم تقفل الـ controller.
@@CODE
```dart
Future<int> fetchCount() async => 42;

Stream<int> ticker() async* {
  for (var i = 0; i < 3; i++) {
    await Future.delayed(const Duration(seconds: 1));
    yield i;
  }
}

Future<void> main() async {
  print(await fetchCount());
  await for (final t in ticker()) print(t);

  final controller = StreamController<int>.broadcast();
  controller.stream.listen((v) => print('A $v'));
  controller.stream.listen((v) => print('B $v'));
  controller.add(1); // both receive
  await controller.close();
}
```

@@@ dart-04 | mid | event-loop
@@Q
Explain the Dart event loop: microtask queue vs event queue.
@@QAR
اشرح الـ event loop في Dart: الـ microtask queue والـ event queue.
@@A
Dart runs each isolate on a **single thread** with an event loop and two queues:
- **Microtask queue** — high-priority, short tasks: `scheduleMicrotask`, completions of already-completed futures, `then` callbacks of `Future.value`.
- **Event queue** — I/O, timers (`Future.delayed`, `Timer`), gestures, `Future(() {...})`.

After the synchronous code finishes, the loop **drains all microtasks first**, then takes one event, then drains microtasks again, and so on. A flood of microtasks therefore starves events (including frame rendering).
@@AR
كل isolate بيشتغل على thread واحد وفيه event loop بطابورين: microtask queue للحاجات السريعة المهمة، وevent queue للـ I/O والتايمرز. بعد الكود العادي ما يخلص، الـ loop بيفضي كل الـ microtasks الأول وبعدين ياخد event واحد وهكذا. لو حطيت microtasks كتير هتعطل الرسم.
@@CODE
```dart
void main() {
  print('1');
  Future(() => print('2'));              // event queue
  scheduleMicrotask(() => print('3'));   // microtask
  Future.value().then((_) => print('4'));// microtask
  Future.delayed(Duration.zero, () => print('5')); // event (timer)
  print('6');
}
// Output: 1 6 3 4 2 5
```
@@FOLLOW
- Why does `Future.delayed(Duration.zero)` still run after microtasks?

@@@ dart-05 | mid | isolates, concurrency
@@Q
What are isolates? When do you need one instead of async/await, and when do you use `Isolate.run`, `Isolate.spawn` or `compute`?
@@QAR
يعني ايه isolates؟ امتى تحتاج واحد بدل async/await، وامتى تستخدم `Isolate.run` أو `Isolate.spawn` أو `compute`؟
@@A
An isolate is an independent Dart worker with its **own memory and event loop**; isolates don't share mutable memory and communicate by **message passing** (`SendPort`/`ReceivePort`).

`async/await` doesn't create threads — it only lets the single thread wait for I/O without blocking. **CPU-heavy work** (parsing a 10 MB JSON, image processing, encryption) still blocks the UI isolate and causes jank. Move it to another isolate.

- **`Isolate.run(fn)`** (Dart 2.19+) — one-off work: spawns, runs `fn`, returns the result, shuts down. Best default.
- **`compute(fn, arg)`** — Flutter's wrapper. Uses `Isolate.run` on mobile/desktop; on the web (no isolates) it runs on the main thread.
- **`Isolate.spawn(entry, msg)`** — a long-lived worker with `ReceivePort`/`SendPort` for two-way messages (background download, DB worker). More code, no spawn cost per task.

**What can be sent:** the closure and **everything it captures** are copied. If it captures something unsendable — a `ReceivePort`, `Socket`, native resource, or an object holding one (often via an implicit `this`) — you get `object is unsendable`. Fix: copy just the data you need into a local variable first.

A plain isolate can't call plugins unless you pass a `RootIsolateToken` and call `BackgroundIsolateBinaryMessenger.ensureInitialized`.
@@AR
الـ isolate عامل Dart مستقل ليه ذاكرة وevent loop خاصين بيه، والتواصل بالرسايل. الـ async/await مش بيعمل threads، هو بس بيستنى الـ I/O، فلو عندك شغل CPU تقيل زي parse لـ JSON كبير هيعمل jank. الـ Isolate.run لشغلانة واحدة تخلص وترجع النتيجة، والـ compute زيها بس على الويب بتشتغل على نفس الـ thread، والـ Isolate.spawn لـ worker عايش فترة طويلة. الـ closure بيتنسخ هو وكل اللي جواه، فلو مسك this وفيه حاجة زي ReceivePort هيضرب، والحل تاخد الداتا في متغير local الأول.
@@CODE
```dart
import 'dart:convert';
import 'dart:isolate';

class Repo {
  final port = ReceivePort(); // not sendable
  String raw = '[1,2,3]';

  // BAD: `raw` captures `this` (and `port`)
  Future<List> parseBad() => Isolate.run(() => jsonDecode(raw) as List);

  // GOOD: capture only the String
  Future<List> parseGood() {
    final data = raw;
    return Isolate.run(() => jsonDecode(data) as List);
  }
}
```
@@FOLLOW
- How do you call a plugin (e.g. shared_preferences) from a background isolate?
- What does `compute` do on Flutter web?
@@SOURCE
- dev.to — Flutter Interview Questions Part 11 | https://dev.to/anurag_dev/flutter-interview-questions-part-11-async-brain-teasers-performance-puzzles-navigation-gotchas-pan

@@@ dart-06 | mid | async, errors
@@Q
How do you handle errors in async Dart code?
@@QAR
إزاي تتعامل مع الأخطاء في كود Dart الـ async؟
@@A
- With `async/await`, use `try/catch/finally` — exceptions from awaited futures are rethrown at the `await`.
- With `then`, use `.catchError` / `onError`.
- For streams, pass `onError` to `listen` or use `handleError`.
- Catch specific types (`on SocketException`, `on FormatException`) before a generic `catch (e, st)`.
- **Unawaited futures** that fail become uncaught errors; catch globally with `PlatformDispatcher.instance.onError` and `FlutterError.onError` (e.g. to send to Crashlytics).
@@AR
مع async/await استخدم try/catch/finally. مع الـ streams حط onError. امسك الأنواع المحددة الأول زي SocketException وبعدين العام. والـ futures اللي مش متعملها await لو فشلت بتبقى uncaught، امسكها globally بـ PlatformDispatcher.onError وFlutterError.onError.
@@CODE
```dart
Future<User?> loadUser() async {
  try {
    final res = await api.getUser();
    return User.fromJson(res);
  } on SocketException {
    showOffline();
    return null;
  } on FormatException catch (e) {
    log('bad json: $e');
    return null;
  } catch (e, st) {
    reportError(e, st);
    rethrow;
  } finally {
    hideLoader();
  }
}
```

@@@ dart-07 | mid | extensions
@@Q
What are extension methods? Give a useful example.
@@QAR
يعني ايه extension methods؟ اديني مثال مفيد.
@@A
Extensions add methods/getters to existing types (including ones you don't own) without subclassing. They're resolved **statically** by the variable's static type, so they don't work on `dynamic`.

Common uses: `context.theme`, `context.l10n`, string validation, date formatting, `Iterable` helpers.
@@AR
الـ extension بتضيف ميثودز لنوع موجود حتى لو مش بتاعك من غير وراثة. بتتحدد بالنوع الـ static فمش هتشتغل على dynamic. مثال مشهور context.theme أو دوال للتحقق من الـ email.
@@CODE
```dart
extension ContextX on BuildContext {
  ThemeData get theme => Theme.of(this);
  Size get screenSize => MediaQuery.sizeOf(this);
}

extension EmailX on String {
  bool get isValidEmail => RegExp(r'^[^@]+@[^@]+\.[^@]+$').hasMatch(this);
}

// 'a@b.com'.isValidEmail  -> true
// context.theme.colorScheme.primary
```

@@@ dart-08 | mid | records, patterns
@@Q
What are records and pattern matching in Dart 3?
@@QAR
يعني ايه records والـ pattern matching في Dart 3؟
@@A
**Records** are anonymous, immutable, fixed-size aggregates with value equality: `(int, String)` or with named fields `({double lat, double lng})`. Great for returning multiple values without a class.

**Patterns** destructure and test values: in variable declarations, `switch` expressions/statements, `if-case`, and `for` loops. Combined with `sealed` classes they give exhaustive checking.
@@AR
الـ records تجميعة ثابتة من غير ما تعمل كلاس، ليها value equality، ومفيدة لما ترجع أكتر من قيمة. والـ patterns بتفك القيم وتختبرها في الـ switch والـ if-case والتعريفات، ومع sealed بتديك exhaustive checking.
@@CODE
```dart
(double, double) minMax(List<double> xs) =>
    (xs.reduce((a, b) => a < b ? a : b), xs.reduce((a, b) => a > b ? a : b));

void main() {
  final (min, max) = minMax([3, 1, 4]);

  final json = {'name': 'Omar', 'age': 30};
  if (json case {'name': String name, 'age': int age}) {
    print('$name is $age');
  }

  final label = switch (max) {
    < 0 => 'negative',
    0 => 'zero',
    _ => 'positive',
  };
  print('$min $label');
}
```

@@@ dart-09 | junior | collections
@@Q
What are collection-if, collection-for and the spread operator?
@@QAR
يعني ايه collection-if وcollection-for والـ spread operator؟
@@A
They let you build lists, sets and maps declaratively — heavily used in widget `children`:
- `if (cond) item` — include conditionally.
- `for (x in xs) build(x)` — include many.
- `...list` / `...?maybeList` — spread another collection (null-aware variant skips null).
@@AR
بيخلوك تبني الليستات بشكل declarative وده بنستخدمه كتير في children: if عشان تضيف عنصر بشرط، for عشان تضيف كذا عنصر، و... عشان تفرد ليستة جوه ليستة.
@@CODE
```dart
Column(
  children: [
    const Text('Title'),
    if (isLoggedIn) const LogoutButton(),
    for (final item in items) ItemTile(item: item),
    ...?extraWidgets,
  ],
);
```

@@@ dart-10 | mid | generics
@@Q
How do generics work in Dart? Are they reified?
@@QAR
الـ generics بتشتغل إزاي في Dart؟ وهل هي reified؟
@@A
Generics let classes and functions work with many types while keeping type safety (`List<User>`, `Future<T>`, `Result<T>`). You can bound them: `T extends Comparable<T>`.

Dart generics are **reified**: type arguments are kept at runtime, so `list is List<int>` works (unlike Java's erasure). Generic type parameters are covariant (`List<Cat>` is a `List<Animal>`), which is convenient but can cause runtime type errors on writes.
@@AR
الـ generics بتخلي الكلاس أو الدالة تشتغل مع أنواع كتير وبأمان. في Dart الـ generics reified يعني النوع موجود وقت التشغيل فتقدر تعمل is List<int> عكس جافا. وتقدر تحدها بـ extends.
@@CODE
```dart
class ApiResponse<T> {
  ApiResponse(this.data);
  final T data;
}

T maxOf<T extends Comparable<T>>(T a, T b) => a.compareTo(b) >= 0 ? a : b;

void main() {
  final list = <int>[1, 2];
  print(list is List<int>);    // true at runtime (reified)
  print(maxOf('a', 'b'));      // b
}
```

@@@ dart-12 | junior | dynamic, var, object
@@Q
What is the difference between `var`, `dynamic` and `Object?`?
@@QAR
ايه الفرق بين `var` و`dynamic` و`Object?`؟
@@A
- **`var`** — type is **inferred** once from the initializer and then fixed (`var x = 1;` is `int`).
- **`dynamic`** — opts out of static checking; any member access compiles and is checked at runtime (can crash).
- **`Object?`** — top type that can hold anything, but you must cast/check before calling specific members — type-safe.

Prefer `var`/`final` with inference, `Object?` when you truly accept anything; avoid `dynamic` except at JSON boundaries.
@@AR
الـ var النوع بيتحدد من القيمة الأولى ويثبت. الـ dynamic بيلغي الـ type checking وممكن يضرب وقت التشغيل. الـ Object? يشيل أي حاجة بس لازم تعمل check قبل ما تستخدمه فهو آمن. ابعد عن dynamic إلا في الـ JSON.

@@@ dart-13 | senior | async-generators, zones
@@Q
What are `sync*` and `async*` generators? What are Zones?
@@QAR
يعني ايه `sync*` و`async*` generators؟ ويعني ايه Zones؟
@@A
- `sync*` returns an `Iterable` lazily using `yield` — values are produced on demand.
- `async*` returns a `Stream` using `yield` / `yield*`.

A **Zone** is an execution context that persists across async callbacks. It can intercept errors, timers, prints and carry zone-local values. `runZonedGuarded` is used to catch all uncaught async errors in an app (older crash-reporting setups); Flutter now recommends `PlatformDispatcher.instance.onError` for that.
@@AR
الـ sync* بترجع Iterable lazy بـ yield، والـ async* بترجع Stream. الـ Zone سياق تنفيذ بيفضل مع الـ callbacks الـ async وتقدر تمسك بيه الأخطاء أو تتحكم في التايمرز، وrunZonedGuarded كانت بتستخدم لمسك كل الأخطاء، ودلوقتي الأفضل PlatformDispatcher.onError.
@@CODE
```dart
Iterable<int> evens(int max) sync* {
  for (var i = 0; i <= max; i += 2) yield i;
}

Stream<String> countdown(int from) async* {
  for (var i = from; i > 0; i--) {
    await Future.delayed(const Duration(seconds: 1));
    yield '$i';
  }
  yield 'Go!';
}
```

@@@ dart-14 | mid | compilation
@@Q
How is Dart compiled? What is the difference between JIT and AOT?
@@QAR
Dart بتتعمل compile إزاي؟ وايه الفرق بين JIT وAOT؟
@@A
- **JIT (Just-In-Time)** — used in debug: code is compiled while running, enabling **hot reload** and fast dev cycles, at the cost of slower startup and lower peak performance.
- **AOT (Ahead-Of-Time)** — used in profile/release: compiled to native ARM/x64 machine code for fast startup and predictable performance; no hot reload.
- **Web** — compiled to JavaScript (`dart2js`) or **WebAssembly** (`dart2wasm`).

That's why you must measure performance in **profile mode**, never debug.
@@AR
في الـ debug بيستخدم JIT فيقدر يعمل hot reload بس أبطأ. في الـ release بيستخدم AOT ويتحول لـ machine code فبيبدأ أسرع وأداءه ثابت. وللويب بيتحول لـ JavaScript أو WebAssembly. عشان كده قيس الأداء في profile mode مش debug.

@@@ dart-15 | junior | puzzle, references
@@Q
Predict the output: `var a = [1, 2, 3]; var b = a; b.add(4); print(a);`
@@QAR
توقّع الـ output: `var a = [1, 2, 3]; var b = a; b.add(4); print(a);`
@@A
It prints **`[1, 2, 3, 4]`**. Lists are objects; `b = a` copies the **reference**, not the list, so both variables point at the same list. To copy, use `[...a]`, `List.of(a)` or `a.toList()` (shallow copies — nested objects are still shared).
@@AR
هتطبع [1, 2, 3, 4] لأن b = a بتنسخ الـ reference مش الليستة، فالاتنين بيشاوروا على نفس الليستة. عشان تنسخ استخدم [...a] أو List.of، وخلي بالك إنها نسخة سطحية.
@@CODE
```dart
void main() {
  final a = [1, 2, 3];
  final b = a;
  b.add(4);
  print(a);          // [1, 2, 3, 4]

  final c = [...a];  // shallow copy
  c.add(5);
  print(a);          // [1, 2, 3, 4]
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ dart-16 | junior | equality, identical, hashcode
@@Q
What is the difference between `==` and `identical()`? Why is `MyClass() == MyClass()` false, how do you implement value equality, and what happens if you override `==` but not `hashCode`?
@@QAR
ايه الفرق بين `==` و`identical()`؟ ليه `MyClass() == MyClass()` بترجع false، وإزاي تعمل value equality، وايه اللي يحصل لو عملت override لـ `==` من غير `hashCode`؟
@@A
- `identical(a, b)` — true only if both refer to the **same object** in memory. Can't be overridden.
- `==` — **equality**, which a class can override. By default `Object.==` is identity.

`String` overrides `==` to compare characters, so `"hello" == "hello"` is true. `MyClass` doesn't override `==`, so two new instances are different objects → `false`. `const MyClass()` twice would be `identical` (canonicalised) and therefore equal.

**Value equality:** override `==` **and** `hashCode` together, or let `equatable`/`freezed` generate them. The contract is "equal objects must have equal hash codes". If you override only `==`, hash-based collections (`Set`, `Map` keys) look up the **hash first**, so two "equal" objects land in different buckets: a `Set` can hold duplicates and `map[key]` returns `null` for an equal key. The `hash_and_equals` lint warns about it.

**Why it matters in Flutter:** BLoC, Riverpod and `ValueNotifier` compare old and new state with `==` to decide whether to notify. Without value equality, identical data still triggers rebuilds — or, if you mutate an object in place, a change may be missed.
@@AR
الـ identical بتشوف هل هما نفس الـ object في الذاكرة ومينفعش تغيرها. الـ == ممكن الكلاس يعملها override، وافتراضياً هي identity. الـ String عاملة override بتقارن الحروف، لكن MyClass لأ فاتنين جداد مختلفين. عشان تقارن بالقيمة اعمل override لـ == و hashCode مع بعض أو استخدم equatable أو freezed. لو عملت == بس، الـ Set والـ Map بيدوروا بالـ hash الأول فهتلاقي تكرار في الـ Set أو الـ Map مش لاقي المفتاح. ده مهم في Flutter لأن BLoC وRiverpod بيقارنوا الحالة القديمة بالجديدة بـ == عشان يقرروا يعملوا rebuild ولا لأ.
@@CODE
```dart
class MyClass { const MyClass(); }

class Money {
  const Money(this.amount, this.currency);
  final int amount;
  final String currency;

  @override
  bool operator ==(Object other) =>
      other is Money && other.amount == amount && other.currency == currency;

  @override
  int get hashCode => Object.hash(amount, currency); // drop this → Set duplicates
}

void main() {
  print('hello' == 'hello');                          // true
  print(MyClass() == MyClass());                      // false
  print(identical(const MyClass(), const MyClass())); // true (canonicalised)
  print({const Money(5, 'EGP'), const Money(5, 'EGP')}.length); // 1
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ dart-18 | junior | is, as
@@Q
What is the difference between `is` and `as` in Dart?
@@QAR
ايه الفرق بين `is` و`as` في Dart؟
@@A
- `is` — a **type test** that returns a bool. After `if (x is String)`, Dart **promotes** `x` to `String` inside the block (for local variables).
- `as` — a **cast**; throws a `TypeError` at runtime if the object isn't that type.

Prefer `is` (or pattern matching: `if (x case String s)`) over `as`, which hides bugs until runtime.
@@AR
الـ is بتختبر النوع وترجع bool، وجوه الـ if الكومبايلر بيعتبر المتغير من النوع ده. الـ as بتعمل cast ولو النوع غلط بترمي error وقت التشغيل. الأحسن is أو pattern matching.
@@CODE
```dart
void describe(Object x) {
  if (x is String) {
    print(x.length);         // promoted to String
  }
  final n = x as int;        // throws TypeError if x is not an int
  print(n);
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ dart-19 | mid | async, puzzle
@@Q
What's the difference between these two functions, and when does it matter?
@@QAR
ايه الفرق بين الـ two functions دول، وامتى يفرق؟
@@A
```
Future<int> a() => compute();          // returns the Future directly
Future<int> b() async => await compute();
```
For the result they're the same, but:
- **Error handling**: inside `b`, an exception from `compute()` can be caught by a `try/catch` around the `await`; in `a` it can't (there is no `await` in the function).
- A **synchronous throw** inside a non-`async` function throws immediately to the caller instead of becoming a failed `Future`. An `async` function always wraps it into the returned `Future`.
- The `async` version adds a tiny overhead (an extra microtask).

So use `async` whenever you need `try/catch/finally` around the call.
@@AR
النتيجة واحدة، بس الفرق في الأخطاء: في النسخة الـ async تقدر تمسك الخطأ بـ try/catch حوالين الـ await، وفي التانية لأ. وكمان الدالة اللي مش async لو رمت exception بشكل sync هتترمي على طول للي نادى بدل ما تبقى Future فاشلة. استخدم async لو محتاج try/catch.
@@CODE
```dart
Future<int> compute() async => throw StateError('boom');

Future<int> safe() async {
  try {
    return await compute();   // error caught here
  } catch (_) {
    return -1;
  }
}

Future<int> unsafe() {
  try {
    return compute();          // the Future fails later — catch never runs
  } catch (_) {
    return Future.value(-1);
  }
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ dart-21 | junior | parameters
@@Q
Positional vs named parameters, optional and required — explain Dart's parameter types.
@@QAR
الـ positional ولا الـ named parameters، والـ optional والـ required: اشرح أنواع الـ parameters في Dart.
@@A
- **Required positional** — `void f(int a)`; order matters.
- **Optional positional** — `void f(int a, [int b = 0])`.
- **Named** — `void f({int? b, int c = 1})`; optional by default, passed by name in any order.
- **Required named** — `void f({required String id})`.

Named parameters make calls self-documenting (`Padding(padding: ..., child: ...)`), which is why Flutter widgets use them almost everywhere.
@@AR
فيه positional إجباري، وpositional اختياري بين []، وnamed اختياري بين {} وبتبعته بالاسم بأي ترتيب، وnamed إجباري بـ required. فلاتر بتستخدم الـ named كتير لأنها بتخلي الكود مقروء.
@@CODE
```dart
String greet(String name, [String greeting = 'Hi']) => '$greeting $name';

Widget card({required String title, String? subtitle, double elevation = 1}) =>
    Card(elevation: elevation, child: ListTile(title: Text(title), subtitle: subtitle == null ? null : Text(subtitle)));
```
@@SOURCE
- thecodexhub/flutter-interview-questions (GitHub) | https://github.com/thecodexhub/flutter-interview-questions

@@@ dart-22 | junior | cascade, typedef
@@Q
What are cascade notation (`..`), `typedef` and arrow functions?
@@QAR
يعني ايه الـ cascade notation (`..`) و`typedef` والـ arrow functions؟
@@A
- **Cascade `..`** — performs several operations on the same object and returns the object; `?..` is the null-aware version.
- **`typedef`** — gives a name to a function type (or any type): `typedef JsonMap = Map<String, dynamic>;`.
- **Arrow `=>`** — shorthand for a function whose body is a single expression.
@@AR
الـ .. بتعمل كذا عملية على نفس الـ object وترجعه. الـ typedef بيدي اسم لنوع دالة أو أي نوع. والـ => اختصار لدالة جسمها expression واحد.
@@CODE
```dart
typedef JsonMap = Map<String, dynamic>;
typedef Validator = String? Function(String? value);

final Validator required = (v) => (v == null || v.isEmpty) ? 'Required' : null;

final paint = Paint()
  ..color = const Color(0xFF0B6BCB)
  ..strokeWidth = 2
  ..style = PaintingStyle.stroke;
```
@@SOURCE
- thecodexhub/flutter-interview-questions (GitHub) | https://github.com/thecodexhub/flutter-interview-questions

@@@ dart-23 | senior | memory, gc
@@Q
How does memory management work in Dart?
@@QAR
الـ memory management بتشتغل إزاي في Dart؟
@@A
Dart uses an automatic, **generational garbage collector**:
- **Young generation (new space)** — short-lived objects (most widgets!) allocated fast and collected with a quick **scavenger** (copying collector). That's why rebuilding thousands of widget objects per frame is cheap.
- **Old generation** — objects that survive are promoted and collected by a **mark-sweep/compact** collector, mostly concurrently.
- Each isolate has its own heap, so GC in one isolate doesn't stop others.

Leaks still happen when references are kept alive (listeners, static caches, closures). `WeakReference` and `Finalizer` exist for advanced cases.
@@AR
Dart فيها garbage collector بيقسم الذاكرة لجيلين: الجيل الصغير للحاجات اللي عمرها قصير زي الويدجتس وبيتنضف بسرعة جداً، وعشان كده الـ rebuild رخيص. واللي بيعيش أكتر بيتنقل للجيل القديم. كل isolate ليه heap لوحده. والـ leaks بتحصل لما تفضل ماسك reference زي listener أو كاش static.
@@SOURCE
- thecodexhub/flutter-interview-questions (GitHub) | https://github.com/thecodexhub/flutter-interview-questions

@@@ dart-25 | mid | async, future
@@Q
What happens if you `await` a Future that never completes? How do you protect against it?
@@QAR
ايه اللي يحصل لو عملت `await` لـ Future عمرها ما بتخلص؟ وإزاي تحمي نفسك من ده؟
@@A
The app does **not** freeze. `await` only suspends that one async function; the event loop keeps running, so taps, animations and other code still work. But the code after the `await` never runs: the spinner stays forever, `finally` blocks don't execute, and anything the function holds stays in memory.

Common causes: a `Completer` that is never completed (e.g. a callback that never fires), waiting on `stream.first` of a stream that never emits, or a network call with no timeout.

Protection:
- `future.timeout(duration)` throws a `TimeoutException` (or calls `onTimeout`) so you can show an error and retry.
- Set timeouts on the HTTP client too (dio `connectTimeout`/`receiveTimeout`).
- Note: `timeout` stops **waiting**; it doesn't cancel the underlying work.
@@AR
التطبيق مش هيهنج، لأن await بتوقف الدالة دي بس والـ event loop شغال عادي. بس الكود اللي بعد الـ await عمره ما هيتنفذ، فالـ loading هيفضل للأبد. عشان تحمي نفسك استخدم timeout اللي بترمي TimeoutException، وحط timeouts للـ HTTP client. وخد بالك إن timeout بتوقف الانتظار بس، مش بتلغي الشغل نفسه.
@@CODE
```dart
import 'dart:async';

Future<void> main() async {
  final never = Completer<int>().future; // nobody calls complete()

  try {
    await never.timeout(const Duration(seconds: 5));
  } on TimeoutException {
    print('timed out'); // show an error + retry button
  }
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 11 | https://dev.to/anurag_dev/flutter-interview-questions-part-11-async-brain-teasers-performance-puzzles-navigation-gotchas-pan

@@@ dart-26 | mid | codegen, freezed, sealed
@@Q
Code generation with `build_runner`: when do you use `freezed`, and when are Dart 3 sealed classes enough?
@@QAR
الـ code generation بـ `build_runner`: امتى تستخدم `freezed`، وامتى الـ sealed classes بتاعة Dart 3 تكفي؟
@@A
`build_runner` runs generators (freezed, json_serializable, injectable, retrofit...) that write `*.g.dart` / `*.freezed.dart` files next to your code: `dart run build_runner build --delete-conflicting-outputs` (or `watch` during development).

**freezed** generates, for data classes: `==`/`hashCode`, `toString`, a deep `copyWith`, and JSON support (with json_serializable). For unions it generates sealed subclasses you can `switch` on.

**Dart 3 sealed classes** give exhaustive `switch` with zero codegen, which covers many state/result types (`Loading | Success | Failure`). But you write `==`, `copyWith` and JSON by hand.

Rule of thumb:
- Small unions with no `copyWith`/JSON → plain sealed classes.
- Data models with many fields, `copyWith` and JSON → freezed (or another generator).

Costs of codegen: slower builds, generated files in the repo or in CI, `part` directives, and merge conflicts in generated files. (Dart macros, which were meant to replace this, were cancelled in 2025.)
@@AR
الـ build_runner بيشغّل generators زي freezed وjson_serializable اللي بتكتب ملفات .g.dart. الـ freezed بيعملك ==، وcopyWith، وtoString، وJSON، وunions. الـ sealed classes في Dart 3 بتديك switch كامل من غير codegen، بس هتكتب == وcopyWith بإيدك. لو الـ union صغير استخدم sealed، ولو موديل كبير فيه copyWith وJSON استخدم freezed.
@@CODE
```dart
// Plain Dart 3: no codegen
sealed class Result<T> {}
class Ok<T> extends Result<T> { Ok(this.value); final T value; }
class Err<T> extends Result<T> { Err(this.error); final Object error; }

String describe(Result<int> r) => switch (r) {
      Ok(:final value) => 'ok $value',
      Err(:final error) => 'failed: $error',
    };

// freezed: data class with copyWith + JSON
@freezed
abstract class User with _$User {
  const factory User({required String name, int? age}) = _User;
  factory User.fromJson(Map<String, dynamic> json) => _$UserFromJson(json);
}
```

@@@ dart-27 | junior | imports, packages
@@Q
Relative imports vs `package:` imports: which is better, and why?
@@QAR
الـ relative imports ولا `package:` imports: أنهي أحسن وليه؟
@@A
- **`package:` import**: `import 'package:my_app/features/auth/login_page.dart';`
- **Relative import**: `import '../auth/login_page.dart';`

Inside `lib/`, **both work**; it's mostly a style choice. What matters:
1. **Don't reach into or out of `lib/` with relative paths.** From `test/` or `bin/`, always use `package:my_app/...`. A path like `../lib/src/user.dart` makes Dart load the same file under a different URI, so you can end up with two "different" `User` types and errors like *"type 'User' is not a subtype of type 'User'"*.
2. **Be consistent** and let a lint enforce it: `always_use_package_imports` or `prefer_relative_imports`.

Trade-offs: `package:` imports are clearer, easy to search and don't break when you move the importing file; relative imports are shorter and don't depend on the package name (handy if you rename the package or copy a feature folder).
@@AR
جوه فولدر lib الاتنين شغالين وده اختيار style. المهم متستخدمش relative path يدخل أو يطلع من lib، زي ../lib من فولدر test، لأن Dart ممكن يحمّل نفس الملف مرتين كأنهم مكتبتين مختلفتين ويطلع error غريب. واختار أسلوب واحد وخلي lint يفرضه.
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e

@@@ dart-28 | mid | collections, complexity
@@Q
How does a `Map` work inside Dart (`LinkedHashMap`, hashing), and what is the time complexity of List, Set and Map operations?
@@QAR
الـ `Map` بيشتغل إزاي من جوه في Dart (`LinkedHashMap` والـ hashing)، وايه الـ time complexity لعمليات List وSet وMap؟
@@A
A map literal `{}` creates a **`LinkedHashMap`**: a **hash table** (each key's `hashCode` picks a bucket, `==` confirms the match) plus a record of **insertion order**, so iterating keys returns them in the order they were added.

Other implementations:
- **`HashMap`**: hash table without order (slightly less memory).
- **`SplayTreeMap`**: kept **sorted** by key; operations are O(log n).

Complexities (average):
| Operation | List | Set (LinkedHashSet) | Map (LinkedHashMap) |
|---|---|---|---|
| Access by index / key | O(1) | — | O(1) |
| `contains` | O(n) | O(1) | O(1) by key |
| add at end | O(1) amortised | O(1) | O(1) |
| insert/remove at start | O(n) | O(1) | O(1) |

Hash-based operations become **O(n) in the worst case** if many keys collide (bad `hashCode`). Keys must have consistent `==` and `hashCode`, and **must not be mutated** after insertion, or the map can no longer find them. Practical tip: if you call `list.contains` inside a loop, convert to a `Set` first.
@@AR
الـ {} في Dart بتعمل LinkedHashMap، يعني hash table بتستخدم الـ hashCode عشان توصل للمكان والـ == عشان تتأكد، وبتحفظ ترتيب الإضافة. البحث والإضافة O(1) في المتوسط، بس لو الـ hashCode وحش ممكن توصل O(n). الـ SplayTreeMap مترتبة وO(log n). وفي الـ List الـ contains بتاخد O(n)، فلو بتعملها كتير حوّل لـ Set.
@@CODE
```dart
final m = {'b': 1, 'a': 2};
m['c'] = 3;
print(m.keys); // (b, a, c): insertion order

// O(n * m) -> O(n + m)
final blocked = blockedIds.toSet();
final visible = users.where((u) => !blocked.contains(u.id)).toList();
```
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e

@@@ dart-29 | junior | assert, debugging
@@Q
What is `assert` in Dart, and when does it run?
@@QAR
يعني ايه `assert` في Dart، وامتى بتشتغل؟
@@A
`assert(condition, [message])` checks something that must **always** be true if the code is correct. If the condition is `false`, it throws an `AssertionError` with your message.

**When it runs:**
- **Flutter debug mode**: yes. That's where you see framework asserts like *"setState() called after dispose()"*.
- **Profile and release builds**: no. Asserts are removed completely, so they cost nothing in production.
- **Plain Dart**: only with `--enable-asserts` (`dart run --enable-asserts`); `dart test` enables them by default.

Use it for **developer mistakes** (invalid arguments, impossible states), often in a constructor's initializer list. Don't use it for user input or network data (validate those normally, because asserts disappear in release), and never put side effects inside an `assert`.
@@AR
الـ assert بتتأكد من شرط لازم يكون صح دايماً لو الكود سليم، ولو غلط بترمي AssertionError. بتشتغل في debug mode بس، وبتتشال خالص في profile وrelease، وفي Dart العادي محتاجة --enable-asserts. استخدمها لأخطاء المبرمج، مش لبيانات المستخدم أو الـ API، ومتحطش جواها كود ليه side effects.
@@CODE
```dart
class Range {
  Range(this.start, this.end) : assert(start <= end, 'start must be <= end');
  final int start, end;
}

void main() {
  Range(5, 1);
  // dart run                  -> nothing happens
  // dart run --enable-asserts -> AssertionError: start must be <= end
}
```
@@SOURCE
- Medium — Flutter interview questions and answers (KharagEdition) | https://codingwithtashi.medium.com/flutter-interview-question-and-answer-8cb71438eb61

@@@ dart-30 | mid | callable, functions
@@Q
What is a callable class (`call()`)?
@@QAR
يعني ايه callable class (`call()`)؟
@@A
If a class defines a method named **`call`**, its instances can be **called like functions**: `validator('abc')` is the same as `validator.call('abc')`. When an instance is used where a function type is expected, Dart inserts the `.call` tear-off automatically.

Why it's useful: you get a "function" that also has **state and configuration** (fields, constructor parameters, `const`), and it's easy to mock in tests.

Common uses:
- **Use cases** in Clean Architecture: `final user = await getUser(id);`
- **Reusable validators** passed to `TextFormField(validator: ...)`.
- Small strategy objects (formatters, comparators).
@@AR
لو الكلاس فيه ميثود اسمها call، تقدر تنادي الـ object كأنه function. ولو استخدمته في مكان متوقع function، Dart بيحوّله لوحده. فايدته إنك بتعمل function ليها state وإعدادات وسهل تعملها mock. بتشوفها في الـ use cases زي getUser(id)، وفي الـ validators.
@@CODE
```dart
class MinLength {
  const MinLength(this.min);
  final int min;

  String? call(String? value) =>
      (value == null || value.length < min) ? 'At least $min characters' : null;
}

void main() {
  const minLength = MinLength(3);
  print(minLength('ab')); // At least 3 characters

  // used where a function is expected
  String? Function(String?) validator = minLength;
  print(validator('abcd')); // null
}

// TextFormField(validator: const MinLength(8));
```
@@SOURCE
- Medium — Flutter interview questions and answers (KharagEdition) | https://codingwithtashi.medium.com/flutter-interview-question-and-answer-8cb71438eb61

@@@ dart-32 | junior | null-safety, mistakes
@@Q
What are the common mistakes with null safety (overusing `!`, misusing `late`, and others)?
@@QAR
ايه الأخطاء المشهورة في الـ null safety (الإفراط في `!`، واستخدام `late` غلط، وغيرهم)؟
@@A
1. **Overusing `!`.** It tells the compiler "trust me", and if you're wrong it throws *"Null check operator used on a null value"*, one of the most common Flutter crashes. Prefer `??`, `?.`, an early `return`, or a pattern.
2. **`late` as a way to silence the compiler.** If the variable is read before it's assigned, you get a `LateInitializationError` at runtime. Use `late` only when initialisation is guaranteed (e.g. in `initState`) or for lazy values.
3. **Making everything nullable** "to be safe", which spreads null checks everywhere. Make fields non-nullable and `required` when a value must exist.
4. **Hiding bugs with defaults**: `?? ''` or `?? 0` can show empty or wrong data instead of failing visibly. Decide what a missing value *means*.
5. **Expecting promotion on public fields.** `if (user.name != null) user.name.length` doesn't compile for public, non-final fields, because the value could change between the check and the use. Copy it to a local variable or use a pattern. (Since Dart 3.2, private `final` fields do promote.)
6. **Unsafe JSON parsing**: `json['name'] as String` crashes when the API sends `null`. Parse with nullable types and validate.
@@AR
أشهر الغلطات: إنك تستخدم ! كتير فالتطبيق يقع بـ Null check operator error، وإنك تستخدم late عشان تسكّت الكومبايلر فيقع بـ LateInitializationError، وإنك تخلي كل حاجة nullable، أو تخبي المشكلة بـ ?? '' فيظهر بيانات غلط. وكمان الـ field الـ public مش بيتعمله promotion بعد الـ check، فخده في متغير local أو استخدم pattern. وفي الـ JSON متعملش as String على حاجة ممكن تيجي null.
@@CODE
```dart
class User {
  String? name;

  // ❌ crashes when name is null
  int badLength() => name!.length;

  // ✅ pattern: binds a non-null local
  int length() {
    if (name case final n?) return n.length;
    return 0;
  }
}

// ❌ LateInitializationError if load() wasn't called first
late final String token;

// ✅ nullable JSON parsing
final name = json['name'] as String?;
```
@@SOURCE
- Medium — My Flutter Interview Experience at Deloitte | https://medium.com/@flutter-interview/my-flutter-interview-experience-at-deloitte-dd0bc95be426

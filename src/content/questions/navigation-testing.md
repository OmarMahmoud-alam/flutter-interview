@@@ nav-01 | junior | navigator
@@Q
How does Navigator 1.0 work? How do you pass data to and return data from a screen?
@@QAR
الـ Navigator 1.0 بيشتغل إزاي؟ وإزاي تبعت data لشاشة وترجّع data منها؟
@@A
`Navigator` manages a **stack** of `Route`s. `push` adds a route, `pop` removes the top one. Pass data through the screen's constructor; return data by passing a value to `pop`, which completes the `Future` returned by `push`.
@@AR
الـ Navigator عبارة عن stack من الـ routes: push بيضيف وpop بيشيل. البيانات بتبعتها في الـ constructor، ولما ترجع بتدي قيمة لـ pop فترجع في الـ Future بتاع push.
@@CODE
```dart
final color = await Navigator.of(context).push<Color>(
  MaterialPageRoute(builder: (_) => const ColorPicker(initial: Colors.red)),
);
if (!context.mounted) return;
if (color != null) setState(() => selected = color);

// inside ColorPicker:
// Navigator.of(context).pop(Colors.blue);
```

@@@ nav-02 | mid | go_router, navigator2
@@Q
What is Navigator 2.0 / the Router API, and why do most apps use go_router?
@@QAR
يعني ايه Navigator 2.0 أو الـ Router API، وليه معظم التطبيقات بتستخدم go_router؟
@@A
Navigator 2.0 is **declarative**: the navigation stack is derived from app state (a list of `Page`s), which enables deep links, web URLs, browser back/forward and state restoration. Its raw API (`RouterDelegate`, `RouteInformationParser`) is verbose.

**go_router** (maintained by the Flutter team) wraps it with URL-based routes, path/query params, nested navigation with `ShellRoute`/`StatefulShellRoute` (bottom nav with separate stacks), redirects (auth guards) and typed routes.
@@AR
الـ Navigator 2.0 declarative: الـ stack بيتحدد من حالة التطبيق، وده بيدعم deep links وروابط الويب. بس الـ API بتاعه طويل، فـ go_router من فريق فلاتر بيسهله: routes بالـ URL، params، bottom nav بـ StatefulShellRoute، وredirect للـ auth.
@@CODE
```dart
final router = GoRouter(
  initialLocation: '/',
  redirect: (context, state) {
    final loggedIn = auth.isLoggedIn;
    final goingToLogin = state.matchedLocation == '/login';
    if (!loggedIn && !goingToLogin) return '/login';
    if (loggedIn && goingToLogin) return '/';
    return null;
  },
  routes: [
    GoRoute(path: '/', builder: (_, __) => const HomePage()),
    GoRoute(path: '/login', builder: (_, __) => const LoginPage()),
    GoRoute(
      path: '/product/:id',
      builder: (_, state) => ProductPage(id: state.pathParameters['id']!),
    ),
  ],
);
// context.go('/product/42');  context.push('/product/42');
```
@@FOLLOW
- What's the difference between `context.go` and `context.push`?

@@@ nav-03 | mid | deep-links
@@Q
How do you implement deep links in Flutter?
@@QAR
إزاي تعمل deep links في Flutter؟
@@A
1. Configure the platforms: Android **App Links** (intent filters + `assetlinks.json` on your domain) and iOS **Universal Links** (Associated Domains + `apple-app-site-association`).
2. Use the Router API / go_router so incoming URLs map directly to routes (Flutter's built-in deep linking handles it).
3. Handle auth: redirect to login, then continue to the original location.
4. Test with `adb shell am start -a android.intent.action.VIEW -d "https://..."` and `xcrun simctl openurl booted "https://..."`.
@@AR
اظبط المنصات: App Links في أندرويد بـ assetlinks.json وUniversal Links في iOS بـ apple-app-site-association. استخدم go_router عشان الرابط يروح للـ route على طول، واعمل redirect للـ login لو مش مسجل وبعدين رجّعه للرابط الأصلي، واختبر بـ adb وsimctl.

@@@ nav-04 | mid | platform-channels
@@Q
What are platform channels? Explain MethodChannel, EventChannel and Pigeon.
@@QAR
يعني ايه platform channels؟ اشرح MethodChannel وEventChannel وPigeon.
@@A
Platform channels let Dart talk to native Kotlin/Swift code via asynchronous message passing:
- **MethodChannel** — request/response calls (`invokeMethod('getBatteryLevel')`).
- **EventChannel** — a stream of events from native to Dart (sensor data, native callbacks).
- **BasicMessageChannel** — raw messages with a codec.
- **Pigeon** — code generator that creates **type-safe** channel code for both sides from a Dart interface, avoiding stringly-typed method names.

For calling C APIs directly, use **FFI** (`dart:ffi`) instead.
@@AR
الـ platform channels بتخلي Dart يكلم كود Kotlin أو Swift برسايل async. الـ MethodChannel طلب ورد، الـ EventChannel stream من الـ native، والـ Pigeon بيولد كود type-safe للناحيتين بدل أسماء الميثودز كـ strings. ولو عايز تكلم C مباشرة استخدم FFI.
@@CODE
```dart
const _channel = MethodChannel('com.example/battery');

Future<int?> getBatteryLevel() async {
  try {
    return await _channel.invokeMethod<int>('getBatteryLevel');
  } on PlatformException catch (e) {
    debugPrint('Failed: ${e.message}');
    return null;
  }
}
```

@@@ test-01 | junior | test-types
@@Q
What are the types of tests in Flutter?
@@QAR
ايه أنواع الـ tests في Flutter؟
@@A
- **Unit tests** (`package:test` / `flutter_test`) — a single function/class, no UI. Fast; most of your tests.
- **Widget tests** (`testWidgets`) — build a widget in a test environment, interact (`tap`, `enterText`), assert with finders. No real device needed.
- **Integration tests** (`integration_test`) — run the full app on a device/emulator, end-to-end flows.
- **Golden tests** — compare a widget's rendering to a reference image.

Follow the testing pyramid: many unit, fewer widget, few integration.
@@AR
فيه unit tests لدالة أو كلاس من غير UI وسريعة وهي الأكتر، وwidget tests بتبني الويدجت وتتفاعل معاه من غير جهاز، وintegration tests بتشغل التطبيق كله على جهاز، وgolden tests بتقارن شكل الويدجت بصورة مرجعية. هرم التست: unit كتير وintegration قليل.

@@@ test-02 | mid | widget-test
@@Q
Write a simple widget test. What are `pump` and `pumpAndSettle`?
@@QAR
اكتب widget test بسيط. ويعني ايه `pump` و`pumpAndSettle`؟
@@A
`pumpWidget` builds the widget. `pump()` triggers one frame (after state changes). `pump(duration)` advances the fake clock. `pumpAndSettle()` keeps pumping until no frames are scheduled — waits for animations to finish (it times out with infinite animations like a spinning `CircularProgressIndicator`).
@@AR
الـ pumpWidget بيبني الويدجت، والـ pump بيعمل فريم واحد بعد تغيير الـ state، والـ pumpAndSettle بيفضل يعمل فريمات لحد ما الأنيميشن يخلص، وبيعمل timeout لو فيه أنيميشن مستمر زي الـ loading.
@@CODE
```dart
testWidgets('counter increments', (tester) async {
  await tester.pumpWidget(const MaterialApp(home: Counter()));

  expect(find.text('0'), findsOneWidget);

  await tester.tap(find.byType(TextButton));
  await tester.pump();

  expect(find.text('1'), findsOneWidget);
});
```

@@@ test-03 | mid | mocking
@@Q
How do you mock dependencies in Flutter tests?
@@QAR
إزاي تعمل mock للـ dependencies في tests بتاعة Flutter؟
@@A
- **mocktail** — no code generation; `class MockRepo extends Mock implements Repo {}`, then `when(() => repo.get()).thenAnswer((_) async => data)` and `verify(...)`.
- **mockito** — uses `@GenerateMocks` + build_runner.
- **Fakes** — hand-written simple implementations; often clearer than mocks for repositories.

Mocks only work well if your code depends on abstractions injected through constructors (DIP).
@@AR
استخدم mocktail من غير code generation، أو mockito مع build_runner، أو fakes مكتوبة بإيدك ودي ساعات أوضح. وده بيشتغل كويس بس لو الكود بيعتمد على abstractions متمررة في الـ constructor.
@@CODE
```dart
class MockProductRepo extends Mock implements ProductRepository {}

void main() {
  test('loads products', () async {
    final repo = MockProductRepo();
    when(() => repo.getProducts()).thenAnswer((_) async => [Product('1', 'Shoe')]);

    final cubit = ProductsCubit(repo);
    await cubit.load();

    expect(cubit.state, isA<ProductsLoaded>());
    verify(() => repo.getProducts()).called(1);
  });
}
```

@@@ test-04 | senior | integration, ci
@@Q
How do you set up integration tests and run tests in CI?
@@QAR
إزاي تجهّز integration tests وتشغّل الـ tests في الـ CI؟
@@A
- Add `integration_test` (SDK), write tests in `integration_test/`, call `IntegrationTestWidgetsFlutterBinding.ensureInitialized()`, run with `flutter test integration_test`.
- Use **Patrol** if you need to interact with native UI (permission dialogs, notifications).
- In CI (GitHub Actions, Codemagic, Bitrise): `flutter analyze`, `flutter test --coverage`, golden tests on a fixed platform, integration tests on emulators or Firebase Test Lab, then build artifacts.
- Gate merges on passing checks and track coverage trends.
@@AR
حط integration_test واكتب التستات في فولدر integration_test وشغلها بـ flutter test. لو محتاج تتعامل مع dialogs الـ native استخدم Patrol. في الـ CI شغّل analyze والتستات مع coverage والـ integration على emulator أو Firebase Test Lab، وماتعملش merge إلا لو كله عدى.
@@CODE
```dart
void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('user can log in', (tester) async {
    app.main();
    await tester.pumpAndSettle();
    await tester.enterText(find.byKey(const Key('email')), 'a@b.com');
    await tester.enterText(find.byKey(const Key('password')), 'secret');
    await tester.tap(find.text('Login'));
    await tester.pumpAndSettle();
    expect(find.text('Welcome'), findsOneWidget);
  });
}
```

@@@ test-05 | mid | golden
@@Q
What are golden tests and what are their pitfalls?
@@QAR
يعني ايه golden tests، وايه مشاكلها؟
@@A
A golden test renders a widget and compares it pixel-by-pixel to a stored reference image (`matchesGoldenFile`). Great for catching visual regressions in a design system.

Pitfalls: font and rendering differences across OSes cause false failures (run goldens on one CI platform, load real fonts), and goldens must be updated intentionally with `flutter test --update-goldens`.
@@AR
الـ golden test بيرسم الويدجت ويقارنه بصورة متخزنة بكسل بكسل، ممتاز للـ design system. مشكلته إن الخطوط والرسم بيختلفوا بين أنظمة التشغيل فبيفشل غلط، فشغله على منصة واحدة في الـ CI، وحدّث الصور بـ update-goldens وانت قاصد.
@@CODE
```dart
testWidgets('PrimaryButton golden', (tester) async {
  await tester.pumpWidget(const MaterialApp(
    home: Center(child: PrimaryButton(label: 'Pay')),
  ));
  await expectLater(find.byType(PrimaryButton),
      matchesGoldenFile('goldens/primary_button.png'));
});
```

@@@ nav-05 | mid | permissions
@@Q
How do you handle runtime permissions (camera, location) properly?
@@QAR
إزاي تتعامل صح مع الـ runtime permissions (الكاميرا واللوكيشن)؟
@@A
- Declare them natively (`AndroidManifest.xml`, `Info.plist` usage descriptions — missing iOS strings crash the app).
- Request **in context**, just before the feature is used, with an explanation screen first.
- Handle all states: granted, denied, permanently denied (send the user to app settings), restricted/limited.
- Re-check on resume because the user may change it in Settings. Package: `permission_handler`.
@@AR
عرّف الصلاحيات في AndroidManifest وInfo.plist (لو ناسي الوصف في iOS التطبيق هيقفل). اطلبها وقت ما المستخدم هيستخدم الميزة مع شرح الأول، واتعامل مع كل الحالات زي المرفوض نهائياً ووديه للإعدادات، واتشيك تاني لما يرجع للتطبيق.

@@@ nav-06 | senior | platform-channels, native
@@Q
How do you call Dart from native code, how are messages encoded, and how do errors cross a platform channel?
@@QAR
إزاي تنادي Dart من الـ native code، والرسايل بتتعمل encode إزاي، والأخطاء بتعدّي من الـ platform channel إزاي؟
@@A
**Both directions** use the same channel name: Dart calls native with `invokeMethod`, native calls Dart with `channel.invokeMethod(...)` on its side, while Dart registers `setMethodCallHandler`.

**Encoding:** `MethodChannel` uses `StandardMethodCodec` / `StandardMessageCodec`, a binary format supporting `null`, `bool`, `int`, `double`, `String`, `Uint8List`/typed lists, `List` and `Map`. Custom objects must be converted to maps (or use **Pigeon**, which generates type-safe classes for both sides).

**Errors:** native returns `result.error(code, message, details)` → Dart gets a **`PlatformException`**; `result.notImplemented()` → **`MissingPluginException`**. Calls run on the platform's **main thread** by default — move heavy native work to a background thread and reply on the main thread.
@@AR
الاتجاهين بنفس اسم الـ channel: Dart بتنادي بـ invokeMethod، والـ native بينادي Dart بـ invokeMethod من ناحيته وDart بتسجل setMethodCallHandler. الرسايل بتتعمل encode بـ StandardMessageCodec اللي بيدعم الأنواع الأساسية والـ List والـ Map بس، فالـ objects تتحول لـ map أو تستخدم Pigeon. الأخطاء من الـ native بتوصل PlatformException، ولو الميثود مش موجودة MissingPluginException. والنداءات بتشتغل على الـ main thread فالشغل التقيل ودّيه thread تاني.
@@CODE
```kotlin
// Android (Kotlin)
val channel = MethodChannel(flutterEngine.dartExecutor.binaryMessenger, "com.example/battery")
channel.setMethodCallHandler { call, result ->
    when (call.method) {
        "getBatteryLevel" -> {
            val level = getBatteryLevel()
            if (level >= 0) result.success(level)
            else result.error("UNAVAILABLE", "Battery level not available.", null)
        }
        else -> result.notImplemented()
    }
}
// native -> Dart
channel.invokeMethod("onLowBattery", mapOf("level" to 5))
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 6 | https://dev.to/anurag_dev/flutter-interview-questions-part-6-advanced-flutter-platform-channels-internals-keys--432l

@@@ nav-07 | mid | platform-channels, testing
@@Q
How do you unit test code that uses a platform channel?
@@QAR
إزاي تعمل unit test لكود بيستخدم platform channel؟
@@A
Two levels:
1. **Best**: hide the channel behind your own interface (`BatteryService`) and use a **fake** in cubit/widget tests — no channel involved.
2. **Test the channel wrapper itself**: in `flutter_test`, mock the native side with `TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger.setMockMethodCallHandler(channel, handler)`, return values or throw `PlatformException`, and assert your Dart code handles both. Reset the handler in `tearDown`.

Native code is tested separately (JUnit / XCTest) or in integration tests on a device.
@@AR
الأحسن تخبي الـ channel ورا interface وتستخدم fake في تستات الـ cubit. ولو عايز تختبر الـ wrapper نفسه استخدم setMockMethodCallHandler تعمل mock للناحية الـ native وترجع قيمة أو ترمي PlatformException، وامسحه في tearDown. والكود الـ native بيتختبر لوحده أو في integration tests.
@@CODE
```dart
void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  const channel = MethodChannel('com.example/battery');
  final messenger = TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger;

  tearDown(() => messenger.setMockMethodCallHandler(channel, null));

  test('returns battery level', () async {
    messenger.setMockMethodCallHandler(channel, (call) async => 87);
    expect(await getBatteryLevel(), 87);
  });

  test('returns null on PlatformException', () async {
    messenger.setMockMethodCallHandler(
      channel,
      (call) async => throw PlatformException(code: 'UNAVAILABLE'),
    );
    expect(await getBatteryLevel(), isNull);
  });
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 6 | https://dev.to/anurag_dev/flutter-interview-questions-part-6-advanced-flutter-platform-channels-internals-keys--432l

@@@ nav-08 | mid | popscope, back
@@Q
`PopScope` replaced `WillPopScope`, partly because of Android's predictive back. How do you stop the user leaving a screen with unsaved changes?
@@QAR
`PopScope` بقى بديل `WillPopScope`، جزء من السبب هو الـ predictive back في Android. إزاي تمنع المستخدم يخرج من شاشة فيها تعديلات ما اتحفظتش؟
@@A
`WillPopScope` asked **at the moment of the back gesture** whether to allow it (an async callback). Android's **predictive back** shows a preview animation *while* the user swipes, so the system must know **in advance** whether back is allowed. That's why Flutter deprecated `WillPopScope` (3.12+) in favour of `PopScope`:

- **`canPop`** — a bool you keep up to date (`!hasUnsavedChanges`). When `false`, the system back gesture/button won't pop, and there's no preview.
- **`onPopInvokedWithResult(didPop, result)`** — called after every pop attempt. If `didPop` is `false`, the pop was blocked: show a "Discard changes?" dialog and pop manually if the user agrees. (It replaced the older `onPopInvoked`.)

With go_router you can also use a route's `onExit` callback to confirm leaving.
@@AR
الـ WillPopScope كانت بتسأل لحظة ما المستخدم يرجع، لكن الـ predictive back في Android بيعرض preview وانت بتسحب، فالنظام لازم يعرف من الأول. عشان كده بقى فيه PopScope: canPop قيمة bool بتحدّثها، ولو false الرجوع بيتمنع. وفي onPopInvokedWithResult لو didPop بـ false بتعرض dialog وتعمل pop بنفسك لو المستخدم وافق.
@@CODE
```dart
PopScope(
  canPop: !_hasUnsavedChanges,
  onPopInvokedWithResult: (didPop, result) async {
    if (didPop) return;
    final leave = await showDialog<bool>(
      context: context,
      builder: (_) => const DiscardChangesDialog(),
    );
    if (leave == true && context.mounted) Navigator.of(context).pop();
  },
  child: const EditProfileForm(),
);
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 11 | https://dev.to/anurag_dev/flutter-interview-questions-part-11-async-brain-teasers-performance-puzzles-navigation-gotchas-pan

@@@ nav-09 | junior | navigator
@@Q
What is the difference between `pushReplacement` and `pushAndRemoveUntil`? Why can `Navigator.pop` return `null`?
@@QAR
ايه الفرق بين `pushReplacement` و`pushAndRemoveUntil`؟ وليه `Navigator.pop` ممكن ترجّع `null`؟
@@A
- **`push`** — adds a route on top; returns a `Future<T?>` that completes when that route is popped.
- **`pushReplacement`** — replaces the **current** route with the new one (e.g. Splash → Home), so back doesn't return to the splash.
- **`pushAndRemoveUntil(route, predicate)`** — pushes the new route and removes routes below it until `predicate` returns `true`. `(route) => false` clears the whole stack (after logout or finishing onboarding). `ModalRoute.withName('/home')` keeps everything up to Home.
- **`popUntil(predicate)`** — pops back to a given route.

**Why `null`:** `await Navigator.push<T>(...)` gets whatever the next screen passes to `pop(result)`. If the user leaves with the system back button, the app bar back arrow, a swipe, or by tapping outside a dialog, `pop` is called with no result, so you get `null`. Always handle the `null` case.

With go_router, `context.go` replaces the stack to match a location, while `context.push` adds on top and can return a result.
@@AR
الـ pushReplacement بتبدّل الشاشة الحالية بالجديدة، زي Splash لـ Home. الـ pushAndRemoveUntil بتفتح شاشة وتمسح اللي تحتها لحد شرط معين، ولو الشرط false دايماً بتمسح الـ stack كله زي بعد الـ logout. والـ pop بيرجع null لما المستخدم يرجع بزرار الرجوع أو يقفل الـ dialog من برة، فلازم تتعامل مع الـ null.
@@CODE
```dart
// after login: no way back to the login screen
Navigator.of(context).pushAndRemoveUntil(
  MaterialPageRoute(builder: (_) => const HomePage()),
  (route) => false,
);

// returning a value
final color = await Navigator.of(context).push<Color>(
  MaterialPageRoute(builder: (_) => const ColorPicker()),
);
if (color == null) return; // user pressed back
setState(() => _color = color);
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 11 | https://dev.to/anurag_dev/flutter-interview-questions-part-11-async-brain-teasers-performance-puzzles-navigation-gotchas-pan

@@@ nav-10 | senior | restoration
@@Q
What is state restoration (`RestorationMixin`), and why does it matter when the OS kills the app in the background?
@@QAR
يعني ايه state restoration (`RestorationMixin`)، وليه مهم لما الـ OS يقفل التطبيق وهو في الخلفية؟
@@A
When an app is in the background, the OS (especially Android on low-memory devices) can **kill the process**. When the user returns, the OS restarts the app and expects it to look as it did. Without restoration, the user lands on the home screen and loses the page, the scroll position and anything typed in a form.

Flutter's restoration framework saves small pieces of state to the OS and gives them back on relaunch:
1. Set `restorationScopeId` on `MaterialApp` (or `MaterialApp.router`).
2. Give widgets a `restorationId` (many built-ins like `ListView` and `TextField` support it).
3. For your own state, use `RestorationMixin` with `RestorableInt`, `RestorableTextEditingController`, etc., and register them in `restoreState`.
4. Use `Navigator.restorablePush` (or a router with a restoration scope) so the route stack is restored.

Keep the data small (ids, text, indexes, not whole lists). Test it with Android's developer option **"Don't keep activities"**.
@@AR
لما التطبيق يبقى في الخلفية، النظام ممكن يقفله عشان الرام. ولما المستخدم يرجع، المفروض يلاقي نفس الشاشة واللي كان كاتبه. الـ state restoration بتحفظ حاجات صغيرة زي id أو نص وترجعها لما التطبيق يفتح تاني. بتحط restorationScopeId في MaterialApp، وتستخدم RestorationMixin مع RestorableInt وغيرها. واختبرها بـ "Don't keep activities" في إعدادات المطور.
@@CODE
```dart
class _CounterPageState extends State<CounterPage> with RestorationMixin {
  final _count = RestorableInt(0);
  final _note = RestorableTextEditingController();

  @override
  String? get restorationId => 'counter_page';

  @override
  void restoreState(RestorationBucket? oldBucket, bool initialRestore) {
    registerForRestoration(_count, 'count');
    registerForRestoration(_note, 'note');
  }

  @override
  void dispose() {
    _count.dispose();
    _note.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Column(children: [
        Text('${_count.value}'),
        TextField(controller: _note.value),
        TextButton(
          onPressed: () => setState(() => _count.value++),
          child: const Text('+1'),
        ),
      ]);
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 3 | https://dev.to/anurag_dev/flutter-interview-questions-part-3-state-management-deep-dive-1d6i

@@@ test-06 | mid | tdd, testing
@@Q
How do you apply TDD (Test-Driven Development) in practice to a Flutter Cubit or repository?
@@QAR
إزاي تطبّق الـ TDD (Test-Driven Development) عملياً على Cubit أو repository في Flutter؟
@@A
TDD is a short loop: **Red** (write a failing test for the next small behaviour), **Green** (write the minimum code to pass it), **Refactor** (clean up while tests stay green).

In Flutter it fits best for **logic**: validators, mappers, repositories, Cubits/Blocs, use cases. It's less useful for exact pixels, where widget and golden tests are added after.

A practical flow for a `LoginCubit`:
1. Write a `blocTest` saying "when credentials are valid, emits `[Loading, Success]`", with a mocked `AuthRepository`. It fails: the cubit doesn't exist.
2. Create the cubit with just enough code to pass.
3. Add the next test: "when the repo throws, emits `[Loading, Failure]`". Make it pass.
4. Refactor.

Benefits interviewers look for: you design through interfaces (easy to mock), edge cases come up early, and refactoring is safe. Be honest that teams often use it selectively, for business logic and bug fixes (write a test that reproduces the bug first).
@@AR
الـ TDD إنك تكتب التست الأول ويفشل، بعدين تكتب أقل كود يخليه ينجح، وبعدين تنضف الكود. في Flutter بينفع أكتر في الـ logic زي الـ Cubits والـ repositories والـ validators. مثلاً تكتب blocTest إن اللوجين الصح يطلع Loading وبعدين Success، وبعدين تكتب الـ Cubit. ومفيد جداً مع الـ bugs: اكتب تست يكرر الـ bug الأول وبعدين صلّحه.
@@CODE
```dart
// 1. RED: written before LoginCubit exists
blocTest<LoginCubit, LoginState>(
  'emits [loading, success] when credentials are valid',
  setUp: () => when(() => repo.login('a@b.com', '123456'))
      .thenAnswer((_) async => const User(id: '1')),
  build: () => LoginCubit(repo),
  act: (c) => c.login('a@b.com', '123456'),
  expect: () => [const LoginState.loading(), const LoginState.success()],
);

// 2. GREEN: the minimum implementation
class LoginCubit extends Cubit<LoginState> {
  LoginCubit(this._repo) : super(const LoginState.initial());
  final AuthRepository _repo;

  Future<void> login(String email, String password) async {
    emit(const LoginState.loading());
    await _repo.login(email, password);
    emit(const LoginState.success());
  }
}
```

@@@ nav-11 | mid | modalroute, navigator
@@Q
What is `ModalRoute.of(context)` used for?
@@QAR
`ModalRoute.of(context)` بتتستخدم في ايه؟
@@A
`ModalRoute.of(context)` returns the **route that contains this widget** (the page or dialog it lives in). Common uses:
- **Route arguments and name** with named routes: `ModalRoute.of(context)!.settings.arguments` and `settings.name`.
- **Is this page on top?** `isCurrent`: e.g. pause a video, a timer or polling when another page is pushed over this one. `isFirst` and `canPop` tell you whether a back button makes sense.
- **The route's animations**: `animation` and `secondaryAnimation`, to animate content together with the page transition.

Because it registers a dependency, the widget rebuilds when the route's state changes. Newer Flutter versions add narrower helpers (`ModalRoute.settingsOf`, `ModalRoute.isCurrentOf`...) that rebuild only for that aspect.

To be **notified** when the page becomes hidden or visible again, use a `RouteObserver` with the `RouteAware` mixin (`didPushNext`, `didPopNext`).
@@AR
الـ ModalRoute.of بترجعلك الـ route اللي الويدجت جواه. بتستخدمها تجيب الـ arguments واسم الـ route، أو تعرف الصفحة دي فوق ولا لأ بـ isCurrent (عشان توقف فيديو أو timer لما صفحة تانية تفتح فوقها)، أو تستخدم الأنيميشن بتاع الانتقال. ولو عايز تتبلّغ لما الصفحة تختفي أو ترجع استخدم RouteObserver مع RouteAware.
@@CODE
```dart
// pushing
Navigator.pushNamed(context, '/product', arguments: 42);

// on the product page
final id = ModalRoute.of(context)!.settings.arguments as int;

// stop polling when another page covers this one
final isOnTop = ModalRoute.of(context)?.isCurrent ?? false;
```
@@SOURCE
- Medium — Flutter interview questions and answers (KharagEdition) | https://codingwithtashi.medium.com/flutter-interview-question-and-answer-8cb71438eb61

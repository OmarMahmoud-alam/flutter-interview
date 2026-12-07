@@@ rel-01 | junior | build-modes
@@Q
What are Flutter's build modes (debug, profile, release)?
@@QAR
ايه الـ build modes في Flutter (debug وprofile وrelease)؟
@@A
- **Debug** — JIT, hot reload, asserts enabled, DevTools debugging, slow. For development.
- **Profile** — AOT like release, but keeps enough tracing for DevTools performance tooling. **Use it to measure performance.** Not on emulators/simulators.
- **Release** — AOT, asserts removed, optimised and minified, no debugging. What you ship.
@@AR
الـ Debug فيه hot reload وبطيء وللتطوير. الـ Profile زي الـ release بس بيسيب أدوات القياس، وده اللي تقيس فيه الأداء. الـ Release متحسن ومن غير asserts وده اللي بيترفع للستور.
@@SOURCE
- LinkedIn — Top 31 Flutter Interview Questions | https://www.linkedin.com/pulse/top-31-flutter-interview-questions-answers-pros-oraxtech-5ap1f
- thecodexhub/flutter-interview-questions (GitHub) | https://github.com/thecodexhub/flutter-interview-questions

@@@ rel-02 | junior | apk, aab
@@Q
What is the difference between an APK and an Android App Bundle (AAB)?
@@QAR
ايه الفرق بين APK والـ Android App Bundle (AAB)؟
@@A
- **APK** — the installable package. A "fat" APK contains code and resources for every ABI and screen density.
- **AAB** — a publishing format uploaded to Google Play. Play generates **optimised split APKs** per device (only its ABI, density, language), so downloads are much smaller. Required for new apps on Google Play.

Use `flutter build appbundle` for the store, `flutter build apk --split-per-abi` for direct distribution.
@@AR
الـ APK هو الملف اللي بيتسطب وفيه كل الـ ABIs والكثافات. الـ AAB صيغة بترفعها على Google Play وهو بيعمل APK مخصوص لكل جهاز فالتحميل أصغر، وهو المطلوب للتطبيقات الجديدة.
@@SOURCE
- dev.to — Flutter Interview Questions Part 9 | https://dev.to/anurag_dev/flutter-interview-questions-part-9-plugins-cicd-deployment-miscellaneous-advanced-4481

@@@ rel-03 | mid | signing
@@Q
How does code signing work for Android and iOS?
@@QAR
الـ code signing بيشتغل إزاي في Android وiOS؟
@@A
**Android:** create an upload **keystore** (`keytool`), reference it from `android/key.properties` (never commit it), configure `signingConfigs.release` in Gradle. With **Play App Signing**, Google holds the app signing key and you sign uploads with the upload key (recoverable if lost).

**iOS:** an Apple Developer account, a **signing certificate**, an **App ID**, and a **provisioning profile** tying them together (development / ad hoc / App Store). Xcode "Automatically manage signing" handles most of it; CI usually uses `fastlane match` or App Store Connect API keys. Build with `flutter build ipa`.
@@AR
في أندرويد بتعمل keystore وتحط بياناته في key.properties (متترفعش على git) وتظبط Gradle، ومع Play App Signing جوجل بتمسك مفتاح التوقيع. في iOS محتاج حساب مطور وcertificate وApp ID وprovisioning profile، وXcode بيعملهم أوتوماتيك، وفي الـ CI بنستخدم fastlane match.
@@CODE
```properties
# android/key.properties  (add to .gitignore)
storePassword=••••
keyPassword=••••
keyAlias=upload
storeFile=/path/to/upload-keystore.jks
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 9 | https://dev.to/anurag_dev/flutter-interview-questions-part-9-plugins-cicd-deployment-miscellaneous-advanced-4481

@@@ rel-04 | mid | obfuscation, tree-shaking
@@Q
What are tree shaking, obfuscation and `--split-debug-info`?
@@QAR
يعني ايه tree shaking والـ obfuscation و`--split-debug-info`؟
@@A
- **Tree shaking** — the AOT compiler removes code that is never used (also unused icon glyphs with `--tree-shake-icons`), shrinking the binary.
- **Obfuscation** (`--obfuscate`) — renames Dart symbols so reverse engineering is harder. It's not real security.
- **`--split-debug-info=dir`** — moves debug symbols out of the binary (smaller app). Keep the files so you can **symbolicate** crash stack traces (`flutter symbolize`, or upload them to Crashlytics).
@@AR
الـ tree shaking بيشيل الكود اللي مش مستخدم. الـ obfuscate بيغير أسماء الرموز عشان الهندسة العكسية تبقى أصعب بس ده مش أمان حقيقي. الـ split-debug-info بيطلع رموز الـ debug بره التطبيق، واحتفظ بيها عشان تفك الـ stack traces بتاعة الكراشات.
@@CODE
```bash
flutter build appbundle --obfuscate --split-debug-info=build/symbols
flutter symbolize -i crash.txt -d build/symbols/app.android-arm64.symbols
```
@@SOURCE
- thecodexhub/flutter-interview-questions (GitHub) | https://github.com/thecodexhub/flutter-interview-questions

@@@ rel-05 | mid | ota, shorebird
@@Q
How do you ship a hotfix to an app that's already in the store? What is Shorebird?
@@QAR
إزاي تنزّل hotfix لتطبيق موجود على الستور؟ ويعني ايه Shorebird؟
@@A
Normally: fix, bump the version, rebuild, submit for review, and wait for users to update — use **staged rollouts** and a **forced/soft update** prompt (`in_app_update` on Android, a min-version check from your backend / Remote Config).

**Shorebird** provides **code push** for Flutter: it patches the Dart code of a released build over the air, without a store release. Native code and assets changes still need a new store build, and you must respect store policies. Feature flags (Remote Config) can also turn off a broken feature instantly.
@@AR
الطريقة العادية: تصلح وترفع version جديد وتستنى المراجعة، ومعاه staged rollout ورسالة تحديث إجباري من السيرفر. الـ Shorebird بيعمل code push يعني يحدث كود الـ Dart من غير ما ترفع على الستور، بس التغييرات الـ native محتاجة build جديد. وكمان feature flags تقفل ميزة بايظة فوراً.
@@SOURCE
- dev.to — Flutter Interview Questions Part 14 | https://dev.to/anurag_dev/flutter-interview-questions-part-14-flutter-3x-latest-features-rapid-fire-413o
- dev.to — Flutter Interview Questions Part 9 | https://dev.to/anurag_dev/flutter-interview-questions-part-9-plugins-cicd-deployment-miscellaneous-advanced-4481

@@@ rel-06 | mid | ci-cd
@@Q
How would you set up CI/CD for a Flutter app?
@@QAR
إزاي تجهّز CI/CD لتطبيق Flutter؟
@@A
**On every PR:** `flutter pub get` → `dart format --set-exit-if-changed` → `flutter analyze` → `flutter test --coverage` (+ goldens on a fixed OS).

**On main/tags:** build signed artifacts per flavor, upload to testers (Firebase App Distribution, TestFlight, Play internal track), then promote to production.

Tools: **GitHub Actions** (with `subosito/flutter-action`), **Codemagic** (Flutter-focused, handles iOS signing), Bitrise; **Fastlane** for signing, screenshots and store uploads. Keep secrets (keystore, API keys) in the CI secret store, decoded at build time. Cache pub and Gradle/CocoaPods for speed.
@@AR
في كل PR: format وanalyze وtest. على main أو tag: build موقّع لكل flavor ويترفع للتسترز (TestFlight أو Firebase App Distribution) وبعدين production. الأدوات: GitHub Actions أو Codemagic أو Bitrise، وFastlane للتوقيع والرفع. الأسرار تتحط في secrets بتاعة الـ CI.
@@CODE
```yaml
# .github/workflows/ci.yml
name: CI
on: [pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: subosito/flutter-action@v2
        with:
          channel: stable
          cache: true
      - run: flutter pub get
      - run: dart format --set-exit-if-changed .
      - run: flutter analyze
      - run: flutter test --coverage
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 9 | https://dev.to/anurag_dev/flutter-interview-questions-part-9-plugins-cicd-deployment-miscellaneous-advanced-4481
- r/FlutterDev — Flutter interview expectations | https://redlib.hbubli.cc/r/FlutterDev/comments/1gze6k6/flutter_interview_expectations

@@@ rel-07 | junior | package, plugin
@@Q
What is the difference between a Flutter package and a plugin? What is a federated plugin?
@@QAR
ايه الفرق بين الـ package والـ plugin في Flutter؟ ويعني ايه federated plugin؟
@@A
- **Package** — pure Dart code (e.g. `provider`, `equatable`). Works everywhere Dart runs.
- **Plugin** — a package that also contains **platform-specific native code** (Kotlin/Swift/C++/JS) and talks to it through platform channels or FFI (e.g. `camera`, `geolocator`).
- **Federated plugin** — split into an **app-facing package**, a **platform interface** package, and separate **platform implementation** packages (`_android`, `_ios`, `_web`). Others can add support for a new platform without touching the main package.
@@AR
الـ package كود Dart بس. الـ plugin فيه كمان كود native لكل منصة وبيكلمه بالـ channels أو FFI. الـ federated plugin متقسم لـ package للتطبيق وinterface وتنفيذ منفصل لكل منصة، فأي حد يقدر يضيف منصة جديدة.
@@SOURCE
- dev.to — Flutter Interview Questions Part 9 | https://dev.to/anurag_dev/flutter-interview-questions-part-9-plugins-cicd-deployment-miscellaneous-advanced-4481
- LinkedIn — Top 31 Flutter Interview Questions | https://www.linkedin.com/pulse/top-31-flutter-interview-questions-answers-pros-oraxtech-5ap1f

@@@ rel-08 | mid | pubspec, versions
@@Q
How does versioning work in `pubspec.yaml` — caret syntax, `pubspec.lock`, and dependency conflicts?
@@QAR
الـ versioning في `pubspec.yaml` بيشتغل إزاي: الـ caret syntax و`pubspec.lock` والـ dependency conflicts؟
@@A
- `version: 1.4.2+17` — the app's version name `1.4.2` and build number `17` (versionCode / CFBundleVersion).
- `^2.3.0` (caret) means `>=2.3.0 <3.0.0` — any compatible version under semantic versioning (for `0.x`, `^0.4.1` means `<0.5.0`).
- `pubspec.lock` pins exact resolved versions; **commit it for apps** (reproducible builds), not for packages.
- Conflicts ("version solving failed"): upgrade the dependent packages, check `flutter pub deps` / `pub outdated`, and use `dependency_overrides` only as a temporary fix.
- Git/local dependencies: `git:` with `ref`, or `path:` for monorepo packages.
@@AR
الـ version فيها اسم الإصدار ورقم البيلد بعد +. الـ ^ معناها أي نسخة متوافقة لحد الـ major الجاي. الـ pubspec.lock بيثبت النسخ بالظبط، ارفعه في التطبيقات. ولو حصل تعارض حدّث الباكدجات وشوف pub outdated، واستخدم dependency_overrides مؤقتاً بس.
@@CODE
```yaml
version: 1.4.2+17

dependencies:
  dio: ^5.7.0
  core_ui:
    path: ../packages/core_ui
  my_fork:
    git:
      url: https://github.com/me/some_package.git
      ref: fix-null-crash
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 9 | https://dev.to/anurag_dev/flutter-interview-questions-part-9-plugins-cicd-deployment-miscellaneous-advanced-4481

@@@ rel-09 | mid | feature-flags
@@Q
What are feature flags, and how would you use them for A/B testing or gradual rollouts?
@@QAR
يعني ايه feature flags، وإزاي تستخدمها في الـ A/B testing أو النشر التدريجي؟
@@A
A feature flag is a remote switch (Firebase Remote Config, LaunchDarkly, your backend) that turns code paths on or off **without a new release**.

Uses: hide unfinished features, roll out to 5% → 50% → 100%, A/B test two variants and compare analytics, act as a **kill switch** for a broken feature, force a minimum app version. Keep defaults safe for offline use, fetch at startup with a timeout, and remove old flags to avoid dead code.
@@AR
الـ feature flag مفتاح من السيرفر بيشغل أو يقفل ميزة من غير release جديد. بنستخدمه نخبي ميزة لسه مخلصتش، أو ننزلها لنسبة صغيرة من الناس وبعدين نكبر، أو A/B test، أو نقفل ميزة بايظة فوراً. خلي القيم الافتراضية آمنة وامسح الـ flags القديمة.
@@CODE
```dart
final rc = FirebaseRemoteConfig.instance;
await rc.setDefaults({'new_checkout_enabled': false});
await rc.fetchAndActivate().timeout(const Duration(seconds: 3), onTimeout: () => false);

final useNewCheckout = rc.getBool('new_checkout_enabled');
```
@@SOURCE
- debasmitasarkar/flutter_interview_topics (GitHub) | https://github.com/debasmitasarkar/flutter_interview_topics

@@@ rel-10 | junior | store-release
@@Q
What are the steps to publish a Flutter app to Google Play and the App Store?
@@QAR
ايه خطوات نشر تطبيق Flutter على Google Play والـ App Store؟
@@A
**Common:** set app name, icons, bundle ID/application ID, version, privacy policy; test a release build.

**Google Play:** sign with the upload key → `flutter build appbundle` → create the app in Play Console → fill store listing, content rating, data safety form → upload to internal/closed testing → production (staged rollout).

**App Store:** configure signing in Xcode → `flutter build ipa` → upload via Xcode/Transporter → TestFlight testing → fill App Store Connect metadata, screenshots, privacy labels → submit for review.
@@AR
الأول جهز الاسم والأيقونات والـ ID والـ version وسياسة الخصوصية. في جوجل: وقّع وابني appbundle وارفعه على Play Console واملا البيانات وابدأ بـ testing وبعدين production تدريجي. في أبل: ظبط التوقيع وابني ipa وارفعه وجرب على TestFlight واملا البيانات وابعته للمراجعة.
@@SOURCE
- dev.to — Flutter Interview Questions Part 9 | https://dev.to/anurag_dev/flutter-interview-questions-part-9-plugins-cicd-deployment-miscellaneous-advanced-4481
- thecodexhub/flutter-interview-questions (GitHub) | https://github.com/thecodexhub/flutter-interview-questions

@@@ rel-11 | senior | app-size, deferred
@@Q
How do you reduce the app's download size? Your app is 80 MB and the PM wants it under 30 MB — what do you cut, and where does deferred loading (`deferred as`) help?
@@QAR
إزاي تصغّر حجم التطبيق؟ التطبيق 80 MB والـ PM عايزه أقل من 30 MB: هتشيل ايه، وفين الـ deferred loading (`deferred as`) بيفيد؟
@@A
1. **Measure**: `flutter build appbundle --analyze-size` (or `apk`/`ipa`) + DevTools App Size; compare what users actually download (Play Console shows per-device size).
2. Ship **AAB** (per-ABI/density splits) instead of a fat APK — often the biggest win.
3. **Assets**: compress images (WebP), remove unused ones, download large media/fonts/Lottie on demand, subset fonts, tree-shake icons.
4. **Dependencies**: find heavy SDKs (ML models, video, maps, several analytics SDKs) and drop or lazy-load them.
5. `--split-debug-info` + `--obfuscate`, R8 for native code.
6. Set a size budget in CI so it doesn't grow back.

**Deferred loading** (`import ... deferred as reports;` then `await reports.loadLibrary()`) loads a library only when needed:
- **Web** — the strongest case: the code is split into a separate JS/Wasm file, so the first download is smaller and startup faster. Good for rarely used screens (admin, reports).
- **Android** — with **deferred components** + Play Feature Delivery (App Bundle, release builds from the store), parts of the Dart code and assets download only when needed.
- **iOS** — no size gain; everything is in one binary.

Show a loading state while `loadLibrary()` runs and handle errors (it may be a network download).
@@AR
قيس الأول بـ analyze-size. ارفع AAB بدل APK كبير. اضغط الصور وامسح اللي مش مستخدم ونزّل الميديا التقيلة وقت الحاجة. دوّر على الـ SDKs التقيلة وشيلها أو حمّلها lazy. استخدم split-debug-info وobfuscate، وحط حد للحجم في الـ CI. الـ deferred import بيحمّل المكتبة بس لما تطلبها: على الويب ده أقوى حاجة لأن الكود بيتقسم لملف لوحده، وعلى Android محتاج deferred components مع Play Feature Delivery، وعلى iOS مفيش توفير. واعرض loading وامسك الـ errors.
@@CODE
```dart
import 'reports_page.dart' deferred as reports;

class ReportsLoader extends StatelessWidget {
  const ReportsLoader({super.key});

  @override
  Widget build(BuildContext context) => FutureBuilder(
        future: _load,
        builder: (context, snap) => switch (snap.connectionState) {
          ConnectionState.done when !snap.hasError => reports.ReportsPage(),
          ConnectionState.done => const Text('Failed to load'),
          _ => const Center(child: CircularProgressIndicator()),
        },
      );

  static final Future<void> _load = reports.loadLibrary();
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ rel-12 | mid | ffi, native
@@Q
When would you use Dart FFI instead of a MethodChannel?
@@QAR
امتى تستخدم Dart FFI بدل MethodChannel؟
@@A
- **FFI** (`dart:ffi`) calls **C/C++ (or Rust via C ABI)** functions directly and **synchronously** in the same process — no message serialisation. Best for performance-critical native libraries: image/audio processing, crypto, SQLite, a shared C++ core. `ffigen` generates bindings.
- **MethodChannel** talks to **platform APIs** written in Kotlin/Swift (camera, Bluetooth, system settings). It's async and serialises messages, so it's slower for heavy, chatty calls.

Rule: platform SDK → channel (or Pigeon); portable native library → FFI.
@@AR
الـ FFI بيكلم دوال C أو C++ مباشرة وبشكل sync ومن غير serialization، مناسب للمكتبات التقيلة زي معالجة الصور أو التشفير. الـ MethodChannel بيكلم APIs المنصة بـ Kotlin أو Swift زي الكاميرا والبلوتوث، وهو async وأبطأ في النداءات الكتير.
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h
- debasmitasarkar/flutter_interview_topics (GitHub) | https://github.com/debasmitasarkar/flutter_interview_topics

@@@ rel-13 | mid | background
@@Q
How do you run background tasks in Flutter?
@@QAR
إزاي تشغّل background tasks في Flutter؟
@@A
Dart code stops when the OS suspends the app, so use OS schedulers:
- **workmanager** — periodic/one-off tasks via Android WorkManager and iOS BGTaskScheduler (iOS decides when, minimum ~15 min, not guaranteed).
- **Foreground services** (Android) for long-running visible work (navigation, music, tracking) with a persistent notification.
- **Push notifications** (data messages) to wake the app for sync.
- **background_fetch**, location background modes, `flutter_background_service`.

Keep tasks short, idempotent, and respect battery/platform limits.
@@AR
الـ Dart بيقف لما النظام يعلق التطبيق، فبنستخدم أدوات النظام: workmanager للمهام الدورية (iOS هو اللي بيقرر الوقت)، وforeground service في أندرويد للشغل الطويل مع إشعار، وpush notifications عشان تصحي التطبيق يعمل sync. خلي المهام قصيرة.
@@SOURCE
- debasmitasarkar/flutter_interview_topics (GitHub) | https://github.com/debasmitasarkar/flutter_interview_topics
- dev.to — Flutter Interview Questions Part 9 | https://dev.to/anurag_dev/flutter-interview-questions-part-9-plugins-cicd-deployment-miscellaneous-advanced-4481

@@@ rel-15 | junior | build, gradle, tooling
@@Q
Why is the first `flutter run` so slow? (Gradle, Xcode, CocoaPods)
@@QAR
ليه أول `flutter run` بيبقى بطيء أوي؟ (Gradle وXcode وCocoaPods)
@@A
The first run builds a full native app from scratch:
- **Android**: the Gradle daemon starts, Gradle (and the Android Gradle Plugin) **downloads all dependencies**, compiles the Kotlin/Java code of your app and every plugin, then packages and installs the APK.
- **iOS**: `pod install` resolves and downloads the CocoaPods dependencies, then Xcode compiles every pod and the Runner app.
- **Flutter** may download engine artifacts for the target platform, and compiles your Dart code.

Later runs are much faster because Gradle/Xcode build **incrementally** and reuse caches, and after the app is running, **hot reload** updates Dart code in about a second without a native rebuild.

Ways to keep it fast:
- Avoid running `flutter clean` unless you need it: it throws away all those caches.
- Give Gradle enough memory (`org.gradle.jvmargs` in `gradle.properties`) and keep the daemon running.
- Run `flutter precache` once for the platforms you use.
- In CI, cache `~/.gradle`, `~/.pub-cache` and the CocoaPods cache.
@@AR
أول تشغيل بيبني تطبيق native كامل من الصفر: على Android الـ Gradle بينزّل كل الـ dependencies ويعمل compile لكود التطبيق وكل الـ plugins، وعلى iOS بيعمل pod install ويعمل compile لكل الـ pods. المرات اللي بعدها أسرع لأن البناء incremental وفيه cache، والـ hot reload مش محتاج يبني native خالص. فمتعملش flutter clean غير لو محتاج، وادّي Gradle رام كفاية.
@@SOURCE
- Medium — Flutter interview questions and answers (KharagEdition) | https://codingwithtashi.medium.com/flutter-interview-question-and-answer-8cb71438eb61

@@@ rel-16 | senior | plugins, packages, pub
@@Q
Have you built a plugin or package? Walk through your approach.
@@QAR
عملت plugin أو package قبل كده؟ اشرح طريقتك.
@@A
A strong answer goes through the steps in order:

1. **Choose the type**: a pure Dart **package** (no native code), a **plugin** (Dart API + Android/iOS/web code), or an **FFI plugin** (calls C/C++/Rust code). Create it with `flutter create --template=package|plugin|plugin_ffi`.
2. **Design the Dart API first**: small, typed, documented, with clear errors (e.g. map native errors to your own exception types).
3. **Structure**: for multi-platform plugins use the **federated** layout: an app-facing package, a `*_platform_interface` package (an abstract class that extends `PlatformInterface`), and one package per platform implementation. Others can then add a platform without touching your code.
4. **Communication**: use **Pigeon** to generate type-safe channel code instead of hand-written `MethodChannel` strings; use an `EventChannel` for streams.
5. **Testing**: Dart unit tests with a fake platform interface, native unit tests (JUnit/XCTest), and integration tests in the `example/` app on real devices.
6. **Publishing**: a README with setup steps (permissions, `Info.plist`/`AndroidManifest` changes), a CHANGELOG, semantic versioning, `dart pub publish --dry-run`, and good **pub points** (analysis, docs, platform support).

Mention a real problem you solved (e.g. lifecycle on Android, threading on iOS) if you have one.
@@AR
اشرح الخطوات بالترتيب: تختار نوعه (package بـ Dart بس، أو plugin فيه native، أو FFI)، وتصمم الـ Dart API الأول، وتستخدم الشكل الـ federated (app-facing وplatform_interface وimplementation لكل منصة)، وتستخدم Pigeon بدل strings الـ MethodChannel، وتعمل تستات Dart وnative وintegration في الـ example app، وبعدين تنشره بـ README وCHANGELOG وsemver.
@@CODE
```dart
// my_plugin_platform_interface
abstract class BatteryPlatform extends PlatformInterface {
  BatteryPlatform() : super(token: _token);
  static final Object _token = Object();

  static BatteryPlatform _instance = MethodChannelBattery();
  static BatteryPlatform get instance => _instance;
  static set instance(BatteryPlatform impl) {
    PlatformInterface.verifyToken(impl, _token);
    _instance = impl;
  }

  Future<int> batteryLevel();
}

// app-facing package
class Battery {
  Future<int> get level => BatteryPlatform.instance.batteryLevel();
}
```
@@SOURCE
- Medium — Hardest Flutter Interview Questions (Asked in YC-Backed Startups) | https://medium.com/@flutter-interview/hardest-flutter-interview-questions-asked-in-yc-backed-startups-2ae5ccfa786c

@@@ rel-17 | senior | dependencies, plugins
@@Q
Have you had to patch or fork a third-party plugin? What did you do?
@@QAR
اضطريت تعدّل أو تعمل fork لـ plugin مش بتاعك؟ عملت ايه؟
@@A
Plugins break: a new Android Gradle Plugin or Xcode version, a crash on a specific device, an abandoned package. A mature process:

1. **Check upstream first**: newer versions, open issues and pull requests. Often someone has already fixed it.
2. **Reproduce and isolate** the bug in the plugin's `example/` app.
3. **Fork and fix**, then point your app at the fork with a **git dependency pinned to a commit** (not a moving branch), so builds stay reproducible.
4. If another package depends on the plugin too, use **`dependency_overrides`** so the whole app uses your fixed version, and add a comment explaining why.
5. **Open a pull request upstream** and track it; remove the fork as soon as an official release includes the fix.
6. For **abandoned** plugins: consider a maintained community fork, replacing it, or owning the code (moving it into your repo as a local package), and weigh the maintenance cost.

Risks to mention: forks drift from upstream, you miss security fixes, and overrides can hide version conflicts.
@@AR
الأول دوّر upstream: يمكن فيه نسخة أحدث أو PR فيه الحل. لو مفيش، كرر المشكلة في الـ example app، واعمل fork وصلّح، واربط التطبيق بالـ fork عن طريق git dependency على commit ثابت، واستخدم dependency_overrides لو باكدج تانية معتمدة عليه. وابعت PR للمشروع الأصلي وشيل الـ fork أول ما الإصلاح ينزل رسمي. ولو الباكدج مهجورة فكّر تبدّلها أو تمسك الكود بنفسك.
@@CODE
```yaml
dependencies:
  some_plugin:
    git:
      url: https://github.com/my-org/some_plugin.git
      ref: 3f2c1a9   # pinned commit with our fix
      path: packages/some_plugin

dependency_overrides:
  # used by another package too; remove when upstream 2.4.1 is released
  some_plugin:
    git:
      url: https://github.com/my-org/some_plugin.git
      ref: 3f2c1a9
      path: packages/some_plugin
```
@@SOURCE
- KORE1 — Mobile Developer Interview Questions | https://www.kore1.com/mobile-developer-interview-questions/

@@@ nat-01 | junior | platform, adaptive
@@Q
How do you write platform-specific code in Dart? What's the difference between `Platform.isIOS`, `defaultTargetPlatform` and `kIsWeb`?
@@QAR
بتكتب كود مختلف لكل platform في Dart إزاي؟ وايه الفرق بين `Platform.isIOS` و `defaultTargetPlatform` و `kIsWeb`؟
@@A
- **`Platform.isIOS` / `isAndroid`** (from `dart:io`) — the real operating system the code runs on. **Throws on the web**, because `dart:io` isn't available there.
- **`kIsWeb`** (from `foundation.dart`) — a compile-time constant, `true` when compiled for the web. Check it **before** touching `Platform`.
- **`defaultTargetPlatform`** (or `Theme.of(context).platform`) — the platform the **UI should look and behave like**. It works on the web too, and you can override it in tests or with `debugDefaultTargetPlatformOverride`. Prefer it for UI decisions (Cupertino vs Material look, scroll physics).

Rules of thumb:
- UI behaviour → `Theme.of(context).platform` / adaptive widgets (`Switch.adaptive`, `CircularProgressIndicator.adaptive`, `showAdaptiveDialog`).
- Native capability (file paths, a plugin only on Android) → `!kIsWeb && Platform.isAndroid`.
- Bigger differences → separate implementations behind one interface, chosen at startup, or **conditional imports** (`import 'x_stub.dart' if (dart.library.io) 'x_io.dart';`) so web builds don't import `dart:io`.
@@AR
الـ Platform.isIOS بيقولك الـ OS الحقيقي، وبيضرب error على الويب لأن dart:io مش موجودة هناك. الـ kIsWeb ثابت وقت الـ compile بيقولك إنك على الويب، فاتشيك عليه الأول. والـ defaultTargetPlatform أو Theme.of(context).platform بيقولك الـ UI المفروض يبان ويتصرف زي مين، وبيشتغل على الويب، وتقدر تغيره في الاختبارات، فاستخدمه لقرارات الشكل. يعني: الشكل والسلوك بالـ Theme والـ adaptive widgets، والإمكانيات الـ native بـ kIsWeb وبعدين Platform، ولو الفرق كبير اعمل implementation لكل منصة ورا interface واحدة أو conditional imports.
@@CODE
```dart
import 'package:flutter/foundation.dart';
import 'dart:io' show Platform; // fine on mobile/desktop; guard with kIsWeb

bool get supportsBiometrics => !kIsWeb && (Platform.isIOS || Platform.isAndroid);

Widget backIcon(BuildContext context) =>
    switch (Theme.of(context).platform) {
      TargetPlatform.iOS || TargetPlatform.macOS => const Icon(Icons.arrow_back_ios_new),
      _ => const Icon(Icons.arrow_back),
    };
```
@@FOLLOW
- How do you test the iOS look of a widget while running tests on Linux CI?
- When would you use conditional imports instead of an `if`?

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

@@@ nat-02 | mid | interop, pigeon, ffi, decision
@@Q
You need to call native code. When do you use platform channels, Pigeon, or direct interop with FFI (FFIgen / JNIgen)?
@@QAR
محتاج تكلم كود native. إمتى تستخدم platform channels، وإمتى Pigeon، وإمتى interop مباشر بـ FFI (FFIgen / JNIgen)؟
@@A
Flutter's docs describe two directions:
- **Top-down — Pigeon.** You write the API once as a Dart schema; Pigeon generates **type-safe** Dart + Kotlin/Java + Swift/Obj-C (and C++) code. Messages go over platform channels (asynchronous). This is the recommended default for plugins and app ↔ native features: no string method names, no manual map casting.
- **Bottom-up — direct bindings.** Generate Dart bindings from the existing native API and call it **directly**: **FFIgen** for C (and Objective-C) headers, **JNIgen** for Java/Kotlin classes, `swiftgen` (experimental) for Swift. With `dart:ffi` calls can be **synchronous** and pass large data without copying through a codec, but you manage memory and threading yourself.
- **Raw platform channels** (`MethodChannel`, `EventChannel`) — still fine for a couple of simple calls, or when you need the Flutter plugin APIs (activity, lifecycle) in hand-written code. They're stringly typed, so they break silently.

How to choose:
| Need | Pick |
|---|---|
| A few async calls to a native SDK | Pigeon (or a quick MethodChannel) |
| Native events/streams (sensor, SDK callbacks) | Pigeon event channels / `EventChannel` |
| A C/C++/Rust library (image processing, crypto, SQLite) | FFI + FFIgen in an FFI package with build hooks |
| Many calls, synchronous results or big buffers | FFI / JNIgen |
| Large Android/iOS API surface you don't want to wrap by hand | JNIgen / FFIgen |

Decide early: moving between Pigeon and FFIgen/JNIgen later isn't trivial, because the glue code lives in different languages.
@@AR
فيه اتجاهين: من فوق لتحت بـ Pigeon، بتكتب الـ API مرة واحدة كـ schema في Dart، وهو يولّد كود type-safe لـ Dart و Kotlin و Swift، والرسايل بتعدي على platform channels بشكل async، وده الاختيار الافتراضي للـ plugins. ومن تحت لفوق بالـ bindings المباشرة: FFIgen لـ C و Objective-C، و JNIgen لـ Java و Kotlin، وبتنادي الكود مباشرة، وممكن sync ومن غير نسخ البيانات الكبيرة، بس انت المسئول عن الميموري والـ threads. والـ MethodChannel العادي لسه ينفع لكام call بسيطين، بس أسماء الميثودز strings فبتبوظ من غير ما تحس. يعني: كام call async لـ SDK استخدم Pigeon، و library مكتوبة بـ C أو Rust استخدم FFI، وكلام كتير أو sync أو بيانات كبيرة استخدم FFI أو JNIgen. وقرر بدري لأن التحويل بينهم بعدين مش سهل.
@@FOLLOW
- Why can a `dart:ffi` call be synchronous while a platform channel call can't?
- What happens to your Pigeon code if you rename a method on one side only?
@@SOURCE
- Flutter docs — Native interop | https://docs.flutter.dev/interop
- dev.to — Flutter Interview Questions Part 6: Platform Channels & Internals | https://dev.to/anurag_dev/flutter-interview-questions-part-6-advanced-flutter-platform-channels-internals-keys--432l

@@@ nat-03 | mid | pigeon, codegen
@@Q
Show how you'd use Pigeon to expose a native API to Dart. What does it generate, and what problems does it solve?
@@QAR
وريني إزاي تستخدم Pigeon عشان توصّل API native لـ Dart. بيولّد ايه، وبيحل أنهي مشاكل؟
@@A
You describe the API in a Dart file (outside `lib/`, e.g. `pigeons/battery.dart`) and run `dart run pigeon --input pigeons/battery.dart`:
- **`@HostApi()`** — Dart calls native (Dart → Kotlin/Swift).
- **`@FlutterApi()`** — native calls Dart (e.g. an SDK callback).
- Data classes become real classes on both sides; `@async` marks native methods that complete later.

Pigeon generates:
- A Dart class you call like normal code (`await BatteryApi().getBattery()`).
- A Kotlin interface / Swift protocol you **implement**, plus a `setUp(...)` function to register it.
- All the encoding/decoding over a `BasicMessageChannel` with a generated codec.

What it fixes compared to a hand-written `MethodChannel`:
- No string method names or argument keys to mistype.
- No `as Map<Object?, Object?>` casting; nullability is declared once.
- A compile error on the native side if the API changes and the implementation doesn't.
- Errors are passed as `PlatformException` with a code and details, consistently.

Pigeon calls are still **asynchronous messages**, so they're not for thousands of calls per frame; use FFI for that.
@@AR
بتوصف الـ API في ملف Dart برّه lib وتشغل pigeon. الـ HostApi معناها Dart بيكلم الـ native، والـ FlutterApi معناها الـ native بيكلم Dart زي callback من SDK، والـ data classes بتبقى classes حقيقية في الناحيتين. هو بيولّد class في Dart تناديها عادي، و interface في Kotlin أو protocol في Swift انت تعمله implement وتسجله بـ setUp، وكل الـ encoding. وبيحل مشاكل الـ MethodChannel: مفيش أسماء strings تغلط فيها، ومفيش casting للـ maps، والـ nullability متعرفة مرة واحدة، ولو غيرت الـ API والـ native مش متحدّث هيطلع compile error. بس هو لسه رسايل async، فمش لآلاف الـ calls في الفريم، ده شغل FFI.
@@CODE
```dart
// pigeons/battery.dart  →  dart run pigeon --input pigeons/battery.dart
import 'package:pigeon/pigeon.dart';

@ConfigurePigeon(PigeonOptions(
  dartOut: 'lib/src/battery.g.dart',
  kotlinOut: 'android/app/src/main/kotlin/com/example/Battery.g.kt',
  swiftOut: 'ios/Runner/Battery.g.swift',
))
class BatteryInfo {
  BatteryInfo({required this.level, required this.isCharging});
  int level;
  bool isCharging;
}

@HostApi()
abstract class BatteryApi {
  @async
  BatteryInfo getBattery();
}

// Kotlin side (you write this):
// class BatteryApiImpl(private val context: Context) : BatteryApi {
//   override fun getBattery(callback: (Result<BatteryInfo>) -> Unit) { ... }
// }
// BatteryApi.setUp(flutterEngine.dartExecutor.binaryMessenger, BatteryApiImpl(this))
```
@@FOLLOW
- How would you send a stream of updates from native to Dart with Pigeon?
- Where do you register the implementation in a plugin vs in an app?
@@SOURCE
- Flutter docs — Native interop | https://docs.flutter.dev/interop

@@@ nat-04 | mid | ffi, memory
@@Q
How do you call a C function from Dart with `dart:ffi`? How is memory managed across the boundary?
@@QAR
بتنادي function مكتوبة بـ C من Dart إزاي بـ `dart:ffi`؟ والميموري بتتدار إزاي بين الناحيتين؟
@@A
**Binding a function**
- Modern way: annotate an `external` function with `@Native<...>()`; it's resolved against a native code asset bundled by build hooks (what the `package_ffi` template and FFIgen generate).
- Older/manual way: `DynamicLibrary.open('libfoo.so')` then `lookupFunction<NativeSig, DartSig>('add')`.
- The native signature uses FFI types (`Int32`, `Double`, `Pointer<Utf8>`), the Dart signature uses Dart types (`int`, `double`).

**Memory**
- Dart's garbage collector **doesn't know about native memory**. Anything you allocate with `malloc`/`calloc` (from `package:ffi`) must be freed with `free`.
- Easiest: `using((arena) { ... })` — everything allocated from the arena is freed at the end of the block, even on exceptions.
- Strings: `'hi'.toNativeUtf8(allocator: arena)` → `Pointer<Utf8>`; back with `.toDartString()`.
- Memory **returned by the C library** must be freed by the library's own free function (it may use a different allocator).
- For native objects that live as long as a Dart object, attach a **`NativeFinalizer`** so the native free function runs when the Dart object is collected; the `Finalizable` marker keeps it alive during calls.

**Threading**: FFI calls run **synchronously on the calling isolate's thread**. A slow C call on the main isolate freezes the UI — run it in `Isolate.run`. Native callbacks from other threads must use `NativeCallable.listener` (async), not `Pointer.fromFunction`.
@@AR
بتعرّف function بـ @Native و external، وده اللي الـ package_ffi و FFIgen بيولدوه، أو الطريقة القديمة DynamicLibrary.open و lookupFunction. الـ signature بتاعة الـ native بأنواع FFI زي Int32، وبتاعة Dart بأنواع Dart. الميموري: الـ garbage collector مش شايف الميموري الـ native، فأي حاجة حجزتها بـ malloc لازم تعملها free، وأسهل حاجة using مع arena اللي بتفضي كل حاجة في الآخر حتى لو حصل exception. والـ strings بـ toNativeUtf8 و toDartString. ولو المكتبة رجعتلك ميموري افضيها بالـ function بتاعتها هي. ولو object native عايش قد object في Dart استخدم NativeFinalizer. وخد بالك إن نداء FFI بيشتغل sync على نفس الـ thread، فلو بطيء على الـ main isolate هيهنج الـ UI، فشغله في Isolate.run، والـ callbacks من threads تانية بـ NativeCallable.listener.
@@CODE
```dart
import 'dart:ffi';
import 'package:ffi/ffi.dart';

// C: int32_t word_count(const char* text);
@Native<Int32 Function(Pointer<Utf8>)>(symbol: 'word_count')
external int _wordCount(Pointer<Utf8> text);

int wordCount(String text) => using((arena) {
      final ptr = text.toNativeUtf8(allocator: arena); // freed when the block ends
      return _wordCount(ptr);
    });

// Heavy native work: keep it off the UI isolate
Future<int> wordCountAsync(String text) => Isolate.run(() => wordCount(text));
```
@@FOLLOW
- What happens if you forget to free a pointer allocated with `malloc`?
- Why can't you call a Dart closure from a native background thread with `Pointer.fromFunction`?
@@SOURCE
- Flutter docs — Bind to native code using FFI | https://docs.flutter.dev/interop/bind-native-code

@@@ nat-05 | senior | build-hooks, native-assets, ffigen
@@Q
What are Dart build hooks (formerly "native assets"), and how does a `package_ffi` package ship native code?
@@QAR
يعني ايه build hooks في Dart (اللي كان اسمها "native assets")، وإزاي package من نوع `package_ffi` بيشحن كود native؟
@@A
Before hooks, a plugin that bundled C code needed a CMakeLists for Android, a podspec for iOS, more files for desktop, and manual `DynamicLibrary.open` with per-platform paths.

**Build hooks** let a package compile or download its native code **from Dart**, for whatever target is being built:
- `hook/build.dart` runs automatically during `flutter build` / `flutter run` / `dart test`. It receives the target OS/architecture and uses helpers like `package:native_toolchain_c` (`CBuilder.library(...)`) to compile `src/*.c`, or it can download prebuilt binaries.
- It reports the result as a **code asset**; Flutter bundles it into the app correctly for each platform.
- Dart code binds with `@Native` external functions that are **resolved against that asset at runtime** — no manual `dlopen`, no per-platform paths.

Since Flutter 3.38 the docs recommend `flutter create --template=package_ffi my_lib` for binding native code. The template contains:
- `src/my_lib.c` / `.h` — the native code
- `hook/build.dart` — compiles it
- `ffigen.yaml` → `lib/my_lib_bindings_generated.dart` — bindings generated by **FFIgen** from the header
- `lib/my_lib.dart` — the public Dart API wrapping the bindings

Use the `plugin` template instead when you also need the Flutter plugin APIs (Activity, lifecycle) or Android dependencies like Google Play services.

Practical notes: keep the C API `extern "C"` and small, wrap the generated bindings in an idiomatic Dart API, and run heavy calls off the UI isolate.
@@AR
زمان الـ plugin اللي فيه كود C كان محتاج CMakeLists لأندرويد و podspec لـ iOS وملفات تانية للديسكتوب، وكنت بتعمل DynamicLibrary.open بمسار مختلف لكل منصة. الـ build hooks بتخلي الباكدج يعمل compile للكود الـ native أو ينزّله من Dart نفسه: ملف hook/build.dart بيشتغل لوحده وقت الـ build، بياخد المنصة والمعمارية ويعمل compile للـ C بـ native_toolchain_c، ويرجع code asset، و Flutter يحطه في التطبيق صح لكل منصة، والكود في Dart بيستخدم @Native وبيتربط بيه وقت التشغيل. من Flutter 3.38 الـ docs بتنصح بـ template اسمه package_ffi، وفيه الكود الـ C، والـ hook، وملف ffigen.yaml اللي بيولد الـ bindings، و API في Dart يلف عليهم. ولو محتاج Activity أو lifecycle استخدم template الـ plugin.
@@CODE
```dart
// hook/build.dart (from the package_ffi template, simplified)
import 'package:hooks/hooks.dart';
import 'package:native_toolchain_c/native_toolchain_c.dart';

void main(List<String> args) async {
  await build(args, (input, output) async {
    final packageName = input.packageName;
    final builder = CBuilder.library(
      name: packageName,
      assetName: '${packageName}_bindings_generated.dart',
      sources: ['src/$packageName.c'],
    );
    await builder.run(input: input, output: output);
  });
}
```
@@FOLLOW
- How would you ship a closed-source prebuilt `.so` / `.dylib` with a build hook?
- What does FFIgen need as input, and what do you commit to git?
@@SOURCE
- Flutter docs — Bind to native code using FFI | https://docs.flutter.dev/interop/bind-native-code
- Dart docs — Hooks | https://dart.dev/tools/hooks

@@@ nat-06 | senior | jnigen, ffigen, objective-c
@@Q
What are JNIgen and FFIgen for Objective-C/Swift, and why would you call platform APIs directly instead of writing a plugin?
@@QAR
يعني ايه JNIgen و FFIgen لـ Objective-C/Swift، وليه ممكن تنادي APIs المنصة مباشرة بدل ما تكتب plugin؟
@@A
- **JNIgen** reads Java/Kotlin classes (from the Android SDK, an `.aar`, or your own code) and generates Dart classes that call them through **JNI**. You call e.g. Android's `PowerManager` from Dart without writing Kotlin.
- **FFIgen** reads C and **Objective-C** headers (Apple frameworks too) and generates Dart bindings. Swift APIs need Objective-C–compatible annotations (`@objc`), or the experimental `swiftgen`.

**Why direct calls**
- No hand-written native glue or message protocol to keep in sync; a large native API becomes usable from Dart by configuration.
- Calls can be **synchronous** and fast: no message encoding, no hop to the platform thread.
- One language (Dart) for the feature logic.

**Costs you must mention**
- **Threading**: you call native APIs from the Dart isolate's thread. Many Android UI APIs must run on the main/UI thread and iOS UIKit on the main thread. Callbacks may arrive on other threads, so use `NativeCallable.listener` or the helpers the generators provide.
- **Memory / lifetimes**: Java objects are held by JNI references; release them (`release()` / arenas) or you leak. Objective-C objects are reference-counted; the generated wrappers handle most of it, but long-lived objects need care.
- Generated APIs are low-level; wrap them in a small idiomatic Dart API.
- Maturity: check the current status of each generator for your Flutter version; Pigeon over platform channels is still the safest default for plugins.
@@AR
الـ JNIgen بيقرا classes الـ Java أو Kotlin، سواء من الـ Android SDK أو مكتبة، ويولد classes في Dart بتناديها عن طريق JNI، فتقدر تنادي مثلاً PowerManager من Dart من غير ما تكتب Kotlin. والـ FFIgen بيقرا headers الـ C و Objective-C ومنها frameworks أبل، و Swift محتاجة @objc أو swiftgen اللي لسه تجريبي. الفايدة: مفيش كود native ولا بروتوكول رسايل تحافظ عليه، والنداء ممكن يبقى sync وسريع، والـ logic كله بلغة واحدة. التكلفة: الـ threads، لأن حاجات كتير في UI أندرويد و UIKit لازم تتنادي من الـ main thread، والـ callbacks ممكن تيجي من thread تاني. والميموري: الـ references بتاعة Java لازم تتحرر وإلا leak. والـ API المولد low-level فلفه في API بسيط. و Pigeon لسه الاختيار الآمن للـ plugins.
@@FOLLOW
- A JNIgen call must run on Android's main thread. How do you make sure it does?
- How do you avoid leaking Java objects inside a loop?
@@SOURCE
- Flutter docs — Native interop | https://docs.flutter.dev/interop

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

@@@ nat-07 | senior | threading, platform-channels, isolates
@@Q
On which thread do platform channel handlers run? How do you avoid blocking the UI, and can you use a channel from a background isolate?
@@QAR
الـ handlers بتاعة الـ platform channels بتشتغل على أنهي thread؟ وإزاي تتجنب إنك توقف الـ UI، وينفع تستخدم channel من background isolate؟
@@A
**Native side**
- By default channel handlers run on the platform's **main thread** (Android main looper, iOS main queue). A slow handler (reading a big file, a network call) blocks the native UI and can cause ANRs.
- Options: do the work on a background thread yourself (Kotlin coroutines / executors, `DispatchQueue.global()`), then reply; or create the channel with a **background task queue** (`binaryMessenger.makeBackgroundTaskQueue()` on Android and iOS) so the handler itself runs off the main thread.
- Calling **from native into Dart** (`invokeMethod` on the native side) must happen on the main thread: hop back with `Handler(Looper.getMainLooper()).post { }` / `DispatchQueue.main.async { }`.

**Dart side**
- `invokeMethod` is async; it doesn't block the Dart UI thread, but the reply is decoded on the root isolate. Huge payloads (megabytes of data) cost time to encode/decode — send a file path instead of bytes.
- **Background isolates** can use platform channels since Flutter 3.7: pass `RootIsolateToken.instance!` to the isolate and call `BackgroundIsolateBinaryMessenger.ensureInitialized(token)` before using plugins there. Only channels that send messages *from* Dart work this way; handlers that native code calls into still live on the root isolate.
@@AR
في الناحية الـ native، الـ handlers بتشتغل افتراضياً على الـ main thread، فلو handler بطيء زي قراية ملف كبير هيوقف الـ UI الـ native ويعمل ANR. الحل: اعمل الشغل على background thread بالـ coroutines أو DispatchQueue.global وبعدين رد، أو اعمل الـ channel بـ background task queue عشان الـ handler نفسه يشتغل برّه الـ main thread. ولما الـ native يكلم Dart لازم يبقى من الـ main thread، فارجع له بـ Handler أو DispatchQueue.main. في ناحية Dart: invokeMethod مش بيوقف الـ UI، بس البيانات الضخمة بتاخد وقت encoding، فابعت مسار الملف بدل البايتات. ومن Flutter 3.7 تقدر تستخدم channels من background isolate: تبعت RootIsolateToken وتعمل BackgroundIsolateBinaryMessenger.ensureInitialized قبل ما تستخدم الـ plugins.
@@CODE
```dart
Future<void> processInBackground() async {
  final token = RootIsolateToken.instance!; // must be read on the root isolate
  await Isolate.run(() async {
    BackgroundIsolateBinaryMessenger.ensureInitialized(token);
    final dir = await getApplicationDocumentsDirectory(); // plugin call from a background isolate
    // ...heavy work with files in dir
  });
}
```
@@FOLLOW
- A native SDK delivers callbacks on a random background thread. How do you forward them to Dart safely?
- Why is sending a file path better than sending 20 MB of bytes over a channel?
@@SOURCE
- Flutter docs — Writing custom platform-specific code | https://docs.flutter.dev/platform-integration/platform-channels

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

@@@ nat-08 | mid | plugins, federated
@@Q
How is a Flutter plugin structured, and what is a federated plugin?
@@QAR
الـ Flutter plugin بيبقى متقسم إزاي، ويعني ايه federated plugin؟
@@A
**A plugin** = a Dart API + native implementations, created with `flutter create --template=plugin --platforms=android,ios`. The native class implements `FlutterPlugin` (`onAttachedToEngine` / `onDetachedFromEngine`) and, if it needs an Activity (permissions, launching intents), `ActivityAware`. The `pubspec.yaml` `flutter: plugin: platforms:` section tells Flutter which class to register.

**Federated plugin** — one plugin split into several packages:
- **App-facing package** (`url_launcher`): the API apps depend on.
- **Platform interface** (`url_launcher_platform_interface`): an abstract class (extends `PlatformInterface`) that every implementation must extend, plus the default instance.
- **Platform implementations** (`url_launcher_android`, `url_launcher_ios`, `url_launcher_web`, …): each registers itself as the instance for its platform.
- The app-facing package can **endorse** implementations (`default_package` in its pubspec) so apps get them automatically.

Why: each platform can be maintained by a different team, a third party can add a new platform (Linux, Windows) without touching the original, and platforms are versioned independently. Changing the interface is the part to handle carefully: prefer adding methods with default implementations over breaking changes.

Testing: the platform interface makes it easy to inject a fake implementation in Dart tests (`UrlLauncherPlatform.instance = FakeLauncher()`).
@@AR
الـ plugin عبارة عن API في Dart و implementations native، وبتعمله بـ template الـ plugin. الـ class الـ native بيعمل implement لـ FlutterPlugin، ولو محتاج Activity زي الـ permissions يعمل ActivityAware، والـ pubspec بيقول لـ Flutter يسجل أنهي class. والـ federated plugin معناه إن الـ plugin متقسم لكذا package: package للتطبيقات تستخدمه، و platform interface فيها abstract class لازم كل implementation تورث منها، و package لكل منصة بيسجل نفسه، والـ package الأساسي ممكن يعمل endorse للـ implementations فتنزل لوحدها. الفايدة: كل منصة ممكن فريق مختلف يمسكها، وأي حد يقدر يضيف منصة جديدة من غير ما يلمس الأصلي، وكل منصة ليها versions لوحدها. وخد بالك من تغيير الـ interface، وفي الاختبارات تقدر تحط fake بسهولة.
@@FOLLOW
- Why does the platform interface use `PlatformInterface.verifyToken` instead of a plain abstract class?
- How do you add a breaking method to the platform interface without breaking other implementations?
@@SOURCE
- Flutter docs — Developing packages & plugins | https://docs.flutter.dev/packages-and-plugins/developing-packages
- dev.to — Flutter Interview Questions Part 9: Plugins, CI/CD & Deployment | https://dev.to/anurag_dev/flutter-interview-questions-part-9-plugins-cicd-deployment-miscellaneous-advanced-4481

@@@ nat-09 | mid | native-sdk, integration
@@Q
You must integrate a native Android/iOS SDK (e.g. a payment or KYC SDK) that has no Flutter plugin. How do you do it?
@@QAR
لازم تدمج SDK native لأندرويد و iOS (زي SDK دفع أو KYC) ملوش Flutter plugin. هتعمل كده إزاي؟
@@A
1. **Read the SDK first**: minimum OS versions, how it's distributed (Gradle/Maven, Swift Package Manager, CocoaPods), whether it shows **its own native screens**, needs an `Activity`/`UIViewController`, permissions, or callbacks from other threads.
2. **Design a small Dart API** for what the app needs, not the whole SDK: e.g. `Future<KycResult> startVerification(String sessionToken)`. Model results and errors as types (`success`, `cancelled`, `failed(code)`).
3. **Pick the bridge**: usually **Pigeon** (type-safe, async — fits "start a flow, get a result later"); `EventChannel`/Pigeon streams for progress; JNIgen/FFIgen if you need many direct calls.
4. **Native implementation**
   - Put it in a local **plugin package** (`flutter create --template=plugin`) rather than inside `MainActivity`/`AppDelegate`, so it's reusable and testable.
   - Android: implement `ActivityAware` to get the Activity, use the **Activity Result API** if the SDK returns a result; handle configuration changes.
   - iOS: present the SDK's view controller from the root/top view controller; keep a reference to the callback until it completes.
   - Answer **exactly once** per call; map SDK errors to clear codes; switch to the main thread before replying.
5. **Secrets**: anything secret (API keys for the SDK's backend) stays on your server; the app gets a short-lived session token.
6. **Test**: fake the Dart interface in widget tests; manual test matrix on real devices (permission denied, user cancels, app backgrounded mid-flow, process death on Android).
@@AR
الأول اقرا الـ SDK: أقل إصدار OS، بيتوزع إزاي، هل بيعرض شاشات native خاصة بيه، محتاج Activity أو ViewController، وفيه callbacks من threads تانية؟ بعدين صمم API صغير في Dart للي التطبيق محتاجه بس، والنتايج والأخطاء تبقى types. اختار الـ bridge، وغالباً Pigeon لأنه type-safe وينفع لـ "ابدأ flow وهات النتيجة بعدين". اكتب الـ native في plugin package محلي مش جوه MainActivity: في أندرويد ActivityAware و Activity Result API، وفي iOS اعرض الـ ViewController من الـ top controller. ورد مرة واحدة بس على كل call، وحوّل أخطاء الـ SDK لأكواد واضحة، وارجع للـ main thread قبل الرد. والأسرار تفضل على السيرفر والتطبيق ياخد session token قصير. واختبر بـ fake في Dart، وجرب على أجهزة حقيقية حالات زي رفض الـ permission والإلغاء والـ process death.
@@FOLLOW
- The SDK returns its result in `onActivityResult`. How does that reach your pending Dart `Future`?
- What happens to the pending call if Android kills your app while the SDK screen is open?
@@SOURCE
- Senior Flutter Developer — interview questions (LinkedIn) | https://pk.linkedin.com/in/sohaib-nawaz

@@@ nat-10 | mid | platform-views, performance
@@Q
What are platform views (`AndroidView`, `UiKitView`)? When do you need them and what do they cost?
@@QAR
يعني ايه platform views (`AndroidView` و `UiKitView`)؟ إمتى تحتاجها، وتكلفتها ايه؟
@@A
Platform views embed a **real native view** inside the Flutter widget tree: Google Maps, a WebView, a native ad, a camera preview, a native video player. Flutter normally draws everything itself, so mixing in a native view needs special composition.

- **iOS** (`UiKitView`): the native view is composited with Flutter's layers. Flutter content drawn on top of it needs extra layers, which costs GPU time and memory.
- **Android** (`AndroidView` / `PlatformViewLink`): several modes exist —
  - **Hybrid Composition**: the real Android view is added to the view hierarchy; best fidelity (text input, accessibility) but Flutter's rendering has to sync with the platform thread, which can reduce frame rate, especially on older Android versions.
  - **Texture Layer Hybrid Composition** (the default for `AndroidView`): the view renders into a texture that Flutter draws; better Flutter performance, but some views (e.g. `SurfaceView`-based ones) don't work well.
  - Newer Flutter versions add more modes (e.g. HCPP on recent Android); check the docs for your version.

**Costs and tips**
- Each platform view is expensive: avoid many of them, and especially avoid them inside scrolling lists (use a static map image in the list, the real map on the detail screen).
- Gestures need `gestureRecognizers` so the map gets pans instead of the parent scroll view.
- Profile on real devices; watch frame times when a platform view is visible.
- Prefer a pure Flutter widget when one exists (e.g. `flutter_map` vs the native map, a Flutter-drawn chart vs a native chart).
@@AR
الـ platform views بتحط view native حقيقية جوه شجرة Flutter، زي Google Maps أو WebView أو إعلان native أو الكاميرا. Flutter عادة بيرسم كل حاجة بنفسه، فدمج view native محتاج طريقة خاصة. في iOS الـ view بتتدمج مع طبقات Flutter، ولو رسمت فوقها حاجات بتاخد GPU وميموري زيادة. في أندرويد فيه أكتر من mode: Hybrid Composition بيحط الـ view الحقيقية فبتشتغل أحسن مع الكتابة والـ accessibility بس ممكن يقلل الـ FPS، و Texture Layer وهو الافتراضي بيرسمها في texture فأداء Flutter أحسن بس بعض الـ views مش بتشتغل كويس معاه، وفيه modes أحدث في الإصدارات الجديدة. هي مكلفة، فمتحطهاش كتير ولا جوه ليستة بتسكرول، واستخدم صورة ثابتة للخريطة في الليستة والخريطة الحقيقية في التفاصيل، وظبط الـ gestureRecognizers، وجرب على أجهزة حقيقية، ولو فيه بديل Flutter صافي استخدمه.
@@FOLLOW
- The map inside a `ListView` doesn't pan; the list scrolls instead. How do you fix it?
- Why might a WebView platform view hurt scrolling performance on an old Android device?
@@SOURCE
- Flutter docs — Hosting native Android views | https://docs.flutter.dev/platform-integration/android/platform-views
- Flutter docs — Hosting native iOS views | https://docs.flutter.dev/platform-integration/ios/platform-views

@@@ nat-11 | senior | add-to-app, engine
@@Q
How do you add Flutter to an existing native app (add-to-app)? What are the main pitfalls?
@@QAR
بتضيف Flutter لتطبيق native موجود إزاي (add-to-app)؟ وايه أهم المشاكل اللي ممكن تقابلك؟
@@A
**Setup**: create a Flutter **module** (`flutter create -t module my_flutter`) and include it in the native project — on Android as a Gradle subproject or prebuilt AAR, on iOS via Swift Package Manager/CocoaPods or prebuilt frameworks. Then open Flutter screens with `FlutterActivity` / `FlutterFragment` or `FlutterViewController`.

**The engine is the main topic**
- Starting a `FlutterEngine` takes time (loading the Dart VM, running `main`). Opening a Flutter screen with a fresh engine shows a delay or blank frame.
- **Pre-warm** an engine at app start (or before the user is likely to open the Flutter screen), store it in `FlutterEngineCache` (Android), and open screens with `withCachedEngine(id)`. The cost: memory used even if the user never opens it.
- Several Flutter screens at once → **`FlutterEngineGroup`**: engines in a group share resources, so each extra engine is much cheaper. Each engine still has its own isolate, so **state is not shared**; share through native code or a backend.
- Choose the Dart entrypoint and initial route per screen.

**Pitfalls**
- Communication between native and Flutter → Pigeon / channels; define it like an API.
- Navigation: native back stack vs Flutter's Navigator; decide who owns back handling.
- Plugins in the module must be compatible with the host app's dependencies (Gradle versions, min SDK, iOS deployment target).
- App size grows (engine + framework); measure it.
- Theming, fonts, analytics and auth tokens must be passed from the host app, not duplicated.
- Debugging: `flutter attach` to connect to the running host app.
@@AR
بتعمل Flutter module وتضيفه للمشروع الـ native: في أندرويد كـ subproject أو AAR، وفي iOS بـ Swift Package Manager أو CocoaPods أو frameworks جاهزة، وتفتح الشاشات بـ FlutterActivity أو FlutterViewController. أهم نقطة الـ engine: تشغيله بياخد وقت، فلو فتحت الشاشة بـ engine جديد هيبان تأخير أو شاشة فاضية. الحل pre-warm للـ engine بدري وتخزنه في FlutterEngineCache وتفتح بيه، والتكلفة ميموري حتى لو المستخدم مفتحش الشاشة. ولو كذا شاشة Flutter استخدم FlutterEngineGroup عشان الـ engines يشاركوا الموارد، بس كل واحد ليه isolate لوحده فالـ state مش مشتركة. والمشاكل: التواصل بين الناحيتين، ومين ماسك زرار الرجوع، وتوافق الـ plugins مع التطبيق الأصلي، وحجم التطبيق، والـ theme والـ auth لازم ييجوا من التطبيق الأصلي، والـ debugging بـ flutter attach.
@@CODE
```kotlin
// Android: pre-warm an engine once, e.g. in Application.onCreate()
class MyApp : Application() {
    override fun onCreate() {
        super.onCreate()
        val engine = FlutterEngine(this).apply {
            navigationChannel.setInitialRoute("/checkout")
            dartExecutor.executeDartEntrypoint(DartExecutor.DartEntrypoint.createDefault())
        }
        FlutterEngineCache.getInstance().put("main_engine", engine)
    }
}

// Later, open the Flutter screen instantly:
startActivity(FlutterActivity.withCachedEngine("main_engine").build(context))
```
@@FOLLOW
- When would you NOT pre-warm an engine?
- Two Flutter screens in the same native app need the same logged-in user. How do they get it?
@@SOURCE
- Flutter docs — Add Flutter to an existing app | https://docs.flutter.dev/add-to-app

@@@ nat-12 | mid | background, workmanager
@@Q
How do you run work in the background in Flutter (sync every few hours, finish an upload)? What are the iOS and Android limits?
@@QAR
بتشغل شغل في الخلفية في Flutter إزاي (sync كل كام ساعة، أو تكمل upload)؟ وايه حدود iOS وأندرويد؟
@@A
First separate the cases:
- **Short work while the app is open or just backgrounded** → isolates / normal async; on iOS you can ask for a little extra time when going to the background.
- **Deferred or periodic work** (sync, cleanup) → the OS schedulers: **WorkManager** on Android, **BGTaskScheduler** (`BGAppRefreshTask`, `BGProcessingTask`) on iOS. The `workmanager` package wraps both.
- **Long user-visible work** (upload, navigation, music) → Android **foreground service** with a notification; iOS background modes (audio, location) or a **background `URLSession`** for transfers.
- **Server-triggered** → push notification (data/silent push) that wakes the app briefly.

**How it runs in Flutter**: the OS starts your app process without UI; the plugin starts a **headless Dart isolate** and calls a **top-level** callback marked `@pragma('vm:entry-point')`. In that isolate there's no widget tree and no state from your UI isolate: initialise what you need (DB, DI, Firebase) again.

**Limits to say out loud**
- Android: minimum periodic interval ~15 minutes; Doze and App Standby delay jobs; OEM battery savers (some Xiaomi, Huawei, Samsung devices) may kill them; Android 14+ requires declaring foreground service types.
- iOS: **no guarantee** when (or whether) tasks run — the system decides based on usage, battery and network; tasks get limited time (refresh tasks are short); nothing runs if the user force-quits the app.
- So design work to be **idempotent and resumable**, and never rely on background work for something critical without a server-side fallback.
@@AR
قسّم الحالات: شغل قصير والتطبيق مفتوح أو لسه رايح الخلفية ده async عادي. شغل متأجل أو دوري زي الـ sync بتسيبه للسيستم: WorkManager في أندرويد و BGTaskScheduler في iOS، وباكدج workmanager بيغلفهم. شغل طويل المستخدم شايفه زي الرفع بيبقى foreground service بـ notification في أندرويد، و background URLSession في iOS. ولو السيرفر عايز يصحّي التطبيق يبعت silent push. في Flutter السيستم بيشغل التطبيق من غير UI، والباكدج بيشغل isolate ويندّه function top-level عليها vm:entry-point، ومفيش أي state من الـ UI فلازم تجهز الـ database والحاجات تاني. الحدود: أندرويد أقل فترة 15 دقيقة، والـ Doze وشركات زي شاومي بتأخر أو تقتل الشغل. و iOS مفيش أي ضمان إمتى هيشتغل، والوقت محدود، ولو المستخدم قفل التطبيق بالقوة مش هيشتغل. فخلي الشغل ينفع يتعاد ويكمل، ومتعتمدش عليه في حاجة مهمة من غير حل على السيرفر.
@@CODE
```dart
@pragma('vm:entry-point') // keep it in release builds; it's called from native code
void callbackDispatcher() {
  Workmanager().executeTask((task, input) async {
    WidgetsFlutterBinding.ensureInitialized();
    final db = await AppDatabase.open(); // nothing from the UI isolate exists here
    try {
      await SyncService(db, ApiClient()).syncPending();
      return true; // success
    } catch (_) {
      return false; // ask the OS to retry later
    }
  });
}

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Workmanager().initialize(callbackDispatcher);
  await Workmanager().registerPeriodicTask(
    'sync', 'syncPending',
    frequency: const Duration(hours: 4),
    constraints: Constraints(networkType: NetworkType.connected),
  );
  runApp(const App());
}
```
@@FOLLOW
- Why must the callback be a top-level or static function?
- A user says the reminders sync never runs on their phone. How do you investigate?
@@SOURCE
- Flutter docs — Background processes | https://docs.flutter.dev/packages-and-plugins/background-processes

@@@ nat-13 | mid | home-widget, extensions
@@Q
How do you build a home screen widget (Android App Widget / iOS WidgetKit) for a Flutter app?
@@QAR
بتعمل home screen widget (App Widget في أندرويد / WidgetKit في iOS) لتطبيق Flutter إزاي؟
@@A
Home screen widgets are **drawn by the OS, not by Flutter**: on iOS a WidgetKit extension written in **SwiftUI**, on Android an App Widget (`RemoteViews` / XML layouts, or **Jetpack Glance**). Flutter's job is to **provide the data** and ask the widget to refresh.

Typical setup (e.g. with the `home_widget` package):
1. Build the native widget UI in the iOS widget extension and the Android `AppWidgetProvider`.
2. **Share data**: the app writes values to storage both sides can read — on iOS an **App Group** shared `UserDefaults` (the extension is a separate process), on Android `SharedPreferences`.
3. From Dart: `HomeWidget.saveWidgetData('balance', '1,250 EGP')`, then `HomeWidget.updateWidget(...)` to ask the OS to reload.
4. **Taps**: the widget opens a deep link / URL into the app; handle it like any deep link.
5. **Updates when the app is closed**: iOS uses the widget's **timeline** (the system limits how often it refreshes); Android uses `updatePeriodMillis` (minimum 30 min) or WorkManager; or push → background work → update.

Options to render a Flutter widget as an **image** for the home widget exist (`HomeWidget.renderFlutterWidget`), handy for charts, but the result is static.

Mention: keep the data small, the widget must look right with stale data, respect dark mode and sizes, and don't put sensitive data on a lock-screen-visible widget.
@@AR
الـ home widgets السيستم هو اللي بيرسمها مش Flutter: في iOS بـ SwiftUI جوه WidgetKit extension، وفي أندرويد بـ RemoteViews أو Jetpack Glance. دور Flutter إنه يجهز البيانات ويطلب تحديث. الخطوات بباكدج زي home_widget: تعمل شكل الـ widget native، والبيانات تتحط في مكان الناحيتين يقروا منه، في iOS لازم App Group لأن الـ extension process منفصل، وفي أندرويد SharedPreferences. ومن Dart تحفظ القيم وتطلب updateWidget. ولما المستخدم يدوس تفتح deep link. ولو التطبيق مقفول التحديث بيبقى بالـ timeline في iOS، وأقل حاجة 30 دقيقة في أندرويد أو WorkManager. وتقدر ترسم widget Flutter كصورة للرسومات بس تبقى ثابتة. وخلي البيانات صغيرة، وتبان كويس حتى لو قديمة، ومتحطش بيانات حساسة ممكن تبان على شاشة القفل.
@@FOLLOW
- Why can't the iOS widget extension read the data your app saved with normal `SharedPreferences`?
- How would you update the widget after a push notification while the app is killed?
@@SOURCE
- home_widget package | https://pub.dev/packages/home_widget

@@@ nat-14 | mid | ios, swift-package-manager, cocoapods
@@Q
How are iOS dependencies managed in Flutter today — CocoaPods or Swift Package Manager? What should a plugin author or app team do?
@@QAR
الـ dependencies بتاعة iOS بتتدار إزاي في Flutter دلوقتي — CocoaPods ولا Swift Package Manager؟ ولازم صاحب الـ plugin أو فريق التطبيق يعمل ايه؟
@@A
Historically every Flutter iOS app used **CocoaPods** (`Podfile`, `pod install`) to pull native dependencies of plugins. Flutter has been moving to **Swift Package Manager (SwiftPM)**:
- Flutter's docs say SwiftPM support is **on by default as of Flutter 3.44**. Plugins that ship a `Package.swift` are added as Swift packages; plugins without SwiftPM support **fall back to CocoaPods**, so a mixed project still works.
- The CocoaPods trunk (the public spec registry) has become **read-only** (Flutter's docs give December 2, 2026), so new pod versions can't be published there. Plugins that only support CocoaPods will stop getting updates for iOS.

**App teams**
- Upgrade Flutter, keep SwiftPM enabled, and check which plugins still need CocoaPods (`flutter build ios` warns). Replace or update unmaintained ones.
- Native SDKs your app adds directly should come through SwiftPM where possible.
- If you disabled it earlier: `flutter config --enable-swift-package-manager`.

**Plugin authors**
- Add a `Package.swift` under `ios/<plugin_name>/` (and macOS), move sources to the SwiftPM layout, keep the podspec for older Flutter versions for a while, and test both.

Interview angle: shows you track platform changes that can break builds, not only Dart APIs.
@@AR
زمان كل تطبيقات Flutter على iOS كانت بتستخدم CocoaPods عشان تنزل الـ dependencies الـ native بتاعة الـ plugins. Flutter بيتنقل لـ Swift Package Manager: الـ docs بتقول إنه شغال افتراضياً من Flutter 3.44، والـ plugins اللي فيها Package.swift بتتضاف كـ Swift packages، واللي مش داعمة بترجع لـ CocoaPods فالمشروع المختلط بيشتغل. والـ registry بتاع CocoaPods بقى read-only (الـ docs بتقول 2 ديسمبر 2026)، يعني مفيش versions جديدة هتتنشر هناك، فالـ plugins اللي على CocoaPods بس مش هتتحدث. فريق التطبيق: يحدّث Flutter، ويسيب SwiftPM شغال، ويشوف أنهي plugins لسه محتاجة CocoaPods ويغيرها، والـ SDKs الـ native تيجي بـ SwiftPM. وصاحب الـ plugin: يضيف Package.swift وينقل الملفات للشكل الجديد ويسيب الـ podspec شوية للإصدارات القديمة. وده بيبين إنك متابع التغييرات اللي ممكن تكسر الـ build.
@@FOLLOW
- A plugin you depend on is abandoned and CocoaPods-only. What are your options?
- How do you add a native iOS SDK that only ships as an XCFramework?
@@SOURCE
- Flutter docs — Swift Package Manager for app developers | https://docs.flutter.dev/packages-and-plugins/swift-package-manager/for-app-developers
- Very Good Ventures — Flutter 3.50 & Dart 3.14 | https://verygood.ventures/blog/flutter-3-50-dart-3-14/

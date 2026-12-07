@@@ dbg-01 | mid | release-mode
@@Q
Your app works in debug mode but crashes or shows a grey screen in release. What could cause this?
@@QAR
التطبيق شغال في الـ debug mode بس بيقع أو بيظهر شاشة رمادي في الـ release. ايه الأسباب؟
@@A
Common causes:
- **An exception in `build`**: debug shows the red error screen, release shows a **grey box**. Check the logs (`flutter run --release`, `adb logcat`, Xcode console, Crashlytics).
- **Code inside `assert()`**: it is removed in release, so side effects in asserts never run.
- **R8/ProGuard shrinking** strips classes that a plugin uses through reflection (Android). Add keep rules.
- **Missing permissions** in the release `AndroidManifest.xml` (e.g. `INTERNET` is only in the debug manifest by default).
- **Release-only config**: different API keys/flavors, signing, Firebase files.
- **Timing differences**: AOT is faster, so race conditions show up.
@@AR
أشهر الأسباب: exception في build (في الـ debug بتظهر الشاشة الحمرا وفي الـ release بتظهر رمادي)، كود جوه assert بيتشال في الـ release، الـ R8 بيمسح كلاسات بيستخدمها plugin، صلاحية INTERNET ناقصة في manifest الـ release، إعدادات مختلفة للـ release، أو race conditions بتظهر لأن الـ AOT أسرع. ابدأ بالـ logs بـ flutter run --release.
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ dbg-02 | junior | setstate
@@Q
You call `setState` but the UI doesn't update. What are the possible reasons?
@@QAR
بتنادي `setState` بس الـ UI مش بيتحدّث. ايه الأسباب المحتملة؟
@@A
- You **mutated an object** and the widget compares by reference: a `ValueNotifier`/Bloc/Provider sees the same instance and doesn't notify. Create a new list/object instead.
- The value is changed **outside** the `setState` callback after the frame, or in a different `State` object than the one that renders it.
- The data is **cached in a local variable** in `initState` instead of being read in `build`.
- A `const` child or a child that got its value once through the constructor and keeps its own copy in its `State` (needs `didUpdateWidget`).
- A wrong `Key` or a missing one, so the state stays attached to an old element.
@@AR
أسباب ممكنة: إنك بتعدل جوه نفس الـ object فالـ notifier شايفه هو هو، أو بتغير القيمة في State تانية غير اللي بترسم، أو القيمة متخزنة في متغير من initState بدل ما تتقري في build، أو الويدجت الابن واخد نسخة من القيمة في الـ State بتاعه ومحتاج didUpdateWidget، أو مشكلة في الـ Key.
@@CODE
```dart
// ❌ same list instance — ValueNotifier won't notify
items.value.add('new');

// ✅ new instance
items.value = [...items.value, 'new'];

// child keeping its own copy must react to new config:
@override
void didUpdateWidget(covariant Counter old) {
  super.didUpdateWidget(old);
  if (old.initial != widget.initial) _count = widget.initial;
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ dbg-03 | junior | overflow, keyboard
@@Q
"A RenderFlex overflowed by X pixels" — what causes it and how do you fix it? What if it only happens when the keyboard opens?
@@QAR
"A RenderFlex overflowed by X pixels": ايه سببها وإزاي تحلها؟ ولو بتحصل بس لما الكيبورد يفتح؟
@@A
A `Row`/`Column` gave its children more size than the available space (constraints). The yellow-black stripes show the overflow.

Fixes, depending on intent:
- Wrap the flexible child in `Expanded`/`Flexible` so it takes only the remaining space.
- For text: `Expanded` + `overflow: TextOverflow.ellipsis`, or `softWrap`.
- Use `Wrap` instead of `Row` to move items to the next line.
- Make content scrollable (`SingleChildScrollView`, `ListView`).
- Scale down with `FittedBox`, or rethink fixed sizes (`LayoutBuilder` for responsive layouts).

**Keyboard case:** when the keyboard appears, `Scaffold` (`resizeToAvoidBottomInset: true` by default) shrinks the body, so a fixed `Column` overflows. Make the form scrollable, add bottom padding from `MediaQuery.viewInsetsOf(context).bottom` if needed, and use `keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag`. Only set `resizeToAvoidBottomInset: false` if you deliberately want the keyboard to cover content.
@@AR
الـ Row أو Column فيه عناصر أكبر من المساحة المتاحة. الحل حسب الحالة: حط العنصر في Expanded، أو استخدم ellipsis للنص، أو Wrap بدل Row، أو خليه scrollable، أو FittedBox، أو LayoutBuilder. ولو الـ overflow بيحصل لما الكيبورد يفتح فده لأن الـ Scaffold بيصغر الـ body، فخلي الفورم scrollable واستخدم viewInsets لو محتاج padding واقفل الكيبورد مع السكرول.
@@CODE
```dart
Row(
  children: [
    const Icon(Icons.person),
    const SizedBox(width: 8),
    Expanded(
      child: Text(user.veryLongName, overflow: TextOverflow.ellipsis),
    ),
  ],
);

// Keyboard: scrollable form
Scaffold(
  body: SingleChildScrollView(
    keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
    padding: const EdgeInsets.all(16),
    child: Column(children: [/* fields */]),
  ),
);
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ dbg-04 | mid | lifecycle, async
@@Q
"setState() called after dispose()" — why does it happen and how do you fix it properly?
@@QAR
"setState() called after dispose()": ليه بتحصل وإزاي تحلها صح؟
@@A
An async operation (HTTP call, `Future.delayed`, stream event, timer) finishes **after** the user left the screen, then calls `setState` on a disposed `State`.

Fixes:
- Check `if (!mounted) return;` after every `await` before `setState`.
- **Cancel** subscriptions, timers and controllers in `dispose`.
- Better: move async logic out of the widget into a Cubit/Notifier whose lifetime is managed (e.g. `isClosed` checks in Bloc).
@@AR
عملية async خلصت بعد ما المستخدم ساب الشاشة ونادت setState على State اتعملها dispose. الحل: اتشيك على mounted بعد أي await، واقفل الـ subscriptions والتايمرز في dispose، والأحسن تنقل المنطق ده لـ cubit.
@@CODE
```dart
Future<void> _load() async {
  final data = await repo.fetch();
  if (!mounted) return;      // screen was closed while waiting
  setState(() => _data = data);
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ dbg-05 | mid | buildcontext
@@Q
"Looking up a deactivated widget's ancestor is unsafe" — what causes this?
@@QAR
"Looking up a deactivated widget's ancestor is unsafe": ايه سببها؟
@@A
You used a `BuildContext` whose element is no longer in the tree — typically after an `await`, inside a dialog's callback after `Navigator.pop`, or from a stored context. Calling `Navigator.of(context)`, `ScaffoldMessenger.of(context)` or `Theme.of(context)` then fails.

Fixes: check `context.mounted` after async gaps; capture what you need (`final messenger = ScaffoldMessenger.of(context);`) **before** the `await`; use the dialog builder's own context only inside the dialog.
@@AR
بتستخدم context بتاع ويدجت اتشالت من الشجرة، غالباً بعد await أو بعد ما قفلت dialog. الحل: اتشيك على context.mounted، أو خد اللي محتاجه زي ScaffoldMessenger قبل الـ await.
@@CODE
```dart
Future<void> _save() async {
  final messenger = ScaffoldMessenger.of(context); // capture before await
  final navigator = Navigator.of(context);
  await repo.save();
  messenger.showSnackBar(const SnackBar(content: Text('Saved')));
  navigator.pop();
}
```

@@@ dbg-06 | junior | ios, network
@@Q
An HTTP request works on Android but fails on iOS. What went wrong?
@@QAR
HTTP request شغال على Android بس بيفشل على iOS. ايه اللي غلط؟
@@A
Most often **App Transport Security (ATS)**: iOS blocks plain `http://` by default. Use HTTPS, or (for development only) add an exception in `Info.plist` (`NSAppTransportSecurity`).

Other causes: a self-signed/invalid certificate, `localhost` meaning the device not your Mac (use the machine's IP), missing local network permission on iOS 14+, or IPv6-only network issues with a hard-coded IPv4 address.

The reverse (works on iOS, fails on Android): the `INTERNET` permission missing in the release manifest, or Android 9+ blocking cleartext traffic.
@@AR
غالباً الـ ATS في iOS بيمنع http العادي، استخدم HTTPS أو اعمل استثناء في Info.plist للتطوير بس. أسباب تانية: شهادة self-signed، أو localhost على الموبايل مش جهازك، أو صلاحية الشبكة المحلية. والعكس في أندرويد: صلاحية INTERNET ناقصة أو الـ cleartext ممنوع.
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ dbg-08 | mid | bloc
@@Q
A `BlocListener` fires twice (or a SnackBar shows twice). Why?
@@QAR
`BlocListener` بيشتغل مرتين (أو SnackBar بيظهر مرتين). ليه؟
@@A
- The same state is **emitted again with a different instance** because the state has no value equality — add `Equatable`/`freezed`.
- Two listeners exist: the widget is in the tree twice, or a listener was placed both in a parent and in the screen.
- A new Bloc instance is created on rebuild (`BlocProvider(create:)` inside a widget that rebuilds, or `BlocProvider.value` with a newly created bloc).
- The listener reacts to every state; use `listenWhen` to filter (e.g. only when `status` changes).
@@AR
أسباب: الـ state بتتبعت تاني كـ object جديد عشان مفيش value equality فحط Equatable، أو فيه listener مكرر، أو bloc جديد بيتعمل مع كل rebuild، أو مش مستخدم listenWhen.
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ dbg-11 | junior | images
@@Q
Images look blurry on some devices. Why?
@@QAR
الصور شكلها مش واضح (blurry) على بعض الأجهزة. ليه؟
@@A
- The asset only exists at 1x; high-density screens (2x/3x) upscale it. Provide `2.0x/` and `3.0x/` variants or use SVG/vector icons.
- `cacheWidth`/`cacheHeight` set to logical pixels instead of physical pixels (multiply by `devicePixelRatio`).
- The server returns a small thumbnail, or the image is scaled with `BoxFit` beyond its resolution.
@@AR
الصورة موجودة بمقاس 1x بس والشاشات العالية بتكبرها، فحط نسخ 2x و3x أو استخدم SVG. أو cacheWidth محسوب بالـ logical pixels بدل ما تضربه في devicePixelRatio، أو السيرفر باعت صورة صغيرة.
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ dbg-13 | mid | device
@@Q
The app works on the emulator but crashes on a real device. What are the causes?
@@QAR
التطبيق شغال على الـ emulator بس بيقع على جهاز حقيقي. ايه الأسباب؟
@@A
- **Architecture/ABI**: a native library missing for `arm64` (emulators often run x86_64), or old 32-bit only `.so` files.
- **Permissions/hardware**: camera, Bluetooth, sensors that behave differently or need runtime permission on real devices.
- **Memory**: real low-end devices have less RAM; huge images can crash with OOM.
- **Network**: `10.0.2.2`/`localhost` only works on the emulator.
- **Signing / release mode** if you installed a release build.
- OEM-specific behaviour (battery savers, custom Android skins). Read the device logs (`adb logcat`, Xcode Devices window).
@@AR
أسباب: مكتبة native مش موجودة لـ arm64، أو صلاحيات وhardware بيتصرفوا مختلف، أو الرام أقل فالصور الكبيرة بتعمل OOM، أو عنوان localhost أو 10.0.2.2 شغال على الإيميوليتر بس، أو اختلافات الشركات المصنعة. اقرا الـ logs بـ adb logcat.
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ dbg-15 | junior | layout, constraints
@@Q
Unbounded constraint errors: `ListView` inside a `Column`, `Expanded` inside a `SingleChildScrollView`, `TextField` inside a `Row`. Why do they fail and how do you fix them?
@@QAR
أخطاء الـ unbounded constraints: `ListView` جوه `Column`، و`Expanded` جوه `SingleChildScrollView`، و`TextField` جوه `Row`. ليه بيفشلوا وإزاي تحلهم؟
@@A
All three are the same problem: a widget that wants to be **as big as possible** gets an **infinite** constraint from its parent.

- **`ListView` in `Column`** → *"Vertical viewport was given unbounded height"*. A `Column` lets children be any height, and a `ListView` wants infinite height. Fix: wrap it in `Expanded` (takes the remaining space). `shrinkWrap: true` also works but builds every item, so only use it for short lists. For mixed content, use `CustomScrollView` with slivers.
- **`Expanded` in `SingleChildScrollView`** → *"non-zero flex but incoming height constraints are unbounded"*. In a scroll view there is no "remaining space" to fill. Fix: drop `Expanded`, or use `LayoutBuilder` + `ConstrainedBox(minHeight: constraints.maxHeight)` + `IntrinsicHeight`, or `CustomScrollView` + `SliverFillRemaining(hasScrollBody: false)` to push a button to the bottom.
- **`TextField` in `Row`** → *"An InputDecorator... cannot have an unbounded width"*. A `Row` gives unbounded width, and a `TextField` expands to fill. Fix: wrap it in `Expanded`/`Flexible` or give it a fixed width with `SizedBox`.
@@AR
التلاتة نفس المشكلة: ويدجت عايزة تاخد أكبر مساحة ممكنة، والأب بيديها مساحة لا نهائية. الـ ListView جوه Column لفّها بـ Expanded. الـ Expanded جوه SingleChildScrollView مفيش مساحة متبقية أصلاً، فاستخدم SliverFillRemaining أو ConstrainedBox. والـ TextField جوه Row لفّه بـ Expanded أو ادّيله عرض ثابت.
@@CODE
```dart
// ListView inside Column
Column(children: [
  const Header(),
  Expanded(child: ListView.builder(itemCount: 50, itemBuilder: _item)),
]);

// Form with a button pinned to the bottom, still scrollable
CustomScrollView(slivers: [
  SliverFillRemaining(
    hasScrollBody: false,
    child: Column(children: [
      const FormFields(),
      const Spacer(),
      FilledButton(onPressed: () {}, child: const Text('Save')),
    ]),
  ),
]);

// TextField inside Row
Row(children: [
  const Icon(Icons.search),
  const Expanded(child: TextField()),
]);
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 10 | https://dev.to/anurag_dev/flutter-interview-questions-part-10-widget-tree-gotchas-state-lifecycle-traps-4b00

@@@ dbg-16 | junior | lifecycle, controllers
@@Q
Why is creating a `TextEditingController` inside `build` a bug?
@@QAR
ليه إنك تعمل `TextEditingController` جوه `build` يعتبر bug؟
@@A
`build` can run many times: on every `setState`, keyboard opening, theme change or parent rebuild. Each time, a **new** controller is created, so:
- the text the user typed and the cursor position are lost (the field resets or the cursor jumps),
- the old controllers are never disposed → memory leak,
- listeners added to the old controller stop working.

Create long-lived objects once in `initState` (or as `late final` fields) and dispose them in `dispose`. The same applies to `AnimationController`, `ScrollController`, `FocusNode`, `StreamSubscription` and the `Future` passed to `FutureBuilder`.
@@AR
الـ build ممكن تتنادى مرات كتير، فكل مرة بتعمل controller جديد، والكلام اللي المستخدم كتبه والـ cursor بيضيعوا، والـ controllers القديمة عمرها ما بتتعمل dispose فيبقى فيه memory leak. اعمله مرة في initState واعمله dispose في dispose، ونفس الكلام للـ AnimationController والـ FocusNode والـ Future بتاع FutureBuilder.
@@CODE
```dart
class _SearchBoxState extends State<SearchBox> {
  final _controller = TextEditingController(); // created once
  final _focus = FocusNode();

  @override
  void dispose() {
    _controller.dispose();
    _focus.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) =>
      TextField(controller: _controller, focusNode: _focus);
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 10 | https://dev.to/anurag_dev/flutter-interview-questions-part-10-widget-tree-gotchas-state-lifecycle-traps-4b00

@@@ dbg-17 | mid | scroll, scaffold
@@Q
What happens if you attach one `ScrollController` to several scroll views at once? And what about a `Scaffold` inside a `Scaffold`?
@@QAR
ايه اللي يحصل لو ربطت `ScrollController` واحد بكذا scroll view في نفس الوقت؟ وايه اللي يحصل لو حطيت `Scaffold` جوه `Scaffold`؟
@@A
**One controller, several scroll views:** a `ScrollController` can technically hold several positions, but most of its API (`offset`, `position`, `jumpTo`, `animateTo`) assumes exactly one, so you get the assertion *"ScrollController attached to multiple scroll views"*. Give each scrollable its own controller. If you need them in sync (e.g. a table header and body), listen to one and move the other, or use a package like `linked_scroll_controller`. A related error happens on desktop when two scroll views both use the `PrimaryScrollController`; set `primary: false` on one of them.

**Scaffold in Scaffold:** it's allowed, and common (each tab or nested navigator page has its own `Scaffold`). The traps:
- `Scaffold.of(context)` finds the **nearest** one, which may not be the one you expect.
- Both scaffolds may react to the keyboard (`resizeToAvoidBottomInset`) and safe areas, causing extra space or overflow; set it to `false` on the inner one.
- Two app bars, or a FAB/bottom bar on the wrong one.
@@AR
الـ ScrollController الواحد معمول يتربط بـ scroll view واحدة، ولو ربطته بأكتر من واحدة هيضرب assertion لما تستخدم offset أو jumpTo. اعمل controller لكل واحدة، ولو عايزهم يتحركوا مع بعض استخدم linked_scroll_controller. والـ Scaffold جوه Scaffold مسموح، بس خد بالك إن Scaffold.of بيجيب الأقرب، والكيبورد ممكن يتحسب مرتين، فاعمل resizeToAvoidBottomInset بـ false في الداخلي.
@@SOURCE
- dev.to — Flutter Interview Questions Part 10 | https://dev.to/anurag_dev/flutter-interview-questions-part-10-widget-tree-gotchas-state-lifecycle-traps-4b00

@@@ dbg-19 | mid | production, crash-reporting
@@Q
How do you debug a bug that only happens in production, and only for some users?
@@QAR
إزاي تعمل debug لـ bug بيحصل في الـ production بس، ولبعض المستخدمين بس؟
@@A
1. **Collect evidence** before guessing:
   - Crash reports (Crashlytics/Sentry) with stack traces. For obfuscated builds, upload the `--split-debug-info` symbols, or the traces are unreadable.
   - **Breadcrumbs/logs** around the failure, plus app version, OS, device model, locale, network type.
   - Analytics: which step of the flow users drop at.
2. **Find what the affected users share**: one OS version, a low-RAM device, a specific language (RTL, number/date formats), a slow network, old data from a previous app version, a feature flag or A/B group, an account state.
3. **Reproduce** under the same conditions: a **release/profile** build (not debug), the same device or emulator image, throttled network, same locale, and a copy of the data if possible.
4. **Limit the impact** while you work: pause the staged rollout, switch the feature off with remote config, or show a fallback.
5. **Fix, add a test** that reproduces the bug, ship (hotfix or code push if available), and watch the crash-free rate.
6. If the data isn't enough, ship **extra logging** first; that's often the real first step.
@@AR
الأول اجمع أدلة: الـ crash reports من Crashlytics أو Sentry (وارفع الـ symbols لو الكود obfuscated)، والـ logs، ونسخة التطبيق، والجهاز، واللغة، والشبكة. بعدين دوّر على الحاجة المشتركة بين المستخدمين المتأثرين، وحاول تكررها في release build بنفس الظروف. وفي نفس الوقت قلل الضرر بإنك توقف الـ rollout أو تقفل الفيتشر بـ remote config. وبعد الإصلاح اكتب test ليها.
@@SOURCE
- Medium — My Flutter Interview Experience at Deloitte | https://medium.com/@flutter-interview/my-flutter-interview-experience-at-deloitte-dd0bc95be426

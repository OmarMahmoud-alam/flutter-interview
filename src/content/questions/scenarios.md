@@@ sc-01 | senior | offline-first
@@Q
How would you design an offline-first app (e.g. a notes or field-sales app)?
@@QAR
إزاي تصمّم تطبيق offline-first (زي تطبيق notes أو تطبيق مبيعات ميدانية)؟
@@A
- **Local DB is the source of truth** (Drift/Isar). The UI always reads from local storage via streams, so it works offline and updates reactively.
- **Writes** go to the local DB immediately (optimistic UI) and are recorded in an **outbox/sync queue** with operation type, payload, timestamp, retry count.
- A **sync engine** pushes the queue when connectivity returns (connectivity events, app resume, WorkManager/BackgroundFetch), then pulls server changes since the last sync token/timestamp.
- **Conflict resolution**: last-write-wins, server-wins, field-level merge, or asking the user — decide per entity. Use version numbers/`updatedAt`.
- Idempotent APIs (client-generated UUIDs) so retries don't duplicate data.
- Show sync status to the user.
@@AR
خلي الداتابيز المحلية هي مصدر الحقيقة والـ UI يقرا منها بـ streams. أي كتابة تتحفظ محلياً على طول وتتسجل في طابور sync. لما النت يرجع الطابور يتبعت وبعدين تسحب التغييرات من السيرفر. لازم تقرر هتحل التعارض إزاي (آخر كتابة تكسب أو السيرفر يكسب أو دمج)، واستخدم UUID من الموبايل عشان الـ retry مايكررش الداتا، ووضّح حالة الـ sync للمستخدم.

@@@ sc-02 | mid | pagination
@@Q
How do you implement infinite scroll pagination?
@@QAR
إزاي تعمل infinite scroll pagination؟
@@A
- Listen to the scroll position (or use a `ListView.builder` index trigger) and request the next page near the end (e.g. 80% or 3 items before).
- Keep state: `items`, `page`/`cursor`, `isLoadingMore`, `hasReachedEnd`, `error`.
- Guard against duplicate requests while one is in flight.
- Prefer **cursor-based** pagination from the API to avoid duplicates/missing items when data changes.
- Show a loader/error-retry item at the bottom; support pull-to-refresh that resets state.
- Package option: `infinite_scroll_pagination`.
@@AR
اسمع للسكرول ولما توصل قرب الآخر اطلب الصفحة الجاية. احفظ في الـ state الليستة ورقم الصفحة أو الـ cursor وهل بيحمّل وهل خلص. امنع إنك تبعت ريكوستين في نفس الوقت، والأفضل cursor pagination، وحط loader أو retry في الآخر وpull-to-refresh.
@@CODE
```dart
class FeedCubit extends Cubit<FeedState> {
  FeedCubit(this._repo) : super(const FeedState());
  final FeedRepository _repo;

  Future<void> loadMore() async {
    if (state.isLoading || state.hasReachedEnd) return;
    emit(state.copyWith(isLoading: true));
    try {
      final page = await _repo.getFeed(cursor: state.cursor);
      emit(state.copyWith(
        items: [...state.items, ...page.items],
        cursor: page.nextCursor,
        hasReachedEnd: page.nextCursor == null,
        isLoading: false,
      ));
    } catch (e) {
      emit(state.copyWith(isLoading: false, error: '$e'));
    }
  }
}

// in the list:
// itemBuilder: (_, i) {
//   if (i >= state.items.length - 3) context.read<FeedCubit>().loadMore();
//   ...
// }
```

@@@ sc-03 | senior | chat
@@Q
How would you architect a real-time chat feature?
@@QAR
إزاي تصمّم الـ architecture لـ feature شات real-time؟
@@A
- **Transport**: WebSocket (or Firestore/Supabase realtime) for live messages; REST for history pagination.
- **Data**: local DB cache of conversations/messages for instant open and offline reading; messages stream from the DB.
- **Sending**: insert locally with status `sending` + client UUID → send → update to `sent`/`delivered`/`read` from server acks; retry on failure.
- **UI**: reversed `ListView.builder` for performance, paginate older messages upward, typing indicators, read receipts.
- **Push notifications** (FCM/APNs) when the app is backgrounded; deep link to the conversation.
- Media upload with progress, compressed images, and E2E encryption if required.
- State: one bloc per conversation + a global connection manager.
@@AR
استخدم WebSocket للرسايل اللحظية وREST للتاريخ. خزّن الرسايل محلياً عشان الفتح يبقى فوري. لما تبعت رسالة احفظها بحالة sending مع UUID وحدّث الحالة لما السيرفر يأكد. استخدم ListView معكوسة، وpush notifications لما التطبيق مقفول، ورفع ميديا مع progress.

@@@ sc-04 | mid | debugging
@@Q
Your app works on Android but fails to build after an Xcode upgrade. How do you approach it?
@@QAR
التطبيق شغال على Android بس الـ build بيفشل بعد ما عملت upgrade لـ Xcode. هتتعامل إزاي؟
@@A
1. Read the actual build error (`flutter build ios -v` or open `ios/Runner.xcworkspace` in Xcode).
2. Update tooling: `flutter upgrade`, `flutter clean`, `cd ios && pod repo update && pod install`.
3. Check the **iOS deployment target** in `Podfile` and project settings — newer Xcode drops old targets.
4. Update plugins whose native code breaks with the new SDK; check their GitHub issues.
5. Delete `Pods/`, `Podfile.lock`, DerivedData if caches are stale.
6. Pin a known-good Xcode in CI and upgrade deliberately.
@@AR
اقرا الخطأ الحقيقي بـ -v أو افتح المشروع في Xcode. اعمل flutter upgrade وclean وpod install. شوف الـ deployment target في الـ Podfile لأن Xcode الجديد بيلغي الإصدارات القديمة. حدّث الـ plugins اللي بتضرب، وامسح Pods وDerivedData لو الكاش بايظ، وثبّت نسخة Xcode في الـ CI.

@@@ sc-05 | senior | large-lists, performance
@@Q
A screen with a long product list scrolls badly on low-end Android devices. What do you do?
@@QAR
شاشة فيها list طويلة من المنتجات والـ scroll فيها وحش على أجهزة Android الضعيفة. هتعمل ايه؟
@@A
1. Reproduce in **profile mode** on the low-end device; open DevTools Performance to see if UI or raster thread is slow.
2. UI thread: check rebuilds (whole list rebuilding on every state change?), heavy `build` work, missing `const`, non-lazy lists, `shrinkWrap`.
3. Raster thread: oversized images (use `cacheWidth`), `Opacity`/clips/shadows causing `saveLayer`, complex gradients.
4. Use `ListView.builder` with `itemExtent`, cache images, paginate.
5. Move JSON parsing off the UI isolate.
6. Re-measure after each change.
@@AR
اعمل reproduce في profile mode على الجهاز الضعيف وشوف المشكلة في الـ UI ولا الـ raster. لو UI: الليستة كلها بتعمل rebuild؟ فيه شغل تقيل في build؟ لو raster: صور كبيرة أو Opacity وظلال كتير. استخدم ListView.builder مع itemExtent، وصغّر الصور، وقسّم الصفحات، وparse في isolate، وقيس بعد كل تعديل.

@@@ sc-07 | mid | forms
@@Q
How would you build a multi-step form (checkout/registration) that keeps data between steps?
@@QAR
إزاي تعمل multi-step form (checkout أو تسجيل) بتحتفظ بالـ data بين الخطوات؟
@@A
- Hold the whole form data in **one state object** in a cubit/notifier scoped above the steps (or a `StatefulShellRoute`/`PageView`).
- Validate each step before moving on (`Form` + `GlobalKey<FormState>` or validation in the cubit).
- Keep `TextEditingController`s in the step widgets but sync values into the cubit `onChanged`.
- Persist a draft locally if the flow is long, so the user can resume.
- Submit once at the end; handle server validation errors by jumping to the right step.
@@AR
خلي كل بيانات الفورم في state واحدة في cubit فوق كل الخطوات. اعمل validation لكل خطوة قبل ما تنقل، وخزّن draft محلياً لو الفورم طويل، وابعت مرة واحدة في الآخر، ولو السيرفر رجّع خطأ ودّي المستخدم للخطوة الصح.

@@@ sc-08 | senior | push-notifications
@@Q
How do you implement push notifications end to end?
@@QAR
إزاي تعمل الـ push notifications من الأول للآخر؟
@@A
- **FCM** (`firebase_messaging`) for Android and iOS (APNs key configured in Firebase).
- Request permission (iOS / Android 13+), get the **FCM token**, send it to your backend linked to the user; handle `onTokenRefresh`.
- Handle three states: **foreground** (`onMessage` — show with `flutter_local_notifications`), **background** (`onBackgroundMessage` top-level handler), **terminated** (`getInitialMessage`).
- On tap, read the payload and navigate (deep link via the router).
- Use topics or server-side targeting; delete the token on logout.
@@AR
استخدم FCM واظبط مفتاح APNs. اطلب الإذن، وخد التوكن وابعته للسيرفر مربوط بالمستخدم وحدّثه لو اتغير. اتعامل مع التلات حالات: التطبيق مفتوح وظاهر، وفي الخلفية، ومقفول خالص. ولما المستخدم يدوس ودّيه للصفحة الصح، وامسح التوكن عند الـ logout.

@@@ sc-09 | mid | localization
@@Q
How do you add localization and RTL (Arabic) support?
@@QAR
إزاي تضيف localization ودعم RTL (عربي)؟
@@A
- Use `flutter_localizations` + `intl` with **ARB files** (`app_en.arb`, `app_ar.arb`) and `flutter gen-l10n` to generate a typed `AppLocalizations` class.
- Set `supportedLocales` and `localizationsDelegates` in `MaterialApp`.
- RTL comes from `Directionality` automatically for Arabic. Use **directional** widgets/props: `EdgeInsetsDirectional`, `AlignmentDirectional`, `PositionedDirectional`, `start`/`end` instead of `left`/`right`.
- Mirror directional icons; test with the Arabic locale and long strings; handle plurals and number/date formatting with `intl`.
@@AR
استخدم flutter_localizations وملفات ARB لكل لغة وgen-l10n يولدلك كلاس typed. العربي بيقلب الاتجاه لوحده، بس لازم تستخدم EdgeInsetsDirectional وstart/end بدل left/right، واقلب الأيقونات اللي ليها اتجاه، واختبر بالعربي ونصوص طويلة والجمع والتواريخ.
@@CODE
```dart
MaterialApp(
  localizationsDelegates: AppLocalizations.localizationsDelegates,
  supportedLocales: AppLocalizations.supportedLocales,
  home: Padding(
    padding: const EdgeInsetsDirectional.only(start: 16), // flips in RTL
    child: Builder(builder: (context) => Text(AppLocalizations.of(context)!.hello)),
  ),
);
```

@@@ sc-10 | senior | behavioral
@@Q
Tell me about a hard bug or technical decision you made in a Flutter project.
@@QAR
احكيلي عن bug صعب أو قرار تقني خدته في مشروع Flutter.
@@A
Use the **STAR** structure:
- **Situation** — the app/feature and constraints.
- **Task** — what you were responsible for.
- **Action** — concrete technical steps: how you measured, hypotheses, what you tried, trade-offs (e.g. "chose Bloc over Riverpod because...", "found a leak with heap snapshots...").
- **Result** — measurable outcome (crash rate down X%, startup −40%, frames under 16 ms) and what you learned.

Prepare 2–3 such stories in advance: a performance fix, an architecture decision, and a production incident.
@@AR
جاوب بطريقة STAR: الموقف، والمهمة بتاعتك، والخطوات اللي عملتها بالتفصيل التقني والـ trade-offs، والنتيجة بأرقام زي نسبة الكراش قلت قد إيه. حضّر 2 أو 3 قصص: مشكلة أداء، وقرار معماري، ومشكلة في الـ production.

@@@ sc-11 | senior | api-versioning
@@Q
The backend is moving from API v1 to v2, but old app versions are still in users' hands. How do you handle it?
@@QAR
الباك إند بينقل من API v1 لـ v2، بس لسه فيه مستخدمين معاهم نسخ قديمة من التطبيق. هتتعامل إزاي؟
@@A
- Keep the change behind the **data layer**: new DTOs + mappers to the same domain entities, so UI and business logic don't change.
- Parse defensively: tolerate unknown fields and missing optional fields; don't crash on new enum values (map to `unknown`).
- Coordinate with the backend: keep v1 alive until old versions drop below a threshold; send the app version in headers so the server can adapt.
- Use a **minimum supported version** check (Remote Config) to force-update very old clients.
- Roll out behind a feature flag and monitor errors.
@@AR
خلي التغيير جوه الـ data layer: DTOs جديدة بتتحول لنفس الـ entities فالـ UI مش هيتغير. اعمل parse مرن يستحمل فيلدز جديدة أو ناقصة. اتفق مع الباك إند يسيب v1 لحد ما النسخ القديمة تقل، وابعت رقم الإصدار في الـ headers، واعمل تحديث إجباري للنسخ القديمة جداً، ونزّل التغيير ورا feature flag.
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ sc-12 | senior | team, structure
@@Q
How would you structure a Flutter project for a team of 10 developers?
@@QAR
إزاي تنظّم مشروع Flutter لفريق من 10 developers؟
@@A
- **Feature-first** structure (or feature packages in a pub workspace/melos monorepo) so teams own features and merge conflicts drop.
- A shared **design system** package (theme, tokens, components) and **core** packages (network, storage, analytics, routing).
- One agreed **state management** approach and architecture, documented with an example feature and a code generator/template (`mason` bricks).
- Strict `analysis_options.yaml` lints, formatting and tests enforced in **CI**; PR reviews with CODEOWNERS.
- Clear dependency rules (features don't import each other), DI at the composition root, and ADRs (architecture decision records) for big choices.
@@AR
استخدم feature-first أو packages لكل فيتشر عشان كل فريق يمسك فيتشر والتعارضات تقل. اعمل package للـ design system وpackages للـ core. اتفقوا على state management واحد ووثقوه بمثال وقالب mason. lints صارمة وتستات في الـ CI وCODEOWNERS، وقواعد إن الفيتشرز ماتستوردش بعض، ووثّق القرارات الكبيرة.
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h
- debasmitasarkar/flutter_interview_topics (GitHub) | https://github.com/debasmitasarkar/flutter_interview_topics

@@@ sc-13 | mid | behavioral, disagreement
@@Q
How do you handle a technical disagreement with a teammate or tech lead?
@@QAR
إزاي تتعامل مع خلاف تقني مع زميل أو مع الـ tech lead؟
@@A
Show you focus on the **problem, not the person**:
1. Understand their reasoning first; ask what constraints they're optimising for.
2. Bring **evidence**: a small spike/prototype, benchmarks, docs, or the cost of each option.
3. Agree on decision criteria (performance, maintainability, deadline) and who decides.
4. Once decided, **disagree and commit** — support the decision fully, and revisit with data if problems appear.

Give a short real example using STAR.
@@AR
وضّح إنك بتركز على المشكلة مش الشخص: افهم وجهة نظره الأول، وهات أدلة زي prototype أو أرقام، واتفقوا على معايير القرار ومين بيقرر، وبعد القرار التزم بيه حتى لو مش رأيك وارجع للموضوع بالأرقام لو ظهرت مشاكل. وادّي مثال حقيقي بطريقة STAR.
@@SOURCE
- debasmitasarkar/flutter_interview_topics (GitHub) | https://github.com/debasmitasarkar/flutter_interview_topics

@@@ sc-14 | junior | behavioral, questions
@@Q
"Do you have any questions for us?" — what should you ask at the end of the interview?
@@QAR
"عندك أي أسئلة لينا؟": المفروض تسأل ايه في آخر الإنترفيو؟
@@A
Always ask 2–3 questions; it shows interest and helps you evaluate the job:
- What does the Flutter architecture/state management look like, and how are decisions made?
- How do you test and release (CI/CD, release cadence, code review)?
- What would success look like in my first 3 months?
- What's the biggest technical challenge the team faces right now?
- How is the team structured (mobile only, native devs, designers, backend)?
@@AR
اسأل دايماً سؤالين أو تلاتة، ده بيبين اهتمامك وبيساعدك تقيّم الشغل: الـ architecture والـ state management عندهم إيه، بيختبروا وينشروا إزاي، النجاح في أول 3 شهور شكله إيه، أكبر تحدي تقني عندهم، والفريق متقسم إزاي.
@@SOURCE
- debasmitasarkar/flutter_interview_topics (GitHub) | https://github.com/debasmitasarkar/flutter_interview_topics

@@@ sc-15 | mid | images, upload
@@Q
How would you implement an image picker that crops, compresses and uploads a photo with a progress bar?
@@QAR
إزاي تعمل image picker بيعمل crop وcompress وupload للصورة مع progress bar؟
@@A
1. **Pick**: `image_picker` (camera/gallery). Handle permission denial and user cancel (`null`).
2. **Crop**: `image_cropper` with a fixed aspect ratio if needed (e.g. 1:1 avatar).
3. **Compress/resize**: `flutter_image_compress` to e.g. max 1080px, quality 80, JPEG/WebP — fixes EXIF rotation and shrinks a 5 MB photo to ~200 KB. Do heavy work off the UI thread.
4. **Upload with progress**: dio `onSendProgress` with `FormData`/`MultipartFile`, or Firebase Storage `UploadTask.snapshotEvents` (`bytesTransferred / totalBytes`).
5. **UX**: preview immediately, show progress, allow **cancel** (`CancelToken` / `task.cancel()`), retry on failure, and only save the URL to the profile after upload succeeds.
@@AR
اختار الصورة بـ image_picker واتعامل مع الرفض والإلغاء، وقصّها بـ image_cropper، واضغطها وصغّرها بـ flutter_image_compress فالـ 5 ميجا تبقى 200 كيلو، وارفعها بـ dio مع onSendProgress أو Firebase Storage. اعرض الصورة على طول مع progress، واسمح بالإلغاء والإعادة، واحفظ الرابط بعد ما الرفع ينجح بس.
@@CODE
```dart
Future<String> uploadAvatar(File file, void Function(double) onProgress, CancelToken token) async {
  final compressed = await FlutterImageCompress.compressAndGetFile(
    file.path,
    '${file.parent.path}/avatar_small.jpg',
    minWidth: 1080,
    minHeight: 1080,
    quality: 80,
  );
  final form = FormData.fromMap({
    'avatar': await MultipartFile.fromFile(compressed!.path, filename: 'avatar.jpg'),
  });
  final res = await dio.post(
    '/me/avatar',
    data: form,
    cancelToken: token,
    onSendProgress: (sent, total) => onProgress(sent / total),
  );
  return res.data['url'] as String;
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 13 | https://dev.to/anurag_dev/flutter-interview-questions-part-13-real-world-scenarios-system-design-4ofn

@@@ sc-16 | senior | payments
@@Q
How would you implement a payment flow (Stripe, Paymob…) with proper error handling?
@@QAR
إزاي تعمل payment flow (Stripe أو Paymob…) مع error handling صح؟
@@A
- **Never handle raw card data yourself** — use the provider's SDK / payment sheet / hosted page (keeps you out of PCI scope).
- **Server creates the payment** (payment intent / order) with the amount computed **server-side**; the app never sends the price as truth.
- App opens the payment UI with the client secret / payment key, handles **3-D Secure** and redirects.
- **The source of truth is the server webhook**, not the app's "success" callback (the app can be killed mid-payment). After returning, the app **polls/fetches order status** from your backend.
- Use an **idempotency key** so retries or double taps don't charge twice; disable the pay button while processing.
- Handle every outcome: success, failed, cancelled by user, pending, network lost mid-flow — and show clear messages.
- Store-sold digital goods must use **in-app purchases** (store policies).
@@AR
أوعى تمسك بيانات الكارت بنفسك، استخدم الـ SDK أو صفحة المزوّد. السيرفر هو اللي يعمل الدفع ويحسب المبلغ. التطبيق يفتح شاشة الدفع ويتعامل مع 3D Secure. الحقيقة بتيجي من الـ webhook على السيرفر مش من callback التطبيق، فبعد الرجوع اسأل السيرفر عن حالة الطلب. استخدم idempotency key عشان الضغطتين ميخصموش مرتين، واتعامل مع كل الحالات. والحاجات الرقمية لازم in-app purchase.
@@SOURCE
- dev.to — Flutter Interview Questions Part 13 | https://dev.to/anurag_dev/flutter-interview-questions-part-13-real-world-scenarios-system-design-4ofn
- Glassdoor — Zetaton Flutter Developer interview (Cairo) | https://www.glassdoor.ca/Interview/Zetaton-Flutter-Developer-Interview-Questions-EI_IE6159626.0,7_KO8,25.htm

@@@ sc-17 | mid | biometrics, security
@@Q
How would you implement biometric login (fingerprint / Face ID)?
@@QAR
إزاي تعمل biometric login (بصمة أو Face ID)؟
@@A
- Use `local_auth`: check `canCheckBiometrics` / `getAvailableBiometrics()`, then `authenticate(localizedReason: ...)`.
- Native setup: `NSFaceIDUsageDescription` in `Info.plist`; on Android `USE_BIOMETRIC` permission and `MainActivity` extending `FlutterFragmentActivity`.
- **Biometrics only unlock something local** — they don't prove identity to your server. The usual design: after a normal login, store the refresh token in **secure storage** (Keystore/Keychain); biometric success releases it and you refresh the session.
- Always offer a **fallback** (PIN/password), handle lockout after failed attempts, and re-verify when biometrics enrolment changes.
@@AR
استخدم local_auth واتشيك إن الجهاز بيدعم وبعدين authenticate، وظبط Info.plist وFlutterFragmentActivity. البصمة بتفتح حاجة محلية بس مش بتثبت هويتك للسيرفر، فالتصميم المعتاد إنك بعد أول login تحفظ الـ refresh token في secure storage والبصمة هي اللي تفتحه. ودايماً فيه بديل PIN، واتعامل مع القفل بعد محاولات فاشلة.
@@CODE
```dart
final auth = LocalAuthentication();

Future<bool> unlockWithBiometrics() async {
  if (!await auth.canCheckBiometrics) return false;
  try {
    return await auth.authenticate(localizedReason: 'Unlock your account');
  } on PlatformException {
    return false; // not enrolled, locked out, etc. -> show PIN fallback
  }
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 13 | https://dev.to/anurag_dev/flutter-interview-questions-part-13-real-world-scenarios-system-design-4ofn

@@@ sc-18 | senior | maps, location
@@Q
How would you build a map with custom markers, clustering and live location tracking?
@@QAR
إزاي تعمل خريطة فيها custom markers وclustering وتتبع اللوكيشن لايف؟
@@A
- **Map**: `google_maps_flutter` (or `flutter_map` with OpenStreetMap tiles to avoid Google costs).
- **Custom markers**: render an asset or a widget to bytes once and cache the `BitmapDescriptor` — don't regenerate per rebuild.
- **Clustering**: the plugin's cluster manager, or `flutter_map` with a supercluster plugin; for thousands of points, cluster on the server or load by visible bounds (`onCameraIdle` + debounce).
- **Live tracking**: `geolocator.getPositionStream` with `distanceFilter` (e.g. 10 m) and suitable accuracy to save battery; animate the marker smoothly between points; move the camera only if the user hasn't panned away.
- **Permissions**: when-in-use vs background location (strict store review), and a foreground service on Android for background tracking.
- Courier apps: courier sends location to the backend; customers receive it via WebSocket/Firestore.
@@AR
استخدم google_maps_flutter أو flutter_map. الماركرز المخصصة اعملها مرة واحدة واعملها كاش. للـ clustering استخدم الـ cluster manager، ولو النقط آلاف اعمله على السيرفر أو حمّل حسب الجزء الظاهر. للتتبع الحي استخدم getPositionStream مع distanceFilter عشان البطارية، وحرّك الماركر بنعومة، ومتحركش الكاميرا لو المستخدم بيتحرك في الخريطة. وخلي بالك من صلاحيات الموقع في الخلفية.
@@CODE
```dart
final positions = Geolocator.getPositionStream(
  locationSettings: const LocationSettings(
    accuracy: LocationAccuracy.high,
    distanceFilter: 10, // meters — fewer updates, less battery
  ),
);

_sub = positions.listen((p) {
  setState(() => _courier = LatLng(p.latitude, p.longitude));
  if (_followCourier) {
    _mapController?.animateCamera(CameraUpdate.newLatLng(_courier));
  }
});
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 13 | https://dev.to/anurag_dev/flutter-interview-questions-part-13-real-world-scenarios-system-design-4ofn
- Glassdoor — Zetaton Flutter Developer interview (Cairo) | https://www.glassdoor.ca/Interview/Zetaton-Flutter-Developer-Interview-Questions-EI_IE6159626.0,7_KO8,25.htm

@@@ sc-19 | mid | local-notifications
@@Q
How do you schedule local notifications (reminders)?
@@QAR
إزاي تعمل schedule لـ local notifications (تذكيرات)؟
@@A
- `flutter_local_notifications` with `zonedSchedule` and the `timezone` package so reminders fire at the right local time across DST changes.
- **Permissions**: Android 13+ needs `POST_NOTIFICATIONS` at runtime; exact alarms on Android 12+ need `SCHEDULE_EXACT_ALARM` (or use inexact scheduling); iOS asks on first request.
- Create Android **notification channels** (importance, sound).
- Keep a stable **id** per reminder so you can update/cancel it; iOS keeps only **64** pending notifications, so schedule a rolling window.
- Handle taps (`onDidReceiveNotificationResponse`) to deep-link into the right screen, and reschedule after device reboot/app update.
@@AR
استخدم flutter_local_notifications مع zonedSchedule وباكدج timezone عشان الوقت يبقى صح. اطلب صلاحية الإشعارات في أندرويد 13 وصلاحية exact alarm في 12 وما بعده، واعمل notification channels، واستخدم id ثابت لكل تذكير عشان تعدله أو تلغيه. iOS بيحتفظ بـ 64 إشعار بس، واتعامل مع الضغط عشان يفتح الشاشة الصح.
@@CODE
```dart
await notifications.zonedSchedule(
  reminder.id,
  'Time to practice',
  reminder.title,
  tz.TZDateTime.from(reminder.at, tz.local),
  const NotificationDetails(
    android: AndroidNotificationDetails('reminders', 'Reminders', importance: Importance.high),
    iOS: DarwinNotificationDetails(),
  ),
  androidScheduleMode: AndroidScheduleMode.inexactAllowWhileIdle,
  payload: '/reminders/${reminder.id}',
);
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 13 | https://dev.to/anurag_dev/flutter-interview-questions-part-13-real-world-scenarios-system-design-4ofn

@@@ sc-20 | senior | system-design, delivery
@@Q
Design the architecture of a food delivery app (customer side).
@@QAR
صمّم الـ architecture لتطبيق توصيل أكل (ناحية العميل).
@@A
**Clarify scope first** (customer app only? cities? scale?). Then:
- **Features → modules**: auth, restaurant discovery/search, menu & cart, checkout/payments, order tracking, profile/addresses, notifications, reviews.
- **Architecture**: feature-first packages, clean layers, Bloc/Riverpod, a design-system package, go_router with deep links (`/order/123`).
- **Data**: REST/GraphQL for catalogue with **pagination and caching** (stale-while-revalidate); images via CDN with sized URLs; the **cart persisted locally** and validated by the server at checkout (prices/availability change).
- **Real-time tracking**: order status + courier location via WebSocket/Firestore, FCM for status changes when backgrounded, map with smooth marker animation.
- **Payments**: server-created payments, webhooks as truth, idempotency.
- **Reliability**: offline banners, retries, feature flags, force update, Crashlytics, analytics funnel (menu → cart → checkout).
- **Performance**: lazy lists, image sizing, startup budget.
@@AR
اسأل الأول عن النطاق. بعدين قسّم الفيتشرز لـ modules: الدخول، البحث عن المطاعم، المنيو والسلة، الدفع، تتبع الطلب، البروفايل، الإشعارات. استخدم feature-first وclean architecture وdesign system وgo_router. الكتالوج بـ pagination وكاش، والسلة محفوظة محلياً والسيرفر يتأكد منها وقت الدفع. التتبع بـ WebSocket أو Firestore وFCM. والدفع من السيرفر مع webhooks. وزوّد feature flags وCrashlytics وanalytics.
@@SOURCE
- dev.to — Flutter Interview Questions Part 13 | https://dev.to/anurag_dev/flutter-interview-questions-part-13-real-world-scenarios-system-design-4ofn

@@@ sc-21 | senior | logging, errors, global
@@Q
How do you catch all errors globally in a Flutter app, and how would you design the error handling and logging strategy for production?
@@QAR
إزاي تمسك كل الأخطاء globally في تطبيق Flutter، وإزاي تصمّم استراتيجية الـ error handling والـ logging للـ production؟
@@A
**Global capture** — errors come from two places:
- **Framework errors** (build/layout/paint): `FlutterError.onError`.
- **Uncaught async/Dart errors**: `PlatformDispatcher.instance.onError` (return `true` to mark handled). `runZonedGuarded` is the older approach.
- Errors in other isolates need `Isolate.addErrorListener`. Customise `ErrorWidget.builder` so release users see a friendly widget instead of a grey box.

**Strategy**
- **Layers**: data layer converts exceptions to typed failures; presentation maps failures to user-friendly, localised messages (never show raw exceptions).
- Send everything to Crashlytics/Sentry with stack traces and **symbol files** uploaded for obfuscated builds.
- **Logger abstraction** (`AppLogger` with debug/info/warn/error) so you can swap backends; verbose logs only in debug; **breadcrumbs** (screen views, key actions) attached to crash reports.
- **Context**: app version, flavor, pseudonymous user id, request/correlation id to match backend logs.
- **Privacy**: scrub tokens, passwords and PII before logging.
- **Non-fatal errors** recorded too (failed payments, parsing errors), with alerts/dashboards on crash-free rate.
@@AR
فيه نوعين أخطاء: أخطاء الفريمورك تمسكها بـ FlutterError.onError، وأخطاء الـ async اللي محدش مسكها بـ PlatformDispatcher.instance.onError، وغيّر ErrorWidget.builder عشان المستخدم يشوف شاشة لطيفة. الـ data layer تحوّل الـ exceptions لـ failures والـ UI تعرض رسالة مفهومة. ابعت كله لـ Crashlytics أو Sentry مع ملفات الرموز، واعمل logger abstraction وbreadcrumbs، وزوّد رقم الإصدار والـ correlation id، وامسح أي توكن أو بيانات شخصية قبل الـ log، وسجّل الأخطاء غير القاتلة وراقب الـ crash-free rate.
@@CODE
```dart
Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  FlutterError.onError = (details) {
    FlutterError.presentError(details);
    crashReporter.record(details.exception, details.stack);
  };

  PlatformDispatcher.instance.onError = (error, stack) {
    crashReporter.record(error, stack);
    return true;
  };

  ErrorWidget.builder = (details) => const Center(child: Text('Something went wrong'));

  runApp(const App());
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 13 | https://dev.to/anurag_dev/flutter-interview-questions-part-13-real-world-scenarios-system-design-4ofn
- dev.to — Flutter Interview Questions Part 14 | https://dev.to/anurag_dev/flutter-interview-questions-part-14-flutter-3x-latest-features-rapid-fire-413o
- debasmitasarkar/flutter_interview_topics (GitHub) | https://github.com/debasmitasarkar/flutter_interview_topics

@@@ sc-22 | senior | video
@@Q
How would you build a video player with custom controls and picture-in-picture?
@@QAR
إزاي تعمل video player بـ custom controls وpicture-in-picture؟
@@A
- **Player**: `video_player` (official, basic), or `media_kit` / `chewie`-style wrappers for richer formats and controls; HLS/DASH streams for adaptive quality.
- **Custom controls**: a `Stack` with the video and an overlay that listens to the controller's value (`position`, `duration`, `isPlaying`, `isBuffering`) — use `ValueListenableBuilder` so only the controls rebuild, auto-hide after a few seconds, seek bar, double-tap to skip, fullscreen with orientation changes.
- **Picture-in-picture** needs native support: Android `android:supportsPictureInPicture="true"` + entering PiP from the activity; iOS `AVPictureInPictureController` (+ background audio mode). Use a plugin or a small platform channel.
- **Lifecycle**: pause on background (unless PiP/background audio), dispose controllers, keep the screen awake while playing (`wakelock_plus`).
@@AR
استخدم video_player أو media_kit، ومع HLS عشان الجودة تتغير حسب النت. الكنترولز اعملها overlay فوق الفيديو بتسمع لحالة الـ controller بـ ValueListenableBuilder عشان الكنترولز بس اللي تعمل rebuild، وتختفي لوحدها. الـ PiP محتاج native: إعداد في AndroidManifest وAVPictureInPictureController في iOS. ووقف الفيديو في الخلفية واعمل dispose وخلي الشاشة صاحية.
@@CODE
```dart
ValueListenableBuilder<VideoPlayerValue>(
  valueListenable: controller,
  builder: (context, v, _) => Row(
    children: [
      IconButton(
        icon: Icon(v.isPlaying ? Icons.pause : Icons.play_arrow),
        onPressed: v.isPlaying ? controller.pause : controller.play,
      ),
      Expanded(
        child: Slider(
          value: v.position.inMilliseconds.clamp(0, v.duration.inMilliseconds).toDouble(),
          max: v.duration.inMilliseconds.toDouble().clamp(1, double.infinity),
          onChanged: (ms) => controller.seekTo(Duration(milliseconds: ms.round())),
        ),
      ),
    ],
  ),
);
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 13 | https://dev.to/anurag_dev/flutter-interview-questions-part-13-real-world-scenarios-system-design-4ofn

@@@ sc-24 | mid | forms, validation
@@Q
How do you handle complex form validation with dependent fields?
@@QAR
إزاي تتعامل مع form validation معقد فيه fields معتمدة على بعض؟
@@A
- Keep form values in **one state object** (Cubit/Notifier); validators are **pure functions** that receive the whole form, so cross-field rules are easy: "confirm password matches", "end date after start date", "VAT number required if business account".
- Revalidate dependent fields when their dependency changes (changing start date re-checks end date).
- `Form` + `TextFormField(validator:)` with `AutovalidateMode.onUserInteraction` for inline errors, or libraries like `reactive_forms` / `flutter_form_builder` for large forms.
- Disable submit until valid (or validate all on submit and scroll to the first error).
- Map **server-side validation errors** back to fields.
@@AR
خلي قيم الفورم في state واحدة، والـ validators دوال بتاخد الفورم كله فالقواعد اللي بين الحقول تبقى سهلة زي تأكيد الباسورد أو تاريخ النهاية بعد البداية. لما حقل يتغير اعمل validation تاني للحقول المعتمدة عليه، واستخدم AutovalidateMode.onUserInteraction، واربط أخطاء السيرفر بالحقول.
@@CODE
```dart
class SignupForm {
  const SignupForm({this.password = '', this.confirm = '', this.isBusiness = false, this.vat = ''});
  final String password, confirm, vat;
  final bool isBusiness;

  String? get confirmError => confirm != password ? 'Passwords do not match' : null;
  String? get vatError => isBusiness && vat.trim().isEmpty ? 'VAT number is required' : null;
  bool get isValid => password.length >= 8 && confirmError == null && vatError == null;
}

void main() {
  const f = SignupForm(password: 'secret123', confirm: 'secret12', isBusiness: true);
  print(f.confirmError); // Passwords do not match
  print(f.vatError);     // VAT number is required
  print(f.isValid);      // false
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 13 | https://dev.to/anurag_dev/flutter-interview-questions-part-13-real-world-scenarios-system-design-4ofn

@@@ sc-25 | junior | onboarding
@@Q
How would you implement an onboarding flow with next, back and skip, shown only on first launch?
@@QAR
إزاي تعمل onboarding فيه next وback وskip، ويظهر أول مرة بس؟
@@A
- `PageView` with a `PageController`; buttons call `nextPage`/`previousPage`; show back only after page 0 and "Get started" on the last page; page indicators from `onPageChanged`.
- **Skip** and **finish** both set a persisted flag (`onboarding_seen = true` in SharedPreferences) and navigate to login/home with `go` (replace, so back doesn't return to onboarding).
- Decide the first screen with a router **redirect** reading the flag at startup.
- Keep it short, support RTL (page direction flips), and track completion/skip in analytics.
@@AR
استخدم PageView مع PageController والزراير تنقل قدام وورا، وزرار رجوع بعد أول صفحة، و"ابدأ" في الآخر. التخطي والإنهاء الاتنين يحفظوا flag في SharedPreferences وينقلوا بـ go عشان الرجوع مايرجعش للـ onboarding، والراوتر يقرر أول شاشة حسب الـ flag. وادعم RTL.
@@CODE
```dart
Future<void> _finish(BuildContext context) async {
  final prefs = await SharedPreferences.getInstance();
  await prefs.setBool('onboarding_seen', true);
  if (context.mounted) context.go('/login');
}

// GoRouter redirect:
// if (!onboardingSeen && state.matchedLocation != '/onboarding') return '/onboarding';
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 13 | https://dev.to/anurag_dev/flutter-interview-questions-part-13-real-world-scenarios-system-design-4ofn

@@@ sc-26 | junior | settings, preferences
@@Q
How would you build a settings screen (theme, language, notifications) that persists preferences?
@@QAR
إزاي تعمل شاشة settings (الـ theme واللغة والإشعارات) بتحفظ الاختيارات؟
@@A
- `SettingsRepository` wraps storage (`SharedPreferencesAsync` / `SharedPreferencesWithCache`, or a local DB) and exposes typed getters/setters.
- `SettingsCubit` loads settings at startup (before `runApp` or with a splash) and emits a `Settings` state.
- Apply app-wide settings **at the top**: `MaterialApp(themeMode: settings.themeMode, locale: settings.locale)` listening to the cubit, so changes apply instantly without restart.
- Use `SwitchListTile`, `RadioListTile`, etc.; group sections; include "System default" options.
- Optionally sync to the server for multi-device users; sensitive settings in secure storage.
@@AR
اعمل SettingsRepository فوق SharedPreferences، وSettingsCubit يحمّل الإعدادات في البداية. طبّق الثيم واللغة على مستوى MaterialApp عشان التغيير يظهر على طول من غير restart. استخدم SwitchListTile وغيره، وضيف اختيار "حسب النظام"، وممكن تزامنها مع السيرفر.
@@CODE
```dart
BlocBuilder<SettingsCubit, Settings>(
  builder: (context, s) => MaterialApp.router(
    routerConfig: router,
    themeMode: s.themeMode,
    locale: s.locale,           // null = follow the system
    theme: lightTheme,
    darkTheme: darkTheme,
  ),
);
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 13 | https://dev.to/anurag_dev/flutter-interview-questions-part-13-real-world-scenarios-system-design-4ofn

@@@ sc-27 | junior | take-home, career
@@Q
Take-home task: "Build a small e-commerce app from this API in 3 days." How do you approach it, and what do reviewers look at?
@@QAR
تاسك take-home: "اعمل تطبيق e-commerce صغير من الـ API ده في 3 أيام". هتبدأ إزاي، واللي بيراجعوا بيبصوا على ايه؟
@@A
Common in Egyptian company interviews. Reviewers judge **engineering quality**, not feature count:
- **Read the brief twice**; list must-haves vs nice-to-haves; ask questions early.
- **Structure**: clean, consistent architecture (feature folders, repository, state management you can explain) — not over-engineered.
- **Core flows done well**: list with pagination, details, cart, loading/error/empty states, pull-to-refresh.
- **Quality signals**: meaningful names, no warnings (`flutter analyze`), a few unit/widget tests, environment config, no secrets committed.
- **Git history** with small, clear commits.
- **README**: how to run, architecture decisions, trade-offs, what you'd do with more time, screenshots/GIF.
- Deliver on time; a polished smaller scope beats a buggy big one.
@@AR
ده منتشر في انترفيوهات الشركات في مصر، والمراجعين بيبصوا على جودة الهندسة مش عدد الفيتشرز. اقرا المطلوب كويس وافصل الأساسي عن الإضافي، واعمل architecture نضيفة تقدر تشرحها من غير مبالغة، واعمل الـ flows الأساسية كويس مع حالات التحميل والخطأ والفاضي، ومفيش warnings، وشوية تستات، وcommits واضحة، وREADME فيه طريقة التشغيل والقرارات. وسلّم في المعاد.
@@SOURCE
- Glassdoor — AMIT Software interview | https://www.glassdoor.com.au/Interview/AMIT-Software-Interview-E1814912-RVW78317214.htm

@@@ sc-28 | junior | behavioral, portfolio
@@Q
"Show us your previous work" / "Tell me about a project you're proud of." How should you answer?
@@QAR
"ورّينا شغلك اللي فات" أو "احكيلي عن مشروع فخور بيه". المفروض تجاوب إزاي؟
@@A
Pick **one or two** projects and tell a clear story:
- **What** the app does and **who** uses it (downloads/users if public).
- **Your part** specifically — "I built the offline sync and the checkout flow", not "we built an app".
- **One technical challenge** and how you solved it (architecture choice, performance fix, tricky integration like maps or payments).
- **Result** — numbers if possible (crash rate, load time, rating).
- Have it **ready to show**: store links, a demo video, or a clean GitHub repo with README and screenshots.
@@AR
اختار مشروع أو اتنين واحكي قصة واضحة: التطبيق بيعمل إيه ومين بيستخدمه، وإنت بالظبط عملت إيه، وتحدي تقني واحد حليته إزاي، والنتيجة بأرقام لو ينفع. وجهّز روابط الستور أو فيديو أو GitHub نضيف فيه README وصور.
@@SOURCE
- Glassdoor — MagdSoft interview | https://www.glassdoor.com/Interview/MagdSoft-Interview-E2602776-RVW50767704.htm

@@@ sc-29 | junior | behavioral
@@Q
"What would you do if you got a task outside your area of expertise?"
@@QAR
"هتعمل ايه لو جالك تاسك برا مجال خبرتك؟"
@@A
Show you're **resourceful and honest**, not that you know everything:
1. Clarify the goal and deadline.
2. Time-box research: official docs, existing code in the project, a small spike/prototype.
3. Ask teammates who know the area early instead of staying stuck.
4. Communicate: give an estimate with the uncertainty, and update if it changes.
5. Deliver, then document what you learned for the team.

A short real example (e.g. "I had to write a native Kotlin plugin for the first time…") makes it convincing.
@@AR
وضّح إنك بتتصرف وصريح مش إنك عارف كل حاجة: افهم الهدف والمعاد، وخصص وقت للبحث في الـ docs والكود الموجود وجرّب prototype صغير، واسأل زمايلك بدري بدل ما تفضل واقف، وبلّغ بتقدير الوقت ولو اتغير، وفي الآخر وثّق اللي اتعلمته. ومثال حقيقي بيقوّي إجابتك.
@@SOURCE
- Glassdoor — MagdSoft interview | https://www.glassdoor.com/Interview/MagdSoft-Interview-E2602776-RVW50767704.htm

@@@ sc-30 | junior | behavioral
@@Q
"How do you define success in your role?"
@@QAR
"إزاي بتعرّف النجاح في دورك؟"
@@A
Connect your work to **users and the team**, not just finishing tickets:
- Shipping features that users actually use, on time, with good quality (low crash rate, smooth performance, good ratings).
- Code that teammates can understand and extend (reviews, tests, docs).
- Unblocking others and growing — learning new areas, mentoring when senior.

Mention how you'd **measure** it (crash-free users, release cadence, review feedback) and ask how *they* measure success for the role.
@@AR
اربط شغلك بالمستخدمين والفريق مش بس إنك تخلص tasks: فيتشرز المستخدمين بيستخدموها وبتنزل في معادها بجودة كويسة، وكود زمايلك يفهموه ويطوروه، وإنك تساعد غيرك وتتعلم. وقول هتقيس ده إزاي، واسألهم هما بيقيسوا النجاح إزاي.
@@SOURCE
- Glassdoor — Talabat Senior Flutter Developer interview | https://www.glassdoor.co.in/Interview/Talabat-Senior-Flutter-Developer-Interview-Questions-EI_IE1456233.0,7_KO8,32.htm

@@@ sc-31 | mid | problem-solving, dsa
@@Q
How should a Flutter developer prepare for a problem-solving (DSA) round?
@@QAR
إزاي Flutter developer يحضّر لجولة problem-solving (DSA)؟
@@A
Many companies (including large ones in Egypt) include a problem-solving round alongside Flutter questions.
- **Topics that cover most mobile interviews**: arrays & strings, hash maps/sets, two pointers, sliding window, stacks/queues, sorting & binary search, recursion, basic trees/BFS/DFS, Big-O.
- **Practise in Dart** so syntax isn't a barrier (`Map`, `Set`, `List` methods, `sort` with comparators).
- **During the round**: restate the problem, ask about edge cases, explain a brute-force idea first, then optimise; talk while you code; test with examples (empty input, duplicates, large input).
- Practise regularly on LeetCode/HackerRank easy→medium, timed.
@@AR
شركات كتير ومنها شركات كبيرة في مصر بتعمل جولة problem solving جنب أسئلة فلاتر. ذاكر arrays وstrings وhash maps وtwo pointers وsliding window وstacks وsorting وbinary search وrecursion وtrees وBig-O، واتمرن بـ Dart. وفي الجولة: أعد صياغة المشكلة، واسأل عن الحالات الطرفية، وقول الحل البسيط الأول وبعدين حسّنه، واتكلم وانت بتكتب، واختبر بأمثلة.
@@CODE
```dart
// Classic warm-up: return indices of two numbers that add up to target — O(n)
List<int>? twoSum(List<int> nums, int target) {
  final seen = <int, int>{}; // value -> index
  for (var i = 0; i < nums.length; i++) {
    final need = target - nums[i];
    final j = seen[need];
    if (j != null) return [j, i];
    seen[nums[i]] = i;
  }
  return null;
}

void main() => print(twoSum([2, 7, 11, 15], 9)); // [0, 1]
```
@@SOURCE
- Glassdoor — Talabat Senior Flutter Developer interview | https://www.glassdoor.co.in/Interview/Talabat-Senior-Flutter-Developer-Interview-Questions-EI_IE1456233.0,7_KO8,32.htm

@@@ sc-32 | senior | performance, debugging
@@Q
A screen shows text, a stock-like chart and more text. When the user taps a card, the app freezes. How do you debug it?
@@QAR
شاشة فيها نص وchart زي البورصة ونص تاني. لما المستخدم يدوس على card التطبيق بيهنّج. هتعمل debug إزاي؟
@@A
First clarify: is it a **permanent freeze** (hang, or ANR on Android) or a **long stutter** (heavy jank)? Then measure, don't guess:

1. Reproduce in **profile mode** on a real (ideally low-end) device and open DevTools **Performance**. Check which thread is slow:
   - **UI thread** → Dart work: building, layout, or your own code.
   - **Raster thread** → painting is too heavy: too many path points, `saveLayer` from `Opacity`/clips/shadows, large images.
2. Use the **CPU profiler** on the tap to find the expensive function.

Likely causes and fixes:
- **Heavy synchronous work on tap** (sorting or recalculating thousands of price points, parsing JSON) → move it to `Isolate.run`/`compute`, or precompute.
- **The whole screen rebuilds** because `setState` is high up → move the state down; wrap the chart in a `RepaintBoundary` so other changes don't repaint it.
- **Chart redraws too much**: `shouldRepaint` always returns `true`, or it draws every raw point → cache the `Path`, **downsample** to roughly one point per pixel.
- **Navigation to a detail screen** doing heavy work in `initState`/`build`, or a Hero/animation with expensive effects.
- A real **hang**: an infinite loop, a deadlock waiting on a `Future`, or a slow synchronous platform call.

Finish by re-measuring to prove the fix, and add a performance check (e.g. an integration test with a frame-timing benchmark) if this screen matters.
@@AR
الأول افرّق: التطبيق واقف خالص ولا بيقطّع جامد؟ بعدين جرّب في profile mode على جهاز ضعيف وافتح DevTools Performance وشوف أنهي thread البطيء: UI يبقى كود Dart، وraster يبقى الرسم تقيل. الأسباب المعتادة: حسابات تقيلة وقت الضغط (انقلها لـ isolate)، أو rebuild للشاشة كلها، أو الـ chart بيرسم كل النقط كل مرة (اعمل cache وقلّل النقط وحط RepaintBoundary). وبعد الإصلاح قِيس تاني.
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e

@@@ sc-33 | mid | live-coding, state
@@Q
Live coding: build a screen that handles loading, success and error states.
@@QAR
Live coding: اعمل شاشة بتتعامل مع حالات الـ loading والـ success والـ error.
@@A
What interviewers check: a clear state model, **every** state handled (including empty and retry), no logic in `build`, and no `setState` after `dispose`.

A clean approach:
1. Model the state as a **sealed class** (`Loading | Success | Failure`). An exhaustive `switch` makes it impossible to forget a case.
2. Put the loading logic in a Cubit/ViewModel (or a `State` for a small exercise) that calls a repository.
3. In the UI, `switch` on the state: a spinner, the list (or an **empty** message), or the error with a **Retry** button.
4. Mention what you'd add with more time: pull-to-refresh, keeping old data while reloading, pagination, tests.

Talk while you code: explain why you chose the structure, and say what you're skipping.
@@AR
اللي بيتشاف في السؤال ده: إن الـ state متقسمة بوضوح، وكل الحالات متغطية بما فيها الفاضي والـ retry، ومفيش logic جوه build. اعمل sealed class فيها Loading وSuccess وFailure، وswitch عليها في الـ UI، وحط زرار Retry في الـ error. واتكلم وانت بتكتب، وقول هتضيف إيه لو معاك وقت.
@@CODE
```dart
sealed class UsersState {}
class UsersLoading extends UsersState {}
class UsersLoaded extends UsersState { UsersLoaded(this.users); final List<User> users; }
class UsersError extends UsersState { UsersError(this.message); final String message; }

class UsersCubit extends Cubit<UsersState> {
  UsersCubit(this._repo) : super(UsersLoading());
  final UsersRepository _repo;

  Future<void> load() async {
    emit(UsersLoading());
    try {
      emit(UsersLoaded(await _repo.fetchUsers()));
    } catch (e) {
      emit(UsersError('Could not load users'));
    }
  }
}

class UsersView extends StatelessWidget {
  const UsersView({super.key});

  @override
  Widget build(BuildContext context) => BlocBuilder<UsersCubit, UsersState>(
        builder: (context, state) => switch (state) {
          UsersLoading() => const Center(child: CircularProgressIndicator()),
          UsersLoaded(:final users) when users.isEmpty =>
            const Center(child: Text('No users yet')),
          UsersLoaded(:final users) => ListView.builder(
              itemCount: users.length,
              itemBuilder: (_, i) => ListTile(title: Text(users[i].name)),
            ),
          UsersError(:final message) => Center(
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                Text(message),
                TextButton(
                  onPressed: () => context.read<UsersCubit>().load(),
                  child: const Text('Retry'),
                ),
              ]),
            ),
        },
      );
}
```
@@SOURCE
- Medium — My Flutter Interview Experience at Deloitte | https://medium.com/@flutter-interview/my-flutter-interview-experience-at-deloitte-dd0bc95be426

@@@ sc-34 | mid | dsa, strings, greedy
@@Q
DSA: rearrange a string so that no two identical letters are next to each other (`aabbcc` → e.g. `abcabc`; any valid order is fine). Return null if it's impossible.
@@QAR
DSA: رتّب string بحيث مفيش حرفين زي بعض جنب بعض (`aabbcc` ← مثلاً `abcabc`، وأي ترتيب صح ينفع). رجّع null لو ده مستحيل.
@@A
**Key observation:** it's impossible if the most frequent letter appears more than `(n + 1) / 2` times (e.g. `aaab`): there aren't enough other letters to separate its copies.

**Approach (greedy, by frequency):**
1. Count each letter.
2. If the max count is greater than `(n + 1) ~/ 2`, return `null`.
3. Sort letters by count (most frequent first) and place them at indexes 0, 2, 4, …; when you run past the end, continue at 1, 3, 5, …. Because the most frequent letter fills even slots first, equal letters never touch.

**Complexity:** O(n + k log k), where k is the number of distinct letters (≤ 26 for lowercase, so practically O(n)). Extra space O(n).

An alternative is a max-heap: repeatedly take the two most frequent letters and append them. Mention it if the interviewer asks for another way.
@@AR
الملاحظة المهمة: لو أكتر حرف متكرر عدده أكبر من (n+1)/2 يبقى مستحيل. الحل إنك تعد الحروف، وترتبهم من الأكتر للأقل، وتحطهم في الأماكن الزوجية 0 و2 و4، ولما تخلص تكمّل في الفردية. كده الحروف المتشابهة عمرها ما هتيجي جنب بعض. الـ complexity تقريباً O(n).
@@CODE
```dart
String? rearrange(String s) {
  final counts = <String, int>{};
  for (final ch in s.split('')) {
    counts[ch] = (counts[ch] ?? 0) + 1;
  }
  final n = s.length;
  final sorted = counts.entries.toList()
    ..sort((a, b) => b.value.compareTo(a.value));
  if (sorted.isEmpty) return '';
  if (sorted.first.value > (n + 1) ~/ 2) return null; // impossible

  final result = List.filled(n, '');
  var i = 0; // even indexes first, then odd
  for (final e in sorted) {
    for (var k = 0; k < e.value; k++) {
      if (i >= n) i = 1;
      result[i] = e.key;
      i += 2;
    }
  }
  return result.join();
}

void main() {
  print(rearrange('aabbcc')); // abacbc
  print(rearrange('aaabb')); // ababa
  print(rearrange('aaab')); // null
}
```
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e

@@@ sc-35 | mid | dsa, binary-search
@@Q
DSA: `arr2` is the sorted array `arr1` with one element removed. Find the missing element in O(log n).
@@QAR
DSA: `arr2` هو الـ sorted array `arr1` وشايلين منه عنصر واحد. لاقي العنصر الناقص في O(log n).
@@A
Example: `arr1 = [1, 2, 3, 4, 5]`, `arr2 = [1, 2, 4, 5]` → `3`.

A linear scan (or `sum(arr1) - sum(arr2)`) is O(n). For O(log n), use **binary search** on the index:
- Before the missing element, the arrays are aligned: `arr1[i] == arr2[i]`.
- From the missing element on, they are shifted: `arr1[i] != arr2[i]`.

So we're looking for the **first index where they differ**. If `arr1[mid] == arr2[mid]`, the answer is to the right (`lo = mid + 1`); otherwise it's at `mid` or to the left (`hi = mid`). Search in `[0, arr2.length]` so the case "the last element is missing" also works, and return `arr1[lo]`.

Edge cases to mention: missing first element, missing last element, a single-element `arr1`. Complexity: O(log n) time, O(1) space.
@@AR
الحل الخطي أو بفرق المجموع O(n). عشان O(log n) استخدم binary search: قبل العنصر الناقص الاتنين متطابقين في نفس الـ index، وبعده بيبقوا مزاحين. فإنت بتدور على أول index فيه اختلاف. لو متساويين روح يمين، ولو مختلفين روح شمال، وفي الآخر رجّع arr1[lo]. وخد بالك من حالة إن الناقص أول عنصر أو آخر عنصر.
@@CODE
```dart
int findMissing(List<int> a, List<int> b) {
  var lo = 0, hi = b.length; // answer index is in [0, b.length]
  while (lo < hi) {
    final mid = (lo + hi) ~/ 2;
    if (a[mid] == b[mid]) {
      lo = mid + 1; // still aligned: missing is to the right
    } else {
      hi = mid; // already shifted: missing is here or to the left
    }
  }
  return a[lo];
}

void main() {
  print(findMissing([1, 2, 3, 4, 5], [1, 2, 4, 5])); // 3
  print(findMissing([1, 2, 3, 4, 5], [2, 3, 4, 5])); // 1
  print(findMissing([1, 2, 3, 4, 5], [1, 2, 3, 4])); // 5
}
```
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e

@@@ sc-36 | junior | behavioral
@@Q
"Tell me about the biggest mistake you made at work and how you fixed it."
@@QAR
"احكيلي عن أكبر غلطة عملتها في الشغل وإزاي صلحتها."
@@A
The interviewer is checking **ownership, honesty and learning**, not perfection. Pick a real technical mistake with real impact (not "I work too hard"), and answer with **STAR**:

- **Situation**: short context.
- **Task**: what you were responsible for.
- **Action**: how you noticed it, owned it quickly, limited the damage, and fixed the root cause.
- **Result**: the outcome, ideally with numbers, and **what you changed** so it doesn't happen again (a test, a checklist, a CI step, a review rule).

Example outline: *"I shipped a release where a migration of locally cached data failed for users on an old app version, and the app crashed on startup for about 3% of them. I saw it in Crashlytics within an hour, paused the staged rollout, and shipped a fix that handled the old format. Then I added migration tests that start from every previous schema, and we now test upgrades from the last two store versions before each release."*

Avoid blaming others, and don't choose a mistake that shows a lack of basic integrity.
@@AR
المحاور عايز يشوف إنك بتعترف بغلطك وبتتعلم، مش إنك مبتغلطش. اختار غلطة تقنية حقيقية وجاوب بطريقة STAR: الموقف، ودورك، وعملت إيه عشان تقلل الضرر وتصلّح السبب، والنتيجة، والأهم غيّرت إيه عشان ميتكررش، زي test أو خطوة في الـ CI. ومتلومش حد تاني.
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e

@@@ sc-37 | senior | behavioral, leadership
@@Q
"How do you handle a junior teammate who isn't contributing to the team?"
@@QAR
"هتتعامل إزاي مع زميل junior مش بيساهم مع الفريق؟"
@@A
Show that you look for the **cause** before judging, and that you handle it privately and step by step:

1. **Talk 1:1, privately.** Ask open questions: are they blocked, unsure about the codebase, unclear about the task, overloaded, or dealing with something personal? Many "not contributing" juniors are actually stuck and afraid to ask.
2. **Remove blockers.** Break work into small, clear tasks with a definition of done; pair-program on the first ones; point them to docs and examples.
3. **Set expectations and check in.** Agree on short goals, have regular short check-ins, and give specific feedback (praise progress, too).
4. **Make it safe to ask for help**, e.g. a rule like "if you're stuck more than an hour, ping someone".
5. **Escalate if nothing changes.** If, after real support, there is still no improvement, inform the manager with facts (tasks, dates, the support given), not complaints.

Never criticise them in public or quietly do their work for them; both hide the problem.
@@AR
المهم توضح إنك بتدور على السبب الأول قبل ما تحكم، وبتتعامل بشكل خاص. اتكلم معاه 1:1 وشوف هو واقف ليه: مش فاهم الكود، ولا المهمة مش واضحة، ولا عنده ضغط. بعدين قسّم الشغل لمهام صغيرة واضحة، واعمل pair programming، واتابع معاه بانتظام. ولو مفيش تحسن خالص بلّغ المدير بحقائق. ومتنتقدوش قدام الناس ومتعملش شغله بدله.
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e

@@@ sc-38 | mid | behavioral, deadlines
@@Q
"You might miss the deadline, or the requirements keep changing. What do you do?"
@@QAR
"ممكن تتأخر عن الـ deadline، أو الـ requirements بتفضل تتغير. هتعمل ايه؟"
@@A
**When a deadline is at risk:**
1. **Raise it early**, as soon as you see the risk, not on the last day. Bring facts: what's done, what's left, the estimate.
2. **Offer options** instead of just bad news: cut or postpone lower-priority scope (ship an MVP), add help on independent parts, or move the date.
3. Let the product owner/manager **decide the trade-off**; don't silently drop tests or quality, or burn out quietly.
4. Afterwards, look at why the estimate was off (unknowns, dependencies) and improve the next one.

**When requirements keep changing:**
- Clarify the goal behind the change and confirm it in writing (ticket, short summary).
- Estimate the **impact** of each change on the timeline and make it visible ("this adds 3 days, or we drop X").
- Work in **small iterations** with frequent demos, so changes come early and cost less.
- Use **feature flags** and flexible code (good separation of layers) so changes don't require rewrites.
@@AR
لو الـ deadline في خطر بلّغ بدري بأرقام: خلصت إيه وفاضل إيه. واعرض حلول: نقلل الـ scope ونطلّع MVP، أو حد يساعد، أو نأجل الميعاد، وسيب صاحب القرار يختار، ومتشيلش التستات من ورا الكل. ولو الـ requirements بتتغير كتير وضّح الهدف واكتبه، وقول كل تغيير هياخد قد إيه، واشتغل على مراحل صغيرة مع demos، واستخدم feature flags.
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e
- Medium — My Flutter Interview Experience at Deloitte | https://medium.com/@flutter-interview/my-flutter-interview-experience-at-deloitte-dd0bc95be426

@@@ sc-39 | mid | behavioral, collaboration
@@Q
"How do you work with the backend and design teams?"
@@QAR
"بتشتغل إزاي مع فريق الباك إند وفريق الديزاين؟"
@@A
**With backend:**
- Agree on the **API contract early** (OpenAPI/Swagger, or a shared document) before either side builds: field names, nullability, pagination, error format, date/time formats.
- Develop in parallel using **mock responses** or a fake repository, then switch to the real API.
- Raise mobile needs early: pagination, smaller payloads, versioning (old app versions stay in users' hands), push-notification payloads, idempotent retries.
- Report API bugs with a reproducible request (cURL, request id, logs).

**With design:**
- Review designs **before** implementation and ask about the states designers often skip: loading, empty, error, long text, RTL/Arabic, small screens, dark mode, accessibility (contrast, font scaling).
- Push for a **design system** (colours, typography, spacing tokens, components) and map it to `ThemeData` and shared widgets.
- Flag platform conventions and technical cost early, and suggest alternatives instead of just saying no.
- Share builds early (Firebase App Distribution/TestFlight) for design review.

Give a short real example of a problem that good collaboration prevented or solved.
@@AR
مع الـ backend: اتفقوا على الـ API contract بدري (أسماء الحقول والـ null والـ pagination وشكل الـ errors)، واشتغل بـ mock لحد ما الـ API يجهز، وقول احتياجات الموبايل زي الـ versioning. ومع الـ design: راجع التصميم قبل التنفيذ واسأل عن الحالات اللي بتتنسي زي loading وempty وerror والعربي وdark mode، واعملوا design system مشترك، وابعت builds بدري للمراجعة.
@@SOURCE
- Medium — My Flutter Interview Experience at Deloitte | https://medium.com/@flutter-interview/my-flutter-interview-experience-at-deloitte-dd0bc95be426

@@@ sc-40 | junior | behavioral
@@Q
"Why should we hire you? What makes you different?"
@@QAR
"ليه نختارك؟ ايه اللي يميزك؟"
@@A
This is a short pitch, not a list of adjectives. Structure it in three parts:

1. **Match**: pick 2–3 requirements from the job description that you strongly meet.
2. **Evidence**: one concrete proof for each, ideally with a number: an app you shipped, a performance problem you solved ("cut startup time from 4s to 1.5s"), a feature you owned end to end, a package you published.
3. **Difference + motivation**: something that adds value beyond the basics (e.g. native Android/iOS knowledge, backend experience, design sense, mentoring, CI/CD) and why you want **this** company/product.

Keep it under a minute or two, and don't compare yourself to other candidates you don't know.
@@AR
ده pitch قصير مش قايمة صفات. اختار 2 أو 3 حاجات مطلوبة في الوظيفة وانت قوي فيها، وادّي دليل لكل واحدة بأرقام لو تقدر، زي تطبيق نزّلته أو مشكلة performance حليتها. وبعدين قول ميزة زيادة عندك زي native أو CI/CD، وليه عايز الشركة دي بالذات. وخليها في دقيقة أو اتنين.
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e

@@@ sc-41 | junior | behavioral, learning
@@Q
"How do you learn a new technology? Which technology do you want to learn next, and why?"
@@QAR
"بتتعلم تكنولوجيا جديدة إزاي؟ وعايز تتعلم أنهي تكنولوجيا الجاية وليه؟"
@@A
Describe a **repeatable process** and prove it with a recent example:
1. **Official docs and samples first** (docs.flutter.dev, dart.dev, the package's README and example app), then reliable articles and talks.
2. **Build something small** that uses it: a spike or side project, not just reading.
3. **Go deeper**: read the source code, the changelog, GitHub issues; understand the trade-offs, not just the API.
4. **Apply it at work** in a low-risk place, and **share** it (a short internal talk, documentation, a PR review).

Example: *"When our team moved from Provider to Riverpod, I read the official docs, rebuilt one small feature in a branch, wrote down the patterns we should follow, and presented them to the team."*

For "what next", choose something that is **relevant to the role** and give a reason: e.g. deeper native (Kotlin/Swift) for platform integrations, Dart on the server, Flutter's rendering internals, AI features in apps, or CI/CD automation.
@@AR
اشرح طريقة ثابتة بتتعلم بيها: الـ docs الرسمية والأمثلة الأول، بعدين تعمل مشروع صغير بإيدك، بعدين تتعمق في الـ source code والـ issues، وفي الآخر تطبّقها في الشغل وتشاركها مع الفريق. وادّي مثال حقيقي حصل قريب. وفي "عايز تتعلم إيه بعد كده" اختار حاجة ليها علاقة بالوظيفة وقول السبب.
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e

@@@ sc-42 | junior | behavioral, introduction
@@Q
"Tell me about yourself."
@@QAR
"عرّفنا بنفسك."
@@A
This is almost always the first question, and it sets the tone. It's not your life story; it's a **60–90 second pitch** about you as a developer. Use **Present → Past → Future**:

1. **Present**: your current role and focus. *"I'm a Flutter developer with three years of experience, currently building a delivery app used by about 50k users."*
2. **Past**: one or two achievements that relate to this job (a feature you owned, a performance win, an app you published), with numbers if you can.
3. **Future**: why you're here: what you want next and how it connects to this role/company.

Tips: tailor it to the job description, leave out personal details that don't matter (age, hometown, marital status), and end in a way that invites a follow-up question (e.g. a project they'll want to ask about).
@@AR
ده غالباً أول سؤال، ومش المقصود حكاية حياتك، المقصود pitch مدته دقيقة لدقيقة ونص عنك كمطوّر. قسّمه: الحاضر (شغال فين وعلى إيه)، والماضي (إنجاز أو اتنين ليهم علاقة بالوظيفة وبأرقام)، والمستقبل (عايز إيه وليه الوظيفة دي). وفصّله على الوظيفة، واختمه بحاجة تخليهم يسألوك عنها.
@@SOURCE
- Quora — Flutter trainee interview questions (Arabic) | https://ar.quora.com/%D9%85%D8%A7-%D9%87%D9%8A-%D8%A7%D9%84%D8%A3%D8%B3%D8%A6%D9%84%D8%A9-%D8%A7%D9%84%D8%AA%D9%8A-%D9%85%D9%85%D9%83%D9%86-%D8%A3%D9%86-%D8%AA%D8%B7%D8%B1%D8%AD-%D9%81%D9%8A-%D9%85%D9%82%D8%A7%D8%A8%D9%84%D8%A9

@@@ sc-43 | junior | behavioral, career
@@Q
"Where do you see yourself in a few years?"
@@QAR
"شايف نفسك فين بعد كام سنة؟"
@@A
The interviewer wants to know: are your goals realistic, will you stay and grow here, and do your goals fit what the company can offer?

A good answer:
- Talks about **growth in skills and responsibility**, not just a job title: *"I want to go deep in architecture and performance, own larger features end to end, and start mentoring juniors, moving toward a senior or tech-lead role."*
- Connects it to **this company**: *"…and the scale of your product is exactly the kind of challenge that would help me get there."*

Avoid: "in your seat", "I don't know", goals that clearly mean leaving soon (e.g. "starting my own company next year"), or switching to an unrelated field.
@@AR
المحاور عايز يعرف هل أهدافك واقعية وهتكمل وتكبر معاهم ولا لأ. اتكلم عن تطورك في المهارات والمسؤولية، زي إنك عايز تتعمق في الـ architecture والـ performance وتمسك features كاملة وتبدأ تساعد الجونيورز، واربطها بالشركة. وابعد عن "مكانك" أو "مش عارف" أو أهداف معناها إنك هتمشي قريب.
@@SOURCE
- Quora — Flutter trainee interview questions (Arabic) | https://ar.quora.com/%D9%85%D8%A7-%D9%87%D9%8A-%D8%A7%D9%84%D8%A3%D8%B3%D8%A6%D9%84%D8%A9-%D8%A7%D9%84%D8%AA%D9%8A-%D9%85%D9%85%D9%83%D9%86-%D8%A3%D9%86-%D8%AA%D8%B7%D8%B1%D8%AD-%D9%81%D9%8A-%D9%85%D9%82%D8%A7%D8%A8%D9%84%D8%A9

@@@ sc-44 | junior | behavioral, self-assessment
@@Q
"How would you rate your Flutter skills out of 10?"
@@QAR
"تقيّم مستواك في Flutter كام من 10؟"
@@A
It's a trap in both directions: **10** sounds arrogant (and invites very hard follow-ups), and **3–4** sounds like a lack of confidence. The number matters less than how you **justify** it.

A good answer: pick a realistic number (often **7 or 8** for an experienced developer, lower and honest for a trainee), then back it up:
- **Strengths, with evidence**: *"I'm strong in state management, layouts and API integration: I built and published X."*
- **What's missing, and what you're doing about it**: *"I'm less experienced with platform channels and advanced performance profiling; I'm working on that by…"*

This shows self-awareness, which is what they're really testing. Expect follow-up questions on the areas you said you're strong in.
@@AR
السؤال ده فخ من الناحيتين: 10 معناها غرور وهيسألوك أسئلة صعبة جداً، و3 أو 4 معناها مش واثق. المهم مش الرقم، المهم تبرره. قول رقم واقعي زي 7 أو 8، واذكر نقط قوتك بأمثلة، والحاجات اللي لسه بتتعلمها وبتعمل إيه فيها. وجهّز نفسك لأسئلة على الحاجات اللي قلت إنك قوي فيها.
@@SOURCE
- Quora — Flutter trainee interview questions (Arabic) | https://ar.quora.com/%D9%85%D8%A7-%D9%87%D9%8A-%D8%A7%D9%84%D8%A3%D8%B3%D8%A6%D9%84%D8%A9-%D8%A7%D9%84%D8%AA%D9%8A-%D9%85%D9%85%D9%83%D9%86-%D8%A3%D9%86-%D8%AA%D8%B7%D8%B1%D8%AD-%D9%81%D9%8A-%D9%85%D9%82%D8%A7%D8%A8%D9%84%D8%A9

@@@ sc-45 | junior | behavioral, motivation
@@Q
"Why do you want to join this company?"
@@QAR
"ليه عايز تشتغل في الشركة دي؟"
@@A
They want to see that you **researched them** and that your reasons go beyond salary.

Prepare before the interview: use their app (and note one thing you like and one you'd improve), read about the product, users, tech stack, engineering blog and recent news.

Structure your answer:
1. **The product/mission**: something specific. *"I use your app weekly; the checkout flow is one of the smoothest I've seen."*
2. **The work**: the technical challenges that match your skills and goals. *"You serve millions of users with Flutter; I want to work on performance at that scale."*
3. **The team/culture**: something you learned (code reviews, open source, learning culture).

Avoid generic answers that would fit any company, and don't lead with salary, location or "I need a job".
@@AR
عايزين يشوفوا إنك عملت research عن الشركة، وإن أسبابك أكتر من المرتب. قبل الانترفيو جرّب التطبيق بتاعهم واعرف الـ tech stack والأخبار. وفي الإجابة اتكلم عن حاجة محددة عاجباك في المنتج، والتحديات التقنية اللي تناسبك، والثقافة. وابعد عن إجابة تنفع لأي شركة، ومتبدأش بالمرتب.
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e

@@@ sc-46 | junior | behavioral, teamwork
@@Q
"When do you work alone, and when do you ask for help?"
@@QAR
"امتى بتشتغل لوحدك، وامتى بتطلب مساعدة؟"
@@A
The balance they want: you try on your own first, but you don't stay stuck for days.

A good answer:
- **Try first, with a time box**: e.g. 30–60 minutes for a normal problem: read the error, debug, search the docs and issues, check how similar code in the project works.
- **Ask with context**: what you're trying to do, what you tried, the exact error, and your best guess. That respects the other person's time.
- **Ask immediately** when: you're blocked and it affects others or a deadline, the decision is outside your scope (architecture, product behaviour), or it involves security, payments or production data.
- **Close the loop**: write down the answer (docs, a comment, a PR description) so the next person doesn't need to ask.

A short real example makes it stronger.
@@AR
المطلوب توازن: تحاول لوحدك الأول بس متفضلش واقف أيام. حط وقت محدد زي نص ساعة لساعة تقرا الـ error وتدوّر في الـ docs والكود. ولما تسأل وضّح عايز تعمل إيه وجربت إيه والـ error بالظبط. واسأل على طول لو المشكلة بتأخر حد تاني أو الـ deadline، أو القرار مش بتاعك، أو فيها security أو production. وبعدين اكتب الحل عشان اللي بعدك.
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e

@@@ sc-47 | mid | behavioral, prioritization
@@Q
"How do you handle several priorities at once?"
@@QAR
"بتتعامل إزاي مع كذا أولوية في نفس الوقت؟"
@@A
Show a **system**, not "I work harder":

1. **Make everything visible**: list the tasks with deadlines and who's waiting on each.
2. **Prioritise by impact and urgency**: production bugs affecting users and things blocking teammates come first; then deadline-bound work; then improvements. When two things compete, **ask the manager/product owner** to decide instead of guessing.
3. **Limit work in progress**: finish or hand off a task before starting a new one; context switching is expensive.
4. **Protect focus time** for deep work, and batch small things (reviews, messages).
5. **Communicate early**: if something will slip, tell the people affected and offer options.

Then give a short example: *"During a release week, a crash spike came in while I was finishing a feature. I asked my lead, we agreed the crash came first, I fixed it in a day, and moved the feature demo by one day with the PM's agreement."*
@@AR
اعرض طريقة، مش "بشتغل أكتر". اكتب كل المهام بمواعيدها، ورتبها حسب التأثير والاستعجال: الـ bugs اللي في production والحاجات اللي موقفة زمايلك الأول. ولو حاجتين بيتعارضوا اسأل المدير يقرر. ومتفتحش مهام كتير مع بعض، واحمي وقت للتركيز، وبلّغ بدري لو حاجة هتتأخر. وادّي مثال قصير.
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e

@@@ sc-48 | mid | behavioral, values
@@Q
"What's one non-negotiable for you at work?"
@@QAR
"ايه الحاجة اللي مش بتتنازل عنها في الشغل؟"
@@A
They're checking your **values** and whether they fit the team. Pick something that is honest, professional, and that a good team would also value; explain **why** with a short story.

Good examples:
- **Code quality basics**: code review before merging, tests for critical logic, not shipping known crashes.
- **Honest communication**: raising problems early instead of hiding them; being able to say "I don't know" or "this estimate is too optimistic".
- **Respect**: disagreements about ideas, never about people.
- **Room to learn**: time to understand problems properly instead of always patching.

Avoid answers that sound rigid or only about perks ("I never work past 5", "fully remote or nothing"), unless they're truly deal-breakers for you; in that case say them politely and early.
@@AR
السؤال ده بيكشف قيمك وهل هتناسب الفريق. اختار حاجة حقيقية ومهنية وأي فريق كويس هيقدّرها، زي الـ code review والتستات، أو الصراحة وإنك تقول المشكلة بدري، أو الاحترام في الخلاف. واشرح ليه بموقف قصير. وابعد عن إجابات جامدة أو عن المميزات بس، إلا لو هي فعلاً شرط عندك، وساعتها قولها بأدب.
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e

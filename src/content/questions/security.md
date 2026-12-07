@@@ sc-06 | senior | security, overview
@@Q
How do you secure a Flutter app? Walk me through your checklist.
@@QAR
إزاي تأمّن تطبيق Flutter؟ اشرحلي الـ checklist بتاعتك.
@@A
Start from one rule: **the device and the app binary are in the attacker's hands.** Anything shipped in the app can be read, and any check done only on the client can be bypassed. So real protection lives on the server; the app's job is to protect the user's data on the device and make attacks expensive.

A layered checklist:
- **Secrets**: no secret keys in the app (`--dart-define` and `.env` are readable). Secret calls go through your backend.
- **Data at rest**: tokens in `flutter_secure_storage` (Keychain / Keystore), never in `SharedPreferences`; don't cache sensitive data you don't need; clear everything on logout.
- **Data in transit**: HTTPS only; certificate pinning for high-risk apps (banking, health), with a key-rotation plan.
- **Auth**: short-lived access token + refresh token, server-side authorization on every request (never trust a role or user id sent by the client), biometrics as a convenience unlock, not the only factor.
- **App and device integrity**: Play Integrity / App Attest (or Firebase App Check) verified **on the server**; root/jailbreak detection as a signal only.
- **Entry points**: validate deep-link parameters, use verified App Links / Universal Links, restrict WebView navigation and JavaScript channels.
- **Privacy**: no tokens or PII in logs, analytics or crash reports; hide sensitive screens from screenshots and the app switcher where required.
- **Binary**: `--obfuscate --split-debug-info` (raises the cost of reverse engineering, isn't real protection).
- **Supply chain**: review packages before adding them (maintainer, popularity, permissions), commit `pubspec.lock`, keep dependencies updated.

For a senior answer, tie it to a standard: the **OWASP Mobile Top 10** and the **MASVS** checklist, and say the level of protection depends on the app's risk (a todo app vs a wallet).
@@AR
القاعدة الأساسية إن الموبايل والتطبيق نفسه في إيد المهاجم، فأي حاجة جوه التطبيق ممكن تتقري، وأي تشيك على الموبايل بس ممكن يتعدّى، فالحماية الحقيقية على السيرفر. الـ checklist: مفيش أسرار جوه التطبيق، والتوكنز في secure storage وتتمسح عند الـ logout، وHTTPS ومعاه pinning للتطبيقات الحساسة، وتوكن قصير مع refresh والسيرفر بيتأكد من الصلاحيات في كل ريكوست، وPlay Integrity أو App Attest بيتأكد منهم السيرفر، وكشف الروت كإشارة بس، والتحقق من الـ deep links وتقفيل الـ WebView، ومفيش توكنز أو بيانات شخصية في الـ logs، وobfuscate، ومراجعة الباكدجات قبل ما تضيفها. ولمستوى senior اربط كلامك بـ OWASP Mobile Top 10، وقول إن مستوى الحماية على حسب حساسية التطبيق.
@@FOLLOW
- Which of these would you skip for a simple todo app, and which are non-negotiable for a banking app?
- Why isn't obfuscation real protection?
@@SOURCE
- OWASP Mobile Application Security (MASVS / MASTG) | https://mas.owasp.org/

@@@ sec-01 | mid | secrets, api-keys
@@Q
Where do you keep API keys and other secrets in a Flutter app? Are `--dart-define` or a `.env` file safe?
@@QAR
بتحط الـ API keys والأسرار التانية فين في تطبيق Flutter؟ وهل `--dart-define` أو ملف `.env` آمنين؟
@@A
**No.** Anything that ships inside the app can be extracted:
- `--dart-define` / `--dart-define-from-file` values are compiled into the binary as constants; running `strings` on `libapp.so` often finds them.
- A `.env` file loaded with `flutter_dotenv` is a **plain-text asset** inside the APK/IPA (`flutter_assets/`). Anyone can unzip it.
- Packages like `envied` with obfuscation only make extraction slower; the app must decrypt the key to use it, so it can be read at runtime (e.g. with Frida).

What to do instead — sort keys into two groups:
- **Public identifiers** that are designed to be in the app: Firebase config, a Google Maps key **restricted** to your package name + SHA-1 / bundle ID, a Stripe *publishable* key. Fine to ship; protect them with restrictions, App Check and quotas.
- **Real secrets**: payment secret keys, OpenAI/Gemini keys, admin tokens, third-party API secrets. These **never** go in the app. The app calls **your backend** (or a Cloud Function), which authenticates the user, applies rate limits, and calls the third party with the secret.

Also: keep secrets out of git (CI secret store, `.gitignore` for env files), use separate keys per environment, and rotate a key immediately if it ever shipped in a build.
@@AR
لأ، أي حاجة جوه التطبيق ممكن تتطلّع. الـ dart-define بيتحط في الـ binary كنص، وملف .env بتاع flutter_dotenv بيبقى asset عادي جوه الـ APK أي حد يفكه ويقراه، والـ obfuscation بيأخر الموضوع بس لأن التطبيق لازم يفك الـ key عشان يستخدمه. الحل إنك تقسم المفاتيح: مفاتيح معمولة عشان تبقى في التطبيق زي Firebase config أو Maps key متقفل على الـ package name، دي عادي بس تحميها بقيود وApp Check. والأسرار الحقيقية زي مفاتيح الدفع أو OpenAI عمرها ما تبقى في التطبيق، التطبيق يكلم الباك إند بتاعك وهو اللي يستخدم السر. ومتحطش أسرار في git، ولو key اتسرب في build غيّره فوراً.
@@CODE
```dart
// ❌ the key is inside the app — anyone can extract it
const openAiKey = String.fromEnvironment('OPENAI_KEY');
final res = await dio.post(
  'https://api.openai.com/v1/chat/completions',
  options: Options(headers: {'Authorization': 'Bearer $openAiKey'}),
  data: body,
);

// ✅ the app calls your backend with the user's own token;
//    the backend holds the OpenAI key, checks the user and rate-limits
final res2 = await dio.post(
  '/ai/chat',
  options: Options(headers: {'Authorization': 'Bearer ${await auth.idToken()}'}),
  data: {'message': text},
);
```
@@FOLLOW
- Is the Firebase `apiKey` in `firebase_options.dart` a secret?
- How would you restrict a Google Maps API key?
@@SOURCE
- OWASP Mobile Top 10 (M1: Improper Credential Usage) | https://owasp.org/www-project-mobile-top-10/

@@@ sec-02 | mid | secure-storage, keychain, keystore
@@Q
How does `flutter_secure_storage` work, what are its limits, and what happens to its data when the user uninstalls and reinstalls the app?
@@QAR
الـ `flutter_secure_storage` بيشتغل إزاي، وايه حدوده، وايه اللي بيحصل للبيانات لما المستخدم يمسح التطبيق وينزّله تاني؟
@@A
`flutter_secure_storage` stores small key-value secrets (tokens, a refresh token, an encryption key) using the platform's protected storage:
- **iOS**: the **Keychain**, encrypted by the OS and tied to the device's secure hardware. You can choose when items are readable (`KeychainAccessibility`, e.g. `first_unlock_this_device` so they are readable in background after the first unlock and never migrate to another device).
- **Android**: values are encrypted with a key held in the **Android Keystore** (hardware-backed on most devices), and the encrypted data is stored in the app's private storage.

**Limits**
- It protects data **at rest**. On a rooted/jailbroken device, or with runtime hooking while the app is running, an attacker can still read values the app decrypts.
- It's for **small** secrets. For a large sensitive database, store an encryption key in secure storage and encrypt the DB (e.g. SQLCipher).
- Store **tokens**, never the user's password.

**Uninstall gotchas**
- **iOS**: Keychain items **survive uninstall**. After a reinstall the app may find an old session (or another user's token). Fix: keep a "first run" flag in `SharedPreferences` (which *is* deleted on uninstall) and clear secure storage when it's missing.
- **Android**: Auto Backup can restore the encrypted file to a new device without the Keystore key (keys never leave the device), causing read errors. Exclude that data from backup, and catch errors by clearing the storage and asking the user to log in again.
@@AR
الـ flutter_secure_storage بيحفظ أسرار صغيرة زي التوكنز: في iOS في الـ Keychain، وفي أندرويد بيشفّرها بمفتاح محفوظ في الـ Android Keystore. حدوده إنه بيحمي البيانات وهي متخزنة بس، لكن على موبايل عامل root أو مع hooking وقت التشغيل ممكن تتقري، وإنه للحاجات الصغيرة، ومتحفظش فيه الباسورد نفسه. وخد بالك: في iOS البيانات بتفضل حتى لو مسحت التطبيق، فبعد ما ينزل تاني ممكن يلاقي توكن قديم، والحل flag في SharedPreferences تمسح بيه الـ secure storage في أول تشغيل. وفي أندرويد الـ backup ممكن يرجّع ملف متشفر من غير مفتاحه، فاستثنيه من الـ backup وامسك الـ error.
@@CODE
```dart
Future<void> clearKeychainAfterReinstall() async {
  final prefs = await SharedPreferences.getInstance();
  const storage = FlutterSecureStorage();
  // SharedPreferences is wiped on uninstall, the iOS Keychain is not.
  if (!(prefs.getBool('has_run_before') ?? false)) {
    await storage.deleteAll();
    await prefs.setBool('has_run_before', true);
  }
}

// call early in main(), before reading tokens
```
@@FOLLOW
- How would you encrypt a local Drift/SQLite database?
- Should biometric login unlock a token stored in secure storage? How?

@@@ sec-03 | senior | attestation, root-detection, play-integrity
@@Q
What are root/jailbreak detection and app attestation (Play Integrity, App Attest)? Can they be bypassed?
@@QAR
يعني ايه root/jailbreak detection والـ app attestation (Play Integrity وApp Attest)؟ وهل ممكن يتعدّوا؟
@@A
**Root/jailbreak detection** (packages like `freerasp` or `flutter_jailbreak_detection`) looks for signs on the device: `su` binaries, Cydia/Sileo, test-keys builds, emulators, debuggers, hooking frameworks like Frida. Because the check **runs on the attacker's device**, it can be patched or hooked to always return "safe". Treat it as a **signal** (log it, warn the user, disable risky features), not a security boundary.

**App attestation** is stronger because the decision moves to the **server**:
- **Android — Play Integrity API**: Google Play returns a signed verdict about the app (is this the genuine binary from Play?), the device (passes integrity checks?) and the account.
- **iOS — App Attest** (DeviceCheck framework): the Secure Enclave creates a key and Apple attests that requests come from your genuine app on a real device.
- The app sends the token with its request; **your backend verifies it** with Google/Apple and decides. **Firebase App Check** wraps both and enforces them for Firebase services and your own backend.

It's not perfect (it can fail on custom ROMs, has quotas, and a determined attacker on a real device can still automate the genuine app), but it blocks scripts, modified apps and emulators from your API.

Decide what happens on failure: for a bank, block sensitive actions; for most apps, rate-limit or require extra verification instead of locking out real users with unusual devices.
@@AR
الـ root أو jailbreak detection بيدوّر على علامات على الموبايل زي su أو Frida أو emulator، بس لأنه بيشتغل على موبايل المهاجم ممكن يتعدّل ويرجّع إن كله تمام، فاستخدمه كإشارة بس. الـ attestation أقوى لأن القرار بيبقى على السيرفر: Play Integrity في أندرويد وApp Attest في iOS بيدّوا توكن موقّع إن ده التطبيق الأصلي على جهاز حقيقي، والتطبيق يبعته والسيرفر بيتأكد منه مع Google أو Apple. Firebase App Check بيجمع الاتنين. مش مثالي بس بيمنع السكريبتات والتطبيقات المعدّلة. وحدد هتعمل ايه لو فشل: في بنك اقفل العمليات الحساسة، وفي أغلب التطبيقات قلل الـ rate أو اطلب تحقق زيادة.
@@CODE
```dart
// Client: attach an App Check token (Play Integrity / App Attest under the hood)
await FirebaseAppCheck.instance.activate(
  androidProvider: AndroidProvider.playIntegrity,
  appleProvider: AppleProvider.appAttest,
);

final token = await FirebaseAppCheck.instance.getToken();
await dio.post(
  '/payments/transfer',
  data: transfer.toJson(),
  options: Options(headers: {'X-Firebase-AppCheck': token}),
);
// Server: verify the token with the Firebase Admin SDK and reject if invalid.
```
@@SOURCE
- Android Developers — Play Integrity API | https://developer.android.com/google/play/integrity
- Apple Developer — DeviceCheck (App Attest) | https://developer.apple.com/documentation/devicecheck

@@@ sec-04 | mid | screenshots, privacy, app-switcher
@@Q
How do you protect sensitive screens from screenshots, screen recording and the app-switcher preview?
@@QAR
إزاي تحمي الشاشات الحساسة من الـ screenshots وتسجيل الشاشة والـ preview في الـ app switcher؟
@@A
**Android**: set `WindowManager.LayoutParams.FLAG_SECURE` on the activity window (through a small platform channel or a package such as `screen_protector` / `no_screenshot`). It blocks screenshots and screen recording, and shows a blank thumbnail in Recents. You can turn it on only for specific screens (OTP, card details) and off again when leaving them.

**iOS**: there is **no API to block screenshots**. You can:
- **detect** a screenshot (`userDidTakeScreenshotNotification`) and warn or log it;
- **detect screen recording/mirroring** (`UIScreen.isCaptured` and its change notification) and hide the content while it's active;
- cover the content when the app goes to the background so the app-switcher snapshot doesn't show it.

**App switcher in Flutter**: listen to `AppLifecycleState.inactive` / `paused` and show an overlay (logo or blur) over sensitive content; remove it on `resumed`.

Remember the limits: a user can still photograph the screen with another phone. These measures protect against casual leaks (recents thumbnails, screen-sharing, malware that records the screen), which is what banking and health apps are required to cover.
@@AR
في أندرويد بتحط FLAG_SECURE على الشاشة، وده بيمنع الـ screenshot وتسجيل الشاشة وبيخلي الصورة في الـ Recents فاضية، وتقدر تشغّله في شاشات معينة بس زي الـ OTP وبيانات الكارت. في iOS مفيش طريقة تمنع الـ screenshot، بس تقدر تعرف إنه حصل، وتعرف لو الشاشة بتتسجل وتخفي المحتوى، وتغطي الشاشة لما التطبيق يروح للخلفية. وفي فلاتر تسمع لحالة inactive وتحط overlay فوق المحتوى الحساس. والحدود إن أي حد يقدر يصوّر الشاشة بموبايل تاني، فده بيحمي من التسريب العادي بس.
@@CODE
```dart
class SecureScreen extends StatefulWidget {
  const SecureScreen({super.key, required this.child});
  final Widget child;
  @override
  State<SecureScreen> createState() => _SecureScreenState();
}

class _SecureScreenState extends State<SecureScreen> with WidgetsBindingObserver {
  bool _hidden = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    // Android: enable FLAG_SECURE here via a platform channel / package
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    setState(() => _hidden = state != AppLifecycleState.resumed);
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Stack(children: [
        widget.child,
        if (_hidden) const Positioned.fill(child: ColoredBox(color: Colors.white, child: Center(child: FlutterLogo(size: 64)))),
      ]);
}
```

@@@ net-13 | senior | certificate-pinning, jwt
@@Q
How do you handle JWT authentication securely, and what is certificate pinning?
@@QAR
إزاي تتعامل مع الـ JWT authentication بأمان، ويعني ايه certificate pinning؟
@@A
**JWT flow:** login returns a short-lived **access token** and a long-lived **refresh token**. Store both in `flutter_secure_storage`, attach the access token in an interceptor, refresh on 401 (single-flight), and clear everything on logout or refresh failure. Don't put secrets in the JWT payload — it's only base64, not encrypted. You can decode `exp` to refresh proactively.

**Certificate pinning:** the app only trusts specific server certificates/public keys, blocking man-in-the-middle attacks even with a malicious root CA installed. In dio, validate the certificate fingerprint in a custom `HttpClient` (`badCertificateCallback` / `SecurityContext`). Plan for **key rotation** (pin several keys) or you'll lock users out when the certificate changes.
@@AR
في الـ JWT بتاخد access token قصير وrefresh token طويل، تحفظهم في secure storage، وinterceptor يحط التوكن ويعمل refresh لما يرجع 401، وتمسح كله عند الـ logout. الـ payload مش متشفر فمتحطش فيه أسرار. الـ certificate pinning إن التطبيق يثق في شهادة السيرفر بتاعك بس فيمنع الـ man-in-the-middle، بس لازم تخطط لتغيير الشهادة وإلا المستخدمين هيتقفل عليهم.
@@SOURCE
- debasmitasarkar/flutter_interview_topics (GitHub) | https://github.com/debasmitasarkar/flutter_interview_topics

@@@ sec-05 | mid | deep-links, app-links, validation
@@Q
What are the security risks of deep links, and how do you handle them safely?
@@QAR
ايه مخاطر الأمان في الـ deep links، وإزاي تتعامل معاها بأمان؟
@@A
**Risks**
- **Link hijacking**: a custom scheme (`myapp://`) can be registered by **any** app. A malicious app can catch links meant for you, including OAuth redirects carrying an authorization code.
- **Untrusted input**: a deep link is input from outside the app. Anyone can craft `myapp://transfer?to=attacker&amount=1000` and send it.
- **Open redirects**: a `?next=` or `?url=` parameter that the app follows blindly can send users to a phishing page or a WebView with your session.
- **Leaking secrets**: tokens or password-reset codes in links end up in logs, browser history and analytics.

**Mitigations**
- Use **verified links**: Android **App Links** (`autoVerify` + `assetlinks.json`) and iOS **Universal Links** (`apple-app-site-association`). Only your app can open your domain's links.
- For OAuth, use **PKCE**, so a stolen code is useless without the verifier.
- **Validate every parameter** (types, allowed values, allowlist of routes and redirect hosts).
- **Never perform a sensitive action directly from a link**: open the screen pre-filled, require the user to be logged in and to confirm.
- Put the **auth guard in the router** (`go_router` `redirect`) so deep links can't skip login.
- Keep one-time codes short-lived and single-use.
@@AR
الـ custom scheme زي myapp:// أي تطبيق تاني يقدر يسجّله ويخطف اللينكات بتاعتك حتى الـ OAuth. والـ deep link ده input من برا، أي حد يقدر يعمل لينك فيه تحويل فلوس ويبعته. وبراميتر زي next ممكن يودّي المستخدم لصفحة phishing. والتوكنز في اللينكات بتتسرب في الـ logs. الحل: استخدم App Links وUniversal Links المتأكد منها، وPKCE في الـ OAuth، واتحقق من كل براميتر، ومتعملش أي عملية حساسة من اللينك على طول، افتح الشاشة واطلب تأكيد، وحط الـ auth guard في الـ router عشان اللينك ميتخطاش الـ login.
@@CODE
```dart
final router = GoRouter(
  redirect: (context, state) {
    final loggedIn = auth.isLoggedIn;
    final goingToLogin = state.matchedLocation == '/login';
    if (!loggedIn && !goingToLogin) {
      return '/login?from=${Uri.encodeComponent(state.uri.path)}';
    }
    return null;
  },
  routes: [
    GoRoute(path: '/login', builder: (_, s) {
      // only allow internal paths as the post-login target
      final from = s.uri.queryParameters['from'];
      final next = (from != null && from.startsWith('/') && !from.startsWith('//')) ? from : '/';
      return LoginPage(next: next);
    }),
    GoRoute(path: '/transfer', builder: (_, s) {
      final amount = num.tryParse(s.uri.queryParameters['amount'] ?? '');
      // pre-fill only — the user must review and confirm
      return TransferPage(initialAmount: amount);
    }),
  ],
);
```
@@SOURCE
- Android Developers — About App Links | https://developer.android.com/training/app-links

@@@ sec-06 | mid | webview, oauth
@@Q
What are the security risks of using a WebView in a Flutter app? Should you do OAuth login inside a WebView?
@@QAR
ايه مخاطر الأمان في استخدام WebView في تطبيق Flutter؟ وهل تعمل الـ OAuth login جوه WebView؟
@@A
**Risks with `webview_flutter`**
- **JavaScript channels** (`addJavaScriptChannel`) expose Dart code to **every page** the WebView loads. If the user navigates to another site, that site can call your channel.
- **Navigation**: links, redirects and injected content can take the WebView to untrusted pages that look like your app.
- **Injecting tokens**: adding the user's auth token as a header or cookie for any URL leaks it to whatever site is loaded.
- Enabling JavaScript, file access or mixed content when the page doesn't need it widens the attack surface.

**Mitigations**
- Load only **your own HTTPS content**; restrict navigation with a `NavigationDelegate` **allowlist** and open other links in the external browser.
- Expose the smallest possible JS channel, and validate every message from it as untrusted input.
- Attach tokens only for your own host.

**OAuth in a WebView: no.** The app can read what the user types (so the provider can't trust it), users can't see the real URL or use their saved passwords, and **Google blocks sign-in from embedded WebViews**. Use the **system browser**: `ASWebAuthenticationSession` on iOS and **Custom Tabs** on Android (e.g. via `flutter_web_auth_2`, or the provider's native SDK), with **PKCE** and a verified redirect link.
@@AR
الـ JavaScript channel بيفتح كود Dart لأي صفحة الـ WebView يفتحها، فلو المستخدم راح لموقع تاني يقدر يناديه. والـ WebView ممكن يتنقل لصفحات مش موثوقة شكلها زي تطبيقك، ولو بتحط التوكن لأي URL هيتسرب. الحل: افتح محتواك بس على HTTPS، واعمل allowlist للتنقل بـ NavigationDelegate وافتح أي لينك تاني في المتصفح، وقلل الـ channel واعتبر رسايله input مش موثوق. والـ OAuth جوه WebView غلط: التطبيق يقدر يقرا اللي المستخدم بيكتبه، وجوجل بتمنعه أصلاً، فاستخدم متصفح النظام بـ ASWebAuthenticationSession وCustom Tabs مع PKCE.
@@CODE
```dart
final controller = WebViewController()
  ..setJavaScriptMode(JavaScriptMode.unrestricted) // only because our page needs it
  ..setNavigationDelegate(NavigationDelegate(
    onNavigationRequest: (request) {
      final uri = Uri.parse(request.url);
      if (uri.scheme == 'https' && uri.host == 'help.myapp.com') {
        return NavigationDecision.navigate;
      }
      launchUrl(uri, mode: LaunchMode.externalApplication); // anything else: system browser
      return NavigationDecision.prevent;
    },
  ))
  ..loadRequest(Uri.parse('https://help.myapp.com/faq'));
```

@@@ sec-07 | mid | logging, privacy, pii
@@Q
What must never appear in your app's logs, analytics or crash reports, and how do you prevent it?
@@QAR
ايه الحاجات اللي عمرها ما تظهر في الـ logs أو الـ analytics أو الـ crash reports بتاعة تطبيقك، وإزاي تمنع ده؟
@@A
**Never log**: access/refresh tokens, passwords, OTPs, full card or ID numbers, `Authorization` headers, full request/response bodies with personal data, precise location, and in most cases emails and phone numbers.

**Where leaks usually come from**
- `print` and `debugPrint` **still run in release builds**; on Android their output goes to logcat, which can be read over USB or by tools on rooted devices.
- An HTTP logging interceptor (e.g. Dio's `LogInterceptor`) left on in release prints headers and bodies — including the bearer token.
- Crash reports that attach the whole state or user object; analytics events with emails in parameters; error messages that include the server response.

**How to prevent it**
- Use one logger wrapper; enable verbose logs only in debug (`kDebugMode`) and **redact** sensitive fields.
- Add logging interceptors only in debug builds.
- Crashlytics/Sentry: a **pseudonymous user id**, custom keys without PII, scrub request data; respect consent (`setCrashlyticsCollectionEnabled(false)` until the user agrees where required, e.g. GDPR).
- Review analytics event parameters like you review an API.
@@AR
عمرك ما تعمل log للتوكنز أو الباسوردات أو الـ OTP أو أرقام الكروت أو هيدر الـ Authorization أو بيانات شخصية. التسريب بييجي غالباً من إن print وdebugPrint بيشتغلوا في الـ release وبيروحوا للـ logcat، أو logging interceptor نسيته شغال في الـ release فبيطبع التوكن، أو crash reports فيها بيانات المستخدم. الحل: logger واحد بيشتغل بالتفصيل في الـ debug بس وبيخفي الحقول الحساسة، والـ interceptor في الـ debug بس، وفي Crashlytics استخدم id مش اسم المستخدم ومن غير بيانات شخصية، واحترم موافقة المستخدم.
@@CODE
```dart
if (kDebugMode) {
  dio.interceptors.add(InterceptorsWrapper(
    onRequest: (options, handler) {
      final headers = Map.of(options.headers)
        ..updateAll((k, v) => k.toLowerCase() == 'authorization' ? '***' : v);
      log('→ ${options.method} ${options.path} $headers', name: 'http');
      handler.next(options);
    },
  ));
}

// Crash reporting: pseudonymous id, no email/phone
FirebaseCrashlytics.instance.setUserIdentifier(user.id);
```

@@@ sec-08 | senior | reverse-engineering, obfuscation
@@Q
How hard is it to reverse engineer a Flutter release app? What can an attacker extract, and how much does obfuscation help?
@@QAR
الـ reverse engineering لتطبيق Flutter في الـ release صعب قد ايه؟ المهاجم يقدر يطلّع ايه، والـ obfuscation بيفيد قد ايه؟
@@A
In release mode, Dart is **AOT-compiled to machine code** (`libapp.so` on Android, `App.framework` on iOS). There's no Dart source in the app, which makes it harder to read than a JavaScript or plain Java/Kotlin app — but far from impossible.

**What can be extracted**
- **Strings**: API URLs, endpoints, `--dart-define` values, hard-coded keys, error messages.
- **Assets**: everything in `flutter_assets/` (images, JSON, `.env` files) is readable after unzipping.
- **Symbols**: without obfuscation, class and function names are visible; tools exist that parse the Dart AOT snapshot and recover names and structure.
- **Runtime behaviour**: with Frida or a patched Flutter engine (e.g. tools like reFlutter), attackers can intercept traffic, **bypass certificate pinning**, and hook functions such as a root check.

**What `--obfuscate --split-debug-info` does**
It **renames** classes, functions and libraries to meaningless names and moves the symbol information out of the app. It does **not** encrypt strings or assets, and doesn't stop runtime hooking. Keep the generated symbol files private (you need them to read obfuscated crash stack traces).

**So the real defences are**: no secrets in the app, all authorization and business rules enforced on the server, attestation (Play Integrity / App Attest) to make modified apps and scripts fail, pinning + obfuscation to raise the cost, and monitoring the backend for abuse.
@@AR
في الـ release كود Dart بيتحول لـ machine code، فمفيش source جوه التطبيق وده بيصعّب القراية، بس مش مستحيل. المهاجم يقدر يطلّع الـ strings زي الـ URLs والمفاتيح، والـ assets كلها، وأسماء الكلاسات والدوال لو مفيش obfuscation، ووقت التشغيل يقدر بـ Frida يعدّي الـ certificate pinning أو يعدّل تشيك الروت. الـ obfuscate بيغيّر الأسماء بس، مش بيشفّر الـ strings ولا الـ assets ولا بيمنع الـ hooking، واحتفظ بملفات الرموز عندك عشان تقرا الكراشات. فالحماية الحقيقية: مفيش أسرار في التطبيق، والصلاحيات على السيرفر، وattestation، والـ pinning والـ obfuscation بيرفعوا التكلفة بس.
@@CODE
```bash
# Release build with obfuscation; keep the symbols OUT of the app (and private)
flutter build appbundle --release --obfuscate --split-debug-info=build/symbols

# Read an obfuscated crash stack trace later
flutter symbolize -i crash_stack.txt -d build/symbols/app.android-arm64.symbols
```
@@SOURCE
- Flutter docs — Obfuscate Dart code | https://docs.flutter.dev/deployment/obfuscate

@@@ sec-09 | senior | owasp, overview
@@Q
What is the OWASP Mobile Top 10? Give a Flutter example for a few of the risks.
@@QAR
يعني ايه OWASP Mobile Top 10؟ اديني مثال من Flutter على كذا خطر منهم.
@@A
The **OWASP Mobile Top 10** is a list of the most common security risks in mobile apps; the **MASVS** (verification standard) and **MASTG** (testing guide) turn it into a checklist that security reviewers and pentesters use. The 2024 list:

| # | Risk | Flutter example / mitigation |
|---|---|---|
| M1 | Improper Credential Usage | API secret in `--dart-define`; keep secrets on the server |
| M2 | Inadequate Supply Chain Security | an abandoned or malicious pub package; review packages, commit `pubspec.lock` |
| M3 | Insecure Authentication/Authorization | trusting a `role` sent by the app; check permissions on the server |
| M4 | Insufficient Input/Output Validation | unvalidated deep-link or WebView input |
| M5 | Insecure Communication | HTTP or disabled certificate checks (`badCertificateCallback` returning `true`); use HTTPS + pinning for high-risk apps |
| M6 | Inadequate Privacy Controls | PII in logs/analytics, collecting more than needed |
| M7 | Insufficient Binary Protections | no obfuscation, no attestation, easy to repackage |
| M8 | Security Misconfiguration | `android:debuggable`, exported components, `allowBackup` with sensitive data, cleartext traffic allowed |
| M9 | Insecure Data Storage | tokens in `SharedPreferences` instead of secure storage |
| M10 | Insufficient Cryptography | home-made encryption, hard-coded keys, weak algorithms |

In an interview you don't need to recite all ten; show you know the list exists, can map 3–4 items to real decisions in your app, and that the level of protection depends on the app's risk.
@@AR
الـ OWASP Mobile Top 10 قايمة بأشهر مشاكل الأمان في تطبيقات الموبايل، ومعاها MASVS وMASTG اللي بيستخدمهم اللي بيعملوا security review وpentest. أمثلة في فلاتر: سر في dart-define، وباكدج مهجور أو خبيث، والثقة في role جاي من التطبيق، وinput من deep link من غير تحقق، وHTTP أو تعطيل التحقق من الشهادة، وبيانات شخصية في الـ logs، ومفيش obfuscation أو attestation، وإعدادات زي debuggable وallowBackup، والتوكنز في SharedPreferences، وتشفير معمول باليد. في الإنترفيو مش لازم تحفظ العشرة، المهم تبيّن إنك عارفها وتربط 3 أو 4 منهم بقرارات حقيقية في تطبيقك.
@@SOURCE
- OWASP Mobile Top 10 | https://owasp.org/www-project-mobile-top-10/
- OWASP Mobile Application Security (MASVS / MASTG) | https://mas.owasp.org/

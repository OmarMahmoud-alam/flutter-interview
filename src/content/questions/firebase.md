@@@ fb-01 | junior | setup, flutterfire
@@Q
How do you set up Firebase in a Flutter project? Should `firebase_options.dart` be committed to git?
@@QAR
إزاي تجهّز Firebase في مشروع Flutter؟ وهل `firebase_options.dart` المفروض يترفع على git؟
@@A
1. Install the FlutterFire CLI and run `flutterfire configure`. It registers the Android/iOS/web apps in your Firebase project and generates `lib/firebase_options.dart` (plus `google-services.json` / `GoogleService-Info.plist`).
2. Add `firebase_core` and the plugins you need.
3. In `main`: `WidgetsFlutterBinding.ensureInitialized()` then `await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform)`.

**Committing it:** the API key and IDs in that file are **not secrets** — they only identify your project, and anyone can extract them from the app anyway. Real protection comes from **Security Rules, App Check and API key restrictions**. Many teams commit it; others git-ignore it and generate it in CI per flavor to keep environments clean. Never commit service-account keys (Admin SDK JSON).
@@AR
بتسطب FlutterFire CLI وتشغّل flutterfire configure فيعمل ملف firebase_options.dart، وبعدين في main تعمل ensureInitialized وFirebase.initializeApp. الـ keys اللي في الملف ده مش أسرار، هي بتعرّف المشروع بس وأي حد يقدر يطلعها من التطبيق، والحماية الحقيقية من Security Rules وApp Check. فرق كتير بترفعه وفرق بتعمله في الـ CI. بس أوعى ترفع service account keys.
@@CODE
```dart
import 'package:firebase_core/firebase_core.dart';
import 'firebase_options.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
  runApp(const App());
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 8 (Firebase) | https://dev.to/anurag_dev/flutter-interview-questions-part-8-firebase-backend-services-1lck

@@@ fb-03 | junior | firestore
@@Q
What is the difference between `get()` and `snapshots()` in Firestore?
@@QAR
ايه الفرق بين `get()` و`snapshots()` في Firestore؟
@@A
- **`get()`** — reads the document/query **once** and returns a `Future`. Use for data that doesn't need live updates or for one-off checks.
- **`snapshots()`** — returns a `Stream` that emits immediately and then **every time the data changes** (real-time listener). Use with `StreamBuilder` or a Bloc.

Each listener update is billed as reads for the changed documents, and listeners must be cancelled when no longer needed. `snapshot.metadata.hasPendingWrites` tells you a change is local and not yet confirmed by the server.
@@AR
الـ get بتقرا مرة واحدة وترجع Future. الـ snapshots بترجع Stream بيبعت كل ما الداتا تتغير (real-time). كل تحديث بيتحسب قراءات، فاقفل الـ listener لما متحتاجوش. وhasPendingWrites بتقولك إن التغيير لسه محلي.
@@CODE
```dart
final users = FirebaseFirestore.instance.collection('users');

// one-time read
final doc = await users.doc(uid).get();

// real-time
Stream<List<Order>> watchOrders(String uid) => FirebaseFirestore.instance
    .collection('orders')
    .where('userId', isEqualTo: uid)
    .orderBy('createdAt', descending: true)
    .snapshots()
    .map((s) => s.docs.map((d) => Order.fromJson(d.data())).toList());
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 8 (Firebase) | https://dev.to/anurag_dev/flutter-interview-questions-part-8-firebase-backend-services-1lck

@@@ fb-04 | mid | security-rules
@@Q
How do Firestore Security Rules work? What does "rules are not filters" mean?
@@QAR
الـ Firestore Security Rules بتشتغل إزاي؟ ويعني ايه "rules are not filters"؟
@@A
Security Rules run on Google's servers for every client read/write and decide **allow or deny** using `request.auth`, `request.resource.data` (the incoming data) and `resource.data` (the existing data). They are the real security layer — client code can be modified, rules can't.

**"Rules are not filters":** Firestore doesn't remove documents you're not allowed to see from a query result. It checks whether the **query itself** could ever return a forbidden document; if so, the **whole query fails** with `permission-denied`. So if the rule says `resource.data.ownerId == request.auth.uid`, the client query **must** include `.where('ownerId', isEqualTo: uid)`.

Also validate data shape in rules (types, allowed fields) and test them with the Emulator Suite.
@@AR
الـ Security Rules بتشتغل على سيرفر جوجل مع كل قراءة أو كتابة وبتقرر يسمح ولا لأ حسب المستخدم والداتا. دي الحماية الحقيقية لأن كود التطبيق ممكن يتعدل. "rules are not filters" يعني Firestore مش هيشيل الدوكيومنتس الممنوعة من النتيجة، لو الـ query ممكن ترجع حاجة ممنوعة الـ query كلها هتفشل، فلازم الـ query نفسها يكون فيها where على الـ ownerId. واختبر الـ rules بالـ Emulator.
@@CODE
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /notes/{noteId} {
      allow read, delete: if request.auth != null
                          && resource.data.ownerId == request.auth.uid;
      allow create: if request.auth != null
                    && request.resource.data.ownerId == request.auth.uid
                    && request.resource.data.title is string;
    }
  }
}
// Client must query: notes.where('ownerId', isEqualTo: uid)
```
@@SOURCE
- Hyring — Firebase Interview Questions (2026) | https://hyring.com/jobseeker-toolkit/interview-questions/technical/firebase
- dev.to — Flutter Interview Questions Part 8 (Firebase) | https://dev.to/anurag_dev/flutter-interview-questions-part-8-firebase-backend-services-1lck

@@@ fb-05 | mid | transactions, batch
@@Q
What is the difference between Firestore transactions and batched writes?
@@QAR
ايه الفرق بين الـ transactions والـ batched writes في Firestore؟
@@A
Both are **atomic** (all operations succeed or none do).
- **Transaction** — **read then write** based on what you read (e.g. decrement stock, increment a counter, transfer points). Firestore **retries** the function if the documents changed concurrently, so it must have no side effects. Requires a server connection (fails offline).
- **Batched write** — **writes only** (set/update/delete on many documents), up to 500 operations. No reads, no retries, and it works offline (queued and applied later).

For simple counters, `FieldValue.increment(1)` avoids a transaction entirely.
@@AR
الاتنين atomic. الـ transaction لما تقرا وتكتب على أساس اللي قريته زي تقليل المخزون، وبيعيد المحاولة لو حد غيّر الداتا في نفس الوقت، ومحتاج نت. الـ batch كتابة بس لحد 500 عملية من غير قراءة وبيشتغل offline. وللعدادات البسيطة استخدم FieldValue.increment.
@@CODE
```dart
final db = FirebaseFirestore.instance;

// transaction: read stock, then write
await db.runTransaction((tx) async {
  final ref = db.collection('products').doc(productId);
  final snap = await tx.get(ref);
  final stock = snap.get('stock') as int;
  if (stock < qty) throw StateError('Out of stock');
  tx.update(ref, {'stock': stock - qty});
});

// batch: many writes at once
final batch = db.batch();
for (final id in readIds) {
  batch.update(db.collection('notifications').doc(id), {'read': true});
}
await batch.commit();
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 8 (Firebase) | https://dev.to/anurag_dev/flutter-interview-questions-part-8-firebase-backend-services-1lck

@@@ fb-06 | mid | pagination
@@Q
How do you implement pagination in Firestore?
@@QAR
إزاي تعمل pagination في Firestore؟
@@A
Firestore has no efficient `offset` (skipped documents are still billed). Use **query cursors**: `orderBy` a field, `limit(n)`, keep the **last `DocumentSnapshot`** of each page, and request the next page with `startAfterDocument(lastDoc)`. Stop when a page returns fewer than `n` documents.

Order by a stable, unique-ish field (e.g. `createdAt` plus document ID) and create the composite index Firestore asks for.
@@AR
Firestore مفيهاش offset كويس لأن الدوكيومنتس اللي بتتخطاها بتتحسب. استخدم cursors: orderBy وlimit وتحتفظ بآخر document وتطلب الصفحة الجاية بـ startAfterDocument، ولما الصفحة ترجع أقل من الـ limit يبقى خلصت.
@@CODE
```dart
DocumentSnapshot<Map<String, dynamic>>? _last;
bool _hasMore = true;

Future<List<Post>> nextPage({int pageSize = 20}) async {
  if (!_hasMore) return [];
  Query<Map<String, dynamic>> q = FirebaseFirestore.instance
      .collection('posts')
      .orderBy('createdAt', descending: true)
      .limit(pageSize);
  if (_last != null) q = q.startAfterDocument(_last!);

  final snap = await q.get();
  if (snap.docs.isNotEmpty) _last = snap.docs.last;
  _hasMore = snap.docs.length == pageSize;
  return snap.docs.map((d) => Post.fromJson(d.data())).toList();
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 8 (Firebase) | https://dev.to/anurag_dev/flutter-interview-questions-part-8-firebase-backend-services-1lck

@@@ fb-07 | senior | data-modeling
@@Q
How do you model data in Firestore: subcollections vs nested maps vs root collections?
@@QAR
إزاي تصمّم الـ data في Firestore: subcollections ولا nested maps ولا root collections؟
@@A
Design for your **queries**, not for normalisation:
- **Nested map / array inside a document** — small, bounded data always read together (address, settings). Remember the **1 MiB document limit** and that you can't query inside large arrays well.
- **Subcollection** (`users/{id}/orders`) — unbounded, owned data that you read separately; security rules map nicely to the parent. Deleting a parent document does **not** delete its subcollections.
- **Root collection** (`orders` with `userId` field) — when you need to query across all parents (admin dashboards) — or use **collection group queries** on subcollections.

**Denormalise** (duplicate the author's name on each post) to avoid extra reads, and keep copies in sync with Cloud Functions. Avoid hot documents written many times per second (use distributed counters).
@@AR
صمّم على حسب الـ queries مش على حسب الـ normalization. الـ map جوه الدوكيومنت للداتا الصغيرة اللي بتتقري مع بعض، وخلي بالك من حد 1 ميجا. الـ subcollection للداتا الكتيرة التابعة لحاجة، ومسح الأب مش بيمسحها. الـ root collection لما تحتاج تعمل query على الكل، أو collection group. وكرّر الداتا عشان توفر قراءات وزامنها بـ Cloud Functions.
@@SOURCE
- dev.to — Flutter Interview Questions Part 8 (Firebase) | https://dev.to/anurag_dev/flutter-interview-questions-part-8-firebase-backend-services-1lck

@@@ fb-08 | junior | firestore, rtdb
@@Q
What is the difference between Cloud Firestore and the Firebase Realtime Database?
@@QAR
ايه الفرق بين Cloud Firestore والـ Firebase Realtime Database؟
@@A
| | Firestore | Realtime Database |
|---|---|---|
| Data model | Collections & documents | One big JSON tree |
| Queries | Compound queries, ordering, indexes | Simple (one order/filter per query) |
| Scaling | Automatic, multi-region | Sharding by instance |
| Pricing | Per document read/write/delete | Per GB stored & downloaded |
| Latency | Low | Very low — good for presence, live cursors |
| Offline | Mobile + web | Mobile |

Firestore is the default choice for most apps; RTDB still fits very frequent tiny updates like **online presence** or typing indicators. Many apps use both.
@@AR
الـ Firestore فيه collections وdocuments وqueries قوية وبيتحسب بعدد القراءات، وهو الاختيار الافتراضي. الـ Realtime Database شجرة JSON واحدة وqueries بسيطة وبيتحسب بالحجم، وأسرع شوية فمناسب للحاجات اللي بتتغير كتير زي online presence. وتطبيقات كتير بتستخدم الاتنين.
@@SOURCE
- dev.to — Flutter Interview Questions Part 8 (Firebase) | https://dev.to/anurag_dev/flutter-interview-questions-part-8-firebase-backend-services-1lck

@@@ fb-09 | mid | auth
@@Q
How do you handle authentication state with Firebase Auth? How do you link multiple sign-in providers to one account?
@@QAR
إزاي تتعامل مع حالة الـ authentication في Firebase Auth؟ وإزاي تربط كذا sign-in provider بحساب واحد؟
@@A
- Listen to `FirebaseAuth.instance.authStateChanges()` (sign-in/out), `idTokenChanges()` (also token refresh) or `userChanges()` (also profile updates). Drive routing from this stream (e.g. a go_router `redirect` with `refreshListenable`).
- On mobile the session is **persisted automatically**; `signOut()` clears it (also sign out of Google Sign-In if used).
- **Linking providers**: while signed in, call `user.linkWithCredential(credential)` so email, Google and phone all map to the same `uid`. If sign-in throws `account-exists-with-different-credential`, sign in with the existing provider first and then link.
@@AR
اسمع لـ authStateChanges وخلي الراوتر يعمل redirect على أساسها. على الموبايل الـ session بتتحفظ لوحدها. وعشان تربط أكتر من طريقة دخول بنفس الحساب استخدم linkWithCredential، ولو ظهر خطأ account-exists-with-different-credential ادخل بالطريقة القديمة الأول وبعدين اربط.
@@CODE
```dart
final router = GoRouter(
  // GoRouterRefreshStream: a small ChangeNotifier you write that calls notifyListeners() on each stream event
  refreshListenable: GoRouterRefreshStream(FirebaseAuth.instance.authStateChanges()),
  redirect: (context, state) {
    final loggedIn = FirebaseAuth.instance.currentUser != null;
    if (!loggedIn && state.matchedLocation != '/login') return '/login';
    return null;
  },
  routes: [/* ... */],
);

Future<void> linkGoogle(OAuthCredential googleCredential) async {
  await FirebaseAuth.instance.currentUser!.linkWithCredential(googleCredential);
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 8 (Firebase) | https://dev.to/anurag_dev/flutter-interview-questions-part-8-firebase-backend-services-1lck
- Hyring — Firebase Interview Questions (2026) | https://hyring.com/jobseeker-toolkit/interview-questions/technical/firebase

@@@ fb-10 | mid | app-check, security
@@Q
What is Firebase App Check and what does it protect?
@@QAR
يعني ايه Firebase App Check وبيحمي ايه؟
@@A
App Check verifies that requests to your backend (Firestore, Storage, Functions, Firebase AI Logic, your own APIs) come from **your genuine app on a real device**, not from a script using your public API key. It uses platform attestation: **Play Integrity** on Android, **App Attest / DeviceCheck** on iOS, reCAPTCHA on web.

Rollout: activate it in the app, monitor metrics, then **enforce** per service. Use the **debug provider** for emulators and CI. It complements — doesn't replace — Security Rules and authentication.
@@AR
الـ App Check بيتأكد إن الطلبات جاية من تطبيقك الحقيقي على جهاز حقيقي مش من script بيستخدم الـ API key. بيستخدم Play Integrity في أندرويد وApp Attest في iOS. فعّله وراقب وبعدين اعمل enforce، واستخدم debug provider للإيميوليتر. وده مكمّل للـ Security Rules مش بديل.
@@CODE
```dart
await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
await FirebaseAppCheck.instance.activate(
  androidProvider: kDebugMode ? AndroidProvider.debug : AndroidProvider.playIntegrity,
  appleProvider: kDebugMode ? AppleProvider.debug : AppleProvider.appAttest,
);
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 8 (Firebase) | https://dev.to/anurag_dev/flutter-interview-questions-part-8-firebase-backend-services-1lck

@@@ fb-11 | mid | fcm, push, background
@@Q
What is the difference between FCM notification messages and data messages? How do topics work, and why might notifications work in the foreground but not in the background (or vice versa)?
@@QAR
ايه الفرق بين الـ notification messages والـ data messages في FCM؟ والـ topics بتشتغل إزاي، وليه الإشعارات ممكن تشتغل والتطبيق مفتوح ومتشتغلش وهو في الخلفية (أو العكس)؟
@@A
- **Notification message** (`notification` payload) — when the app is in the **background/terminated**, the **OS displays it** automatically; your code runs only when the user taps it. In the foreground you get it in `onMessage` and must show it yourself (`flutter_local_notifications`).
- **Data message** (`data` payload only) — never shown automatically; your app handles it (`onMessage` / background handler) — useful for silent sync or custom notifications.
- Messages can contain **both**.

**Topics**: `FirebaseMessaging.instance.subscribeToTopic('offers')`; the server sends to `/topics/offers` without storing tokens — good for broadcasts, not per-user messages.

**Works in one state but not the other — common causes**
- Foreground: FCM does **not** show a system notification while the app is open; display it yourself from `onMessage`.
- The background handler must be a **top-level or static** function annotated `@pragma('vm:entry-point')`, registered with `FirebaseMessaging.onBackgroundMessage` before `runApp`.
- iOS: APNs key missing in Firebase, Push Notifications + Background Modes capabilities not enabled, or testing on a simulator without push support.
- Android: data-only messages need high priority; battery optimisation on some OEMs kills background work.
@@AR
الـ notification message النظام بيعرضها لوحده لو التطبيق في الخلفية، وفي الـ foreground لازم تعرضها إنت بـ local notifications. الـ data message عمرها ما بتتعرض لوحدها والتطبيق هو اللي بيتعامل معاها، مناسبة للـ sync الصامت. الـ topics بتشترك فيها والسيرفر يبعت للـ topic كله من غير توكنز. لو الإشعارات شغالة في حالة ومش شغالة في التانية: الـ background handler لازم يبقى دالة top-level عليها pragma ومتسجلة قبل runApp، وفي iOS اتأكد من مفتاح APNs والـ capabilities، وفي أندرويد بعض الشركات بتقفل الشغل في الخلفية.
@@CODE
```dart
@pragma('vm:entry-point')
Future<void> _onBackgroundMessage(RemoteMessage message) async {
  await Firebase.initializeApp();
  // handle data message
}

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp();
  FirebaseMessaging.onBackgroundMessage(_onBackgroundMessage);
  await FirebaseMessaging.instance.subscribeToTopic('offers');
  runApp(const App());
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 8 (Firebase) | https://dev.to/anurag_dev/flutter-interview-questions-part-8-firebase-backend-services-1lck
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ fb-12 | senior | custom-claims, roles
@@Q
How do you implement role-based access (admin, editor, user) with Firebase?
@@QAR
إزاي تعمل role-based access (admin وeditor وuser) بـ Firebase؟
@@A
Use **custom claims** on the user's ID token:
1. Set them **only on a trusted server** (Cloud Function / Admin SDK): `setCustomUserClaims(uid, {admin: true})`. Never let the client write its own role.
2. Check them in **Security Rules**: `request.auth.token.admin == true`.
3. In the app, read them with `getIdTokenResult()` to show/hide UI — UI checks are cosmetic; rules are the enforcement.
4. Claims are cached in the token (refreshed about every hour), so after changing a role call `getIdToken(true)` to force a refresh.

Keep claims small (1000 bytes max); store detailed permissions in Firestore if needed.
@@AR
استخدم custom claims في التوكن، وتتحط من السيرفر بس بالـ Admin SDK، ومتخليش التطبيق يكتب الدور بتاعه. اتشيك عليها في الـ Security Rules، وفي التطبيق اقراها عشان تخبي أو تظهر حاجات بس ده شكلي والـ rules هي الحماية. ولما تغير الدور اعمل getIdToken(true) عشان التوكن يتحدث.
@@CODE
```javascript
// Cloud Function (Admin SDK) — trusted environment
await admin.auth().setCustomUserClaims(uid, { role: 'editor' });

// firestore.rules
// allow write: if request.auth.token.role in ['admin', 'editor'];
```
@@SOURCE
- Hyring — Firebase Interview Questions (2026) | https://hyring.com/jobseeker-toolkit/interview-questions/technical/firebase

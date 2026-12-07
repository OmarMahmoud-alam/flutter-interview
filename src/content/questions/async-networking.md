@@@ net-01 | junior | futurebuilder
@@Q
How does FutureBuilder work, and what is the most common mistake with it?
@@QAR
الـ FutureBuilder بيشتغل إزاي، وايه أشهر غلطة فيه؟
@@A
`FutureBuilder` listens to a `Future` and rebuilds with an `AsyncSnapshot` (`connectionState`, `hasData`, `hasError`, `data`, `error`).

**Most common mistake:** creating the future inside `build` (`future: api.fetch()`). Every rebuild starts a **new** request and resets the snapshot to `waiting`. Create the future once (in `initState`, or in a cubit/provider) and pass the stored reference.
@@AR
الـ FutureBuilder بيسمع لـ Future وبيعمل rebuild بـ snapshot فيه الحالة والداتا والخطأ. أشهر غلطة إنك تعمل الـ future جوه build، فكل rebuild يبعت ريكوست جديد. اعمله مرة واحدة في initState أو في cubit.
@@CODE
```dart
class _ProductsState extends State<Products> {
  late final Future<List<Product>> _future;

  @override
  void initState() {
    super.initState();
    _future = repo.getProducts(); // created once
  }

  @override
  Widget build(BuildContext context) => FutureBuilder<List<Product>>(
        future: _future,
        builder: (context, snap) {
          if (snap.connectionState != ConnectionState.done) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snap.hasError) return Text('Error: ${snap.error}');
          final items = snap.data!;
          return ListView(children: [for (final p in items) Text(p.name)]);
        },
      );
}
```

@@@ net-02 | junior | streambuilder
@@Q
When would you use StreamBuilder?
@@QAR
امتى تستخدم StreamBuilder؟
@@A
When the UI must reflect a value that changes over time: Firestore snapshots, WebSocket messages, connectivity status, auth state, a BLoC's stream. It subscribes on mount and unsubscribes on dispose automatically. The same rule applies as `FutureBuilder`: don't create the stream inside `build`.
@@AR
لما الـ UI محتاج يعكس قيمة بتتغير على طول زي Firestore أو WebSocket أو حالة النت أو الـ auth. بيعمل subscribe وunsubscribe لوحده. ونفس القاعدة: متعملش الـ stream جوه build.

@@@ net-03 | mid | http, dio, interceptors
@@Q
`http` vs `dio` — which do you use and why? How does Dio work internally (interceptors chain, transformers, `CancelToken`)?
@@QAR
`http` ولا `dio`، بتستخدم أنهي وليه؟ وDio بيشتغل إزاي من جوه (الـ interceptors chain والـ transformers و`CancelToken`)؟
@@A
- **`http`** — official, minimal, composable. Good for simple needs.
- **`dio`** — richer: interceptors (auth tokens, logging, retry), global `BaseOptions` (base URL, timeouts, headers), request cancellation (`CancelToken`), `FormData`/multipart uploads with progress, typed `DioException`s. For a production app with auth refresh and logging, `dio` (often with `retrofit`) saves a lot of code.

**Dio's pipeline**
1. **`BaseOptions`**: defaults merged into every request.
2. **Interceptors `onRequest`** run in order: `handler.next(options)` to continue, `handler.resolve(response)` to answer immediately (e.g. from cache), `handler.reject(error)` to fail.
3. **`HttpClientAdapter`** sends the bytes (`dart:io` `HttpClient` on mobile/desktop, `XMLHttpRequest` on web); swappable (e.g. Cronet/URLSession adapter).
4. **`Transformer`** encodes the body and decodes the response; the default `BackgroundTransformer` decodes large JSON in a background isolate.
5. **Interceptors `onResponse` / `onError`**: e.g. on a 401, refresh the token and retry. Use **`QueuedInterceptor`** so parallel 401s trigger only one refresh.

**`CancelToken`** cancels in-flight requests (search-as-you-type, leaving a screen), and every failure is a **`DioException`** with a `type` (`connectionTimeout`, `badResponse`, `cancel`...) you map to user-friendly errors.
@@AR
الـ http رسمي وبسيط. الـ dio فيه interceptors للتوكن والـ logging والـ retry، وإعدادات عامة، وإلغاء الريكوست، ورفع ملفات مع progress، فبيوفر كود كتير في الـ production. الطلب في Dio بيعدي على pipeline: الـ BaseOptions، بعدين الـ interceptors في onRequest، بعدين الـ adapter اللي بيبعت فعلاً، والـ transformer اللي بيفك الـ JSON الكبير في isolate، وبعدين onResponse أو onError زي refresh التوكن عند 401. استخدم QueuedInterceptor عشان الـ refresh يحصل مرة واحدة، والـ CancelToken عشان تلغي الطلبات.
@@CODE
```dart
final dio = Dio(BaseOptions(
  baseUrl: 'https://api.example.com',
  connectTimeout: const Duration(seconds: 10),
));

dio.interceptors.add(QueuedInterceptorsWrapper(
  onRequest: (options, handler) {
    options.headers['Authorization'] = 'Bearer ${tokens.access}';
    handler.next(options);
  },
  onError: (e, handler) async {
    if (e.response?.statusCode == 401 && await tokens.refresh()) {
      e.requestOptions.headers['Authorization'] = 'Bearer ${tokens.access}';
      return handler.resolve(await dio.fetch(e.requestOptions));
    }
    handler.next(e);
  },
));

// cancel the previous search when the query changes
CancelToken? _searchToken;
Future<Response> search(String q) {
  _searchToken?.cancel();
  _searchToken = CancelToken();
  return dio.get('/search', queryParameters: {'q': q}, cancelToken: _searchToken);
}
```
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e

@@@ net-04 | senior | interceptors, auth
@@Q
How would you implement automatic access-token refresh?
@@QAR
إزاي تعمل refresh للـ access token أوتوماتيك؟
@@A
Use a `dio` interceptor:
1. `onRequest` — attach the access token.
2. `onError` — on **401**, call the refresh endpoint (with a separate Dio instance to avoid loops), store the new tokens, and **retry** the original request.
3. **Queue concurrent requests** while a refresh is in progress so you only refresh once (e.g. a shared `Completer`/`Future`).
4. If refresh fails, clear tokens and emit "logged out" so the app navigates to login.

Store tokens in `flutter_secure_storage`, not SharedPreferences.
@@AR
اعمل interceptor في dio: يحط التوكن في كل ريكوست، ولو رجع 401 يعمل refresh بـ Dio منفصل ويعيد الريكوست الأصلي. والريكوستات اللي جت وقت الـ refresh تستنى نفس الـ Future عشان تعمل refresh مرة واحدة بس. لو فشل امسح التوكن ورجّع لصفحة الدخول. واحفظ التوكن في secure storage.
@@CODE
```dart
class AuthInterceptor extends QueuedInterceptor {
  AuthInterceptor(this._dio, this._tokens);
  final Dio _dio;               // main client (for retry)
  final TokenStore _tokens;
  final _refreshDio = Dio();    // separate client, no interceptors

  @override
  void onRequest(RequestOptions o, RequestInterceptorHandler h) async {
    final token = await _tokens.access();
    if (token != null) o.headers['Authorization'] = 'Bearer $token';
    h.next(o);
  }

  @override
  void onError(DioException e, ErrorInterceptorHandler h) async {
    if (e.response?.statusCode != 401) return h.next(e);
    try {
      final res = await _refreshDio.post('/auth/refresh',
          data: {'refresh': await _tokens.refresh()});
      await _tokens.save(res.data['access'], res.data['refresh']);
      final retry = await _dio.fetch(e.requestOptions
        ..headers['Authorization'] = 'Bearer ${res.data['access']}');
      h.resolve(retry);
    } catch (_) {
      await _tokens.clear();
      h.next(e);
    }
  }
}
```
@@FOLLOW
- Why `QueuedInterceptor` instead of `Interceptor`?

@@@ net-05 | mid | json
@@Q
How do you handle JSON serialization in Flutter?
@@QAR
إزاي تتعامل مع الـ JSON serialization في Flutter؟
@@A
- **Manual** — `fromJson`/`toJson` by hand with `dart:convert`. Fine for small models.
- **Code generation** — `json_serializable` (+ `json_annotation`) generates the boilerplate; `freezed` adds immutability, `copyWith`, `==` and union types on top.
- Parse big payloads off the UI isolate (`Isolate.run`/`compute`).

Flutter doesn't support runtime reflection (`dart:mirrors`) because of tree shaking/AOT, which is why code generation is used.
@@AR
يا إما تكتب fromJson وtoJson بإيدك للموديلات الصغيرة، يا إما تستخدم json_serializable أو freezed يولّدوا الكود. والـ JSON الكبير اعمله parse في isolate تاني. فلاتر مفيهاش reflection عشان الـ AOT والـ tree shaking، وعشان كده بنستخدم code generation.
@@CODE
```dart
import 'package:freezed_annotation/freezed_annotation.dart';
part 'product.freezed.dart';
part 'product.g.dart';

@freezed
abstract class Product with _$Product {
  const factory Product({
    required String id,
    required String name,
    @JsonKey(name: 'price_cents') required int priceCents,
  }) = _Product;

  factory Product.fromJson(Map<String, dynamic> json) => _$ProductFromJson(json);
}
```

@@@ net-06 | junior | local-storage, local-database
@@Q
What local storage options exist in Flutter, and when do you use each? How do you choose a local database (sqflite, Drift, Isar, Hive), SQL or NoSQL?
@@QAR
ايه طرق التخزين المحلي في Flutter، وامتى تستخدم كل واحدة؟ وإزاي تختار local database (sqflite أو Drift أو Isar أو Hive)، SQL ولا NoSQL؟
@@A
- **SharedPreferences** — small key-value settings (theme, onboarding seen). Not for secrets or large data.
- **flutter_secure_storage** — tokens and secrets (Keychain / Android Keystore-backed encryption).
- **Files** (`path_provider`) — images, downloads, large blobs.
- **sqflite** — SQLite through a plugin: hand-written SQL, manual row mapping and migrations; mature, with relations, joins and transactions.
- **Drift** — a typed, codegen layer on SQLite: compile-time checked queries, reactive `Stream` queries, migration helpers. The usual choice for relational data.
- **Isar / ObjectBox** — NoSQL **object databases**: store Dart objects directly with indexes and fast queries; weaker for complex relations and ad-hoc reporting.
- **Hive** — a simple key-value "box" store; good for caching and small data.

**How to choose:** relational data, joins, reports → **Drift**; caching objects with simple queries → Isar/ObjectBox or Hive. Check **maintenance status** (the original Isar and Hive slowed down; `isar_community` and `hive_ce` continued them), and hide the DB behind a repository/data source so you can switch later.
@@AR
الـ SharedPreferences للإعدادات الصغيرة، والـ secure storage للتوكنز والأسرار، والملفات للصور والحاجات الكبيرة. الـ sqflite هو SQLite بـ SQL مكتوب بإيدك، والـ Drift طبقة typed فوقه ومعاها streams وmigrations. الـ Isar وObjectBox بيخزنوا الـ objects على طول وسريعين، والـ Hive مخزن key-value بسيط. لو الداتا فيها علاقات وjoins استخدم Drift، ولو caching لـ objects استخدم Isar أو Hive. وبص على حالة صيانة الباكدج، وحط الداتابيز ورا repository عشان تقدر تغيّرها بعدين.
@@SOURCE
- Medium — Hardest Flutter Interview Questions (Asked in YC-Backed Startups) | https://medium.com/@flutter-interview/hardest-flutter-interview-questions-asked-in-yc-backed-startups-2ae5ccfa786c

@@@ net-07 | mid | future-wait
@@Q
How do you run several async calls in parallel? What happens if one fails?
@@QAR
إزاي تشغّل كذا async call في نفس الوقت؟ وايه اللي يحصل لو واحدة فشلت؟
@@A
Start the futures first, then await them together with `Future.wait([...])` (or record syntax `(f1, f2).wait`). Total time ≈ the slowest call instead of the sum.

By default `Future.wait` completes with the **first error** (other futures keep running, results are discarded). Use `eagerError: false`, or handle errors per future, if you need partial results. With records, `.wait` throws a `ParallelWaitError` containing all values and errors.
@@AR
ابدأ الـ futures الأول وبعدين استناهم مع بعض بـ Future.wait، فالوقت يبقى قد أبطأ واحد بس مش المجموع. لو واحد فشل، Future.wait بترجع أول error. لو عايز نتايج جزئية امسك الخطأ لكل future لوحده.
@@CODE
```dart
Future<void> loadHome() async {
  final (user, feed, banners) = await (
    api.getUser(),
    api.getFeed(),
    api.getBanners(),
  ).wait; // runs in parallel
  print('${user.name} ${feed.length} ${banners.length}');
}
```

@@@ net-08 | mid | debounce, cancel
@@Q
How do you implement a search-as-you-type field efficiently?
@@QAR
إزاي تعمل search-as-you-type بكفاءة؟
@@A
- **Debounce** input (e.g. 300 ms) so you don't send a request per keystroke.
- **Cancel / ignore stale responses** so an older slow response doesn't overwrite a newer one (Bloc `restartable()` transformer, `CancelToken` in dio, or compare a request id).
- Skip empty/duplicate queries (`distinct`).
- Cache recent results.
@@AR
اعمل debounce حوالي 300 مللي عشان متبعتش ريكوست مع كل حرف، وألغي أو تجاهل الردود القديمة عشان رد بطيء قديم مايغطيش على الجديد، وتجاهل الكلمات الفاضية أو المتكررة، واعمل كاش للنتايج.
@@CODE
```dart
class SearchCubit extends Cubit<List<String>> {
  SearchCubit(this._repo) : super(const []);
  final SearchRepository _repo;
  Timer? _debounce;
  int _requestId = 0;

  void onQueryChanged(String q) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 300), () async {
      final id = ++_requestId;
      final results = await _repo.search(q);
      if (id == _requestId && !isClosed) emit(results); // ignore stale
    });
  }

  @override
  Future<void> close() {
    _debounce?.cancel();
    return super.close();
  }
}
```

@@@ net-09 | senior | websockets, realtime
@@Q
How would you handle a WebSocket connection in a Flutter app?
@@QAR
إزاي تتعامل مع WebSocket connection في تطبيق Flutter؟
@@A
- Wrap it in a service/repository that exposes a `Stream` of typed messages and a `send` method.
- Handle **reconnection** with exponential backoff, and resubscribe after reconnecting.
- Send heartbeats/pings to detect dead connections.
- Pause or close the connection when the app goes to background (lifecycle), reconnect on resume.
- Parse messages off the UI thread if they're large; always close the channel and cancel subscriptions.
@@AR
لف الـ WebSocket في service بيطلع Stream من رسايل typed وميثود send. اعمل reconnect مع exponential backoff، وابعت ping عشان تعرف لو الاتصال مات، واقفله لما التطبيق يروح background وافتحه لما يرجع، ومتنساش تقفل الـ channel.

@@@ net-10 | mid | connectivity
@@Q
How do you detect offline state? Is `connectivity_plus` enough?
@@QAR
إزاي تعرف إن المستخدم offline؟ وهل `connectivity_plus` كفاية؟
@@A
`connectivity_plus` tells you the **network type** (wifi, mobile, none), not whether the internet is actually reachable (captive portals, no data). For real reachability, ping your backend or use a package like `internet_connection_checker_plus`, and — most importantly — handle request failures gracefully (`SocketException`, timeouts) rather than relying only on a pre-check.
@@AR
الـ connectivity_plus بيقولك نوع الشبكة بس، مش لو النت شغال فعلاً. عشان تتأكد اعمل ping للسيرفر، والأهم إنك تتعامل مع فشل الريكوست صح بدل ما تعتمد على الفحص بس.

@@@ net-11 | mid | retry, backoff
@@Q
How would you implement retry logic with exponential backoff?
@@QAR
إزاي تعمل retry logic بـ exponential backoff؟
@@A
Retry only **transient** failures (timeouts, connection errors, 5xx, 429) — never 4xx validation errors — and only for **idempotent** requests (GET, or POST with an idempotency key). Wait longer after each attempt (e.g. 0.5s, 1s, 2s, 4s) plus random **jitter** so many clients don't retry at the same moment, and cap the number of attempts. Respect a `Retry-After` header. In dio, an interceptor or the `dio_smart_retry` package does this.
@@AR
اعمل retry للأخطاء المؤقتة بس زي timeout أو 5xx أو 429، ومش لأخطاء الـ 4xx، وللريكوستات اللي تكرارها آمن. استنى وقت بيزيد الضعف كل مرة مع شوية عشوائية عشان كل المستخدمين مايعملوش retry في نفس اللحظة، وحط حد أقصى للمحاولات.
@@CODE
```dart
Future<T> retry<T>(Future<T> Function() task, {int maxAttempts = 4}) async {
  final random = Random();
  for (var attempt = 1; ; attempt++) {
    try {
      return await task();
    } on DioException catch (e) {
      final transient = e.type == DioExceptionType.connectionTimeout ||
          e.type == DioExceptionType.connectionError ||
          (e.response?.statusCode ?? 0) >= 500;
      if (!transient || attempt >= maxAttempts) rethrow;
      final delayMs = 500 * pow(2, attempt - 1) + random.nextInt(250);
      await Future.delayed(Duration(milliseconds: delayMs.toInt()));
    }
  }
}
```
@@SOURCE
- debasmitasarkar/flutter_interview_topics (GitHub) | https://github.com/debasmitasarkar/flutter_interview_topics

@@@ net-12 | senior | caching, images
@@Q
How do you cache API responses in a Flutter app? For example, design the caching layer for a news app that shows articles with images.
@@QAR
إزاي تعمل cache لردود الـ API في تطبيق Flutter؟ مثلاً صمّم الـ caching layer لتطبيق أخبار بيعرض مقالات بصور.
@@A
Pick a strategy per endpoint:
- **Cache-first** — show cached data, refresh only when stale (catalogues, config).
- **Network-first** — try the network, fall back to cache when offline (feeds).
- **Stale-while-revalidate** — show cache instantly, fetch in the background, update the UI (best UX for most lists).

Implementation: store responses in a DB (Drift/Isar/Hive) with a timestamp/TTL inside the **repository**, or use HTTP caching (`dio_cache_interceptor` honouring `ETag`/`Cache-Control`). Never cache sensitive data unencrypted.

**News app example**
- **Articles**: local DB with `fetchedAt`, stale-while-revalidate, keep the last N for offline reading; pull-to-refresh forces network.
- **Images — two levels**: memory (`ImageCache`, tune `maximumSizeBytes`, decode at display size with `cacheWidth`) and disk (`cached_network_image` / `flutter_cache_manager` with TTL and max count); request sized images from the CDN (`?w=600`).
- **Prefetch** the next items' images while scrolling (`precacheImage`) and article bodies on Wi-Fi.
- **Invalidation**: ETags/`updatedAt`, clear on writes, logout or storage pressure, versioned cache keys after format changes. Measure hit rate and storage size.
@@AR
اختار استراتيجية لكل endpoint: cache-first للحاجات اللي مبتتغيرش كتير، network-first للفيد، وstale-while-revalidate تعرض الكاش فوراً وتحدث في الخلفية وده الأحسن غالباً. احفظ الردود في داتابيز مع وقت انتهاء جوه الـ repository أو استخدم HTTP caching. في تطبيق أخبار: المقالات في داتابيز محلية وتتعرض على طول وتتحدث في الخلفية، والصور مستويين ذاكرة وديسك مع مقاس مناسب من الـ CDN، وحمّل صور العناصر الجاية مسبقاً، وامسح الكاش لما البيانات تتغير أو عند الـ logout.
@@SOURCE
- debasmitasarkar/flutter_interview_topics (GitHub) | https://github.com/debasmitasarkar/flutter_interview_topics
- dev.to — Flutter Interview Questions Part 13 | https://dev.to/anurag_dev/flutter-interview-questions-part-13-real-world-scenarios-system-design-4ofn

@@@ net-14 | mid | graphql, api
@@Q
How do you use GraphQL in Flutter? What are its pros and cons compared with REST?
@@QAR
إزاي تستخدم GraphQL في Flutter؟ وايه مميزاته وعيوبه مقارنة بـ REST؟
@@A
Packages: **`graphql_flutter`** (client + widgets like `Query`/`Mutation`, with a normalized cache) and **`ferry`** (strongly typed with code generation from the schema). `graphql_codegen` can also generate typed classes for `graphql_flutter`.

**Pros**
- The client asks for **exactly the fields** it needs → no over-fetching, which matters on mobile data.
- One request can fetch related data that would need several REST calls.
- A typed schema that tools can generate Dart models from.
- **Subscriptions** for real-time updates over WebSocket.
- A normalized cache: updating an object updates it everywhere it's shown.

**Cons**
- Harder caching at the HTTP level (usually one POST endpoint, no simple CDN/browser caching).
- Errors often come back with **status 200** plus an `errors` array, so you must check both.
- More complexity (schema, codegen, cache rules) and server-side issues like N+1 queries.
- File uploads and rate limiting are less straightforward.

Choose GraphQL when screens need flexible, nested data from many sources; REST is simpler for small, resource-based APIs.
@@AR
في Flutter بتستخدم graphql_flutter أو ferry اللي بيعمل typed classes من الـ schema. مميزات GraphQL إنك بتطلب الحقول اللي محتاجها بالظبط، وفي request واحد، ومعاه subscriptions وcache ذكي. عيوبه إن الـ caching على مستوى الـ HTTP أصعب، والـ errors بترجع مع status 200 جوه errors، والتعقيد أكتر. استخدمه لما الشاشات محتاجة داتا متداخلة من مصادر كتير.
@@CODE
```dart
const getUser = r'''
  query GetUser($id: ID!) {
    user(id: $id) { id name avatarUrl orders(last: 3) { id total } }
  }
''';

final result = await client.query(QueryOptions(
  document: gql(getUser),
  variables: {'id': '42'},
));

if (result.hasException) {
  // network error OR GraphQL `errors` (often with HTTP 200)
  throw result.exception!;
}
final user = result.data!['user'];
```


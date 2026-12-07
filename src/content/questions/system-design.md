@@@ sd-01 | senior | framework, interview
@@Q
How do you approach a mobile system design interview? Walk me through your steps.
@@QAR
بتتعامل إزاي مع إنترفيو mobile system design؟ اشرحلي الخطوات اللي بتمشي عليها.
@@A
The interviewer cares more about **how you think and communicate** than about one perfect diagram. A typical 45–60 minute round, and how to spend it:

1. **Clarify scope (≈5 min).** Ask: client only, client + API (the most common), or client + API + backend? Then split requirements:
   - **Functional**: 3–5 core features ("see a feed, like a post, open details"). Name what is **out of scope** (login, posting, analytics) so you don't drift.
   - **Non-functional**: offline support, real-time updates, low-end devices / emerging markets, battery and data usage, number of users, accessibility, localization.
   - Useful questions: how fresh must data be (pull vs push)? Strong or eventual consistency? Media types? Team size (modularity)?
2. **High-level design (≈10 min).** Draw the client layers and the server pieces it talks to:
   - Server side: API / backend, push provider (FCM/APNs), CDN for media.
   - Client side: API client → **repository** → local database as the **single source of truth** → state holders (Bloc/Riverpod) → UI. Plus image loader, navigation, DI, analytics.
   - Define the **API**: endpoints, pagination, the real-time channel, error codes (401, 429), versioning.
3. **Deep dive (≈20–30 min).** Ask the interviewer which area to go deep on, or pick one you know well: pagination and caching, offline sync, image loading and scroll performance, the real-time connection, or state management.
4. **Wrap-up (≈5 min).** Name the trade-offs you made, the risks, and what you'd add next (monitoring, feature flags, staged rollout).

Signals that score well: stating assumptions out loud, comparing two options before choosing, keeping business logic out of widgets, testability, and thinking about failure (no network, app killed, token expired).
@@AR
الإنترفيور بيهمه طريقة تفكيرك وكلامك أكتر من رسمة perfect. الأول حدد الـ scope: هتصمم الموبايل بس ولا الموبايل والـ API ولا كمان الباك إند؟ وبعدين قسم المتطلبات: 3–5 features أساسية، وحاجات زي الـ offline والـ real-time والأجهزة الضعيفة والبطارية، وقول صراحة ايه اللي برّه الـ scope. بعدها ارسم الصورة الكبيرة: الـ API والـ push والـ CDN، وفي التطبيق API client ثم repository ثم database محلية هي مصدر الحقيقة ثم state management ثم UI، وعرّف الـ endpoints والـ pagination. بعد كده اسأل الإنترفيور يحب تتعمق في ايه، أو اختار حاجة انت شاطر فيها. وفي الآخر اتكلم عن الـ trade-offs والمخاطر واللي ممكن تضيفه. اللي بيكسبك نقط: تقول افتراضاتك بصوت عالي، وتقارن بين حلين قبل ما تختار، وتفكر في حالات الفشل.
@@FOLLOW
- The interviewer says "you have 10 minutes left". What do you cut?
- How do you draw the client architecture without naming specific packages?
@@SOURCE
- A Simple Framework For Mobile System Design Interviews (weeeBox) | https://github.com/weeeBox/mobile-system-design
- freeCodeCamp — Flutter Frontend Systems Design | https://www.freecodecamp.org/news/flutter-frontend-systems-design-how-to-think-like-a-senior-engineer-in-the-ai-age/

@@@ sd-02 | senior | feed, pagination, caching
@@Q
Design a social media feed (like Instagram or X) for a Flutter app.
@@QAR
صمّم feed لتطبيق سوشيال ميديا (زي Instagram أو X) في Flutter.
@@A
**Requirements to agree on:** scroll a feed of posts (text + images/video), like a post, open details, see new posts. Out of scope: posting, login, comments. Non-functional: fast first paint, smooth scrolling, works offline with cached posts, limited data usage.

**API**
- `GET /v1/feed?cursor=<token>&limit=20` → `{ items: [...], next_cursor }`. **Cursor pagination**, not offset: new posts arriving at the top would make offset pages duplicate or skip items.
- `POST /v1/posts/{id}/like` with an **idempotency key**, so a retried request doesn't like twice.
- Real-time: a lightweight "new posts available" signal (SSE / WebSocket while the app is open, push when it isn't). Don't insert posts above the user while they're reading; show a "New posts" pill.

**Client architecture**
- `FeedApi` → `FeedRepository` → local DB (Drift/Isar/sqflite) as the **single source of truth**. The UI watches the DB; network results are written into the DB.
- Cache: keep the latest N posts (e.g. 200–500) and evict older ones; show cached posts instantly on launch, then refresh (**stale-while-revalidate**).
- Pagination state: cursor, `isLoadingMore`, `hasMore`, error. Load the next page when the user is a few items from the end. Pull-to-refresh resets the cursor and ignores late responses from the old request.
- **Likes**: optimistic update in the DB, roll back on failure; queue the action if offline.

**Media and performance**
- Server sends several image sizes (or a resizing CDN); request the size that matches the widget, decode with `cacheWidth`, show a blur/thumbnail placeholder.
- `ListView.builder` with stable keys, fixed or estimated item heights, prefetch images of the next few items, pause videos that scroll off screen, autoplay only on Wi-Fi if needed.

**Wrap-up trade-offs**: cache size vs storage, real-time freshness vs battery, and what you'd measure (time to first post, scroll jank, failed requests).
@@AR
الأول اتفق على المتطلبات: تتصفح بوستات فيها صور وفيديو، تعمل like، تفتح التفاصيل، وتعرف إن فيه بوستات جديدة. الـ API بيرجع البوستات بـ cursor مش offset، لأن البوستات الجديدة اللي بتيجي فوق بتخلي الـ offset يكرر أو ينط عناصر. والـ like ليه idempotency key عشان لو الريكوست اتعاد ميتحسبش مرتين. في التطبيق: API ثم repository ثم database محلية هي مصدر الحقيقة، والـ UI بيسمع من الـ database. تعرض اللي متخزن فوراً وبعدين تعمل refresh، وتحتفظ بآخر كام مية بوست بس. الـ like يبان على طول (optimistic) ويرجع لو فشل، ولو مفيش نت يتحط في طابور. البوستات الجديدة متتحطش فوق المستخدم وهو بيقرا، تظهر زرار "New posts". وللأداء: صور بمقاس الويدجت، و placeholder، و prefetch للصور الجاية، والفيديو يقف لما يخرج من الشاشة.
@@CODE
```dart
class FeedRepository {
  FeedRepository(this._api, this._db);
  final FeedApi _api;
  final FeedDao _db;
  String? _cursor;
  bool _hasMore = true;

  /// The UI only ever reads from the local database.
  Stream<List<Post>> watchFeed() => _db.watchPosts(limit: 500);

  Future<void> refresh() async {
    final page = await _api.feed(cursor: null);
    await _db.replaceAll(page.items); // newest first, old cache dropped
    _cursor = page.nextCursor;
    _hasMore = page.nextCursor != null;
  }

  Future<void> loadMore() async {
    if (!_hasMore) return;
    final page = await _api.feed(cursor: _cursor);
    await _db.insertAll(page.items);
    _cursor = page.nextCursor;
    _hasMore = page.nextCursor != null;
  }

  Future<void> like(String postId) async {
    await _db.setLiked(postId, true); // optimistic
    try {
      await _api.like(postId, idempotencyKey: const Uuid().v4());
    } catch (_) {
      await _db.setLiked(postId, false); // roll back
      rethrow;
    }
  }
}
```
@@FOLLOW
- Two requests for page 2 fire at the same time. How do you prevent duplicates?
- How would you add "seen" tracking for analytics without slowing scrolling?
@@SOURCE
- A Simple Framework For Mobile System Design Interviews (weeeBox) | https://github.com/weeeBox/mobile-system-design
- dev.to — Flutter Interview Questions Part 13: Scenarios & System Design | https://dev.to/anurag_dev/flutter-interview-questions-part-13-real-world-scenarios-system-design-4ofn

@@@ sd-03 | mid | pagination, api-design
@@Q
Offset, keyset or cursor pagination: what's the difference, and which would you ask the backend for?
@@QAR
الـ pagination بالـ offset ولا الـ keyset ولا الـ cursor: ايه الفرق، وتطلب أنهي واحد من الباك إند؟
@@A
- **Offset / page number** — `?offset=40&limit=20` or `?page=3`. Simple and lets you jump to any page. But on a list that changes, it **drifts**: if 3 new items are added at the top while you scroll, page 3 starts 3 items earlier and you see duplicates (or deletes make you skip items). Large offsets are also slow on the database.
- **Keyset** — `?after_created_at=…&after_id=…`. The server continues after the last item you have, using an ordered column. Stable under inserts, fast with an index. Needs a unique sort order (add the id to break ties) and can't jump to page 10.
- **Cursor (opaque token)** — `?cursor=eyJ0…` and the response includes `next_cursor`. Usually keyset under the hood, but the client treats it as a black box, so the backend can change the sort or storage without breaking apps. Cursors may expire, so handle "invalid cursor" by refreshing.

**What to ask for:**
- A feed, chat history, notifications, anything live or long → **cursor**.
- A small, mostly static list (countries, a settings catalogue) or a UI with numbered pages (admin tables) → offset is fine.

On the client, keep the same state either way: next cursor/offset, `hasMore`, `isLoading` (to avoid firing the same page twice), and an error state with retry. De-duplicate by id when merging pages.
@@AR
الـ offset سهل وتقدر تنط لأي صفحة، بس لو الليستة بتتغير بيحصل drift: لو اتضاف 3 عناصر فوق وانت بتسكرول، الصفحة الجاية هتكرر عناصر، ولو حاجة اتمسحت هتنط عناصر، وكمان بيبقى بطيء مع الأرقام الكبيرة. الـ keyset بيكمل بعد آخر عنصر معاك باستخدام عمود مرتب زي التاريخ والـ id، فبيفضل ثابت وسريع، بس مش هتقدر تنط لصفحة معينة. الـ cursor هو token مقفول غالباً keyset من جوه، والتطبيق مبيفهموش، فالباك إند يقدر يغير طريقة الترتيب من غير ما التطبيقات تبوظ، وممكن يبقى ليه expiry. للـ feed والشات والإشعارات اطلب cursor، ولليستات الصغيرة الثابتة الـ offset تمام. وفي التطبيق احتفظ بالـ cursor و hasMore و isLoading عشان متطلبش نفس الصفحة مرتين، وشيل المكرر بالـ id.
@@FOLLOW
- How do you implement "jump to message" in a chat that uses cursor pagination?
- The cursor expired while the app was in the background. What should the app do?
@@SOURCE
- A Simple Framework For Mobile System Design Interviews (weeeBox) | https://github.com/weeeBox/mobile-system-design

@@@ sd-04 | senior | real-time, websockets, sse, push
@@Q
Your app needs live updates. How do you choose between push notifications, polling, long polling, SSE and WebSockets?
@@QAR
التطبيق محتاج تحديثات لايف. بتختار إزاي بين الـ push notifications والـ polling والـ long polling والـ SSE والـ WebSockets؟
@@A
Start from two questions: **does it need to work while the app is closed?** and **is the data one-way (server → app) or two-way?**

| Option | Good for | Costs |
|---|---|---|
| **Push (FCM/APNs)** | Reaching the user when the app is closed: mentions, order status, offers | Not guaranteed, can be delayed or dropped, limited payload. Use as a signal, then fetch. |
| **Short polling** | Rare, non-urgent updates (a dashboard every minute) | Wasted requests, battery and data, always a bit late |
| **Long polling** | Fallback when sockets are blocked | Server holds connections open, timeouts to handle |
| **SSE** | One-way streams over plain HTTP: live scores, prices, "new posts" | Server → client only |
| **WebSocket** | Two-way, low latency: chat, typing indicators, live location, games | Harder to scale, needs reconnect and heartbeat logic, battery while open |

Typical combination: **WebSocket or SSE while the app is in the foreground, push while it's in the background**, and a normal API call to fetch the real data after any signal (the stream or push may have missed events).

Things to mention for any open connection:
- Reconnect with **exponential backoff + jitter**, and react to connectivity changes.
- **Heartbeat/ping** to detect dead connections; mobile networks drop silently.
- Close or pause it when the app goes to the background (`AppLifecycleState.paused`) to save battery; the OS will kill it anyway.
- After reconnecting, **sync what you missed** (ask for events since the last id/timestamp), because messages sent while disconnected are lost.
- Order and de-duplicate events by id.
@@AR
اسأل نفسك سؤالين: محتاج يوصل والتطبيق مقفول؟ والبيانات رايحة اتجاه واحد ولا اتجاهين؟ الـ push للمستخدم والتطبيق مقفول، بس مش مضمون وممكن يتأخر، فاستخدمه كإشارة وبعدين هات البيانات. الـ polling للحاجات القليلة المش مستعجلة وبيضيع بطارية ونت. الـ long polling حل احتياطي. الـ SSE لـ stream من السيرفر للتطبيق بس، زي نتايج الماتشات والأسعار. والـ WebSocket للاتجاهين وبسرعة، زي الشات والـ typing واللوكيشن اللايف، بس أصعب. المعتاد: socket أو SSE والتطبيق مفتوح، و push وهو في الخلفية. ولأي connection مفتوح: reconnect بـ backoff، و ping عشان تعرف إن الاتصال مات، واقفله لما التطبيق يروح الخلفية، وبعد ما ترجع اسحب اللي فاتك من آخر id، وشيل المكرر.
@@CODE
```dart
class LiveConnection {
  LiveConnection(this._url);
  final Uri _url;
  WebSocketChannel? _ch;
  int _attempt = 0;
  String? _lastEventId;

  Future<void> connect() async {
    try {
      _ch = WebSocketChannel.connect(_url.replace(
        queryParameters: {if (_lastEventId != null) 'since': _lastEventId},
      ));
      await _ch!.ready;
      _attempt = 0;
      _ch!.stream.listen(_onEvent, onDone: _scheduleReconnect, onError: (_) => _scheduleReconnect());
    } catch (_) {
      _scheduleReconnect();
    }
  }

  void _onEvent(dynamic raw) {
    final e = Event.fromJson(jsonDecode(raw as String));
    _lastEventId = e.id; // so we can ask for missed events after reconnecting
    // ...write to the local DB; the UI listens to the DB
  }

  void _scheduleReconnect() {
    final seconds = min(30, pow(2, _attempt++).toInt());
    final jitter = Random().nextInt(1000);
    Future.delayed(Duration(seconds: seconds, milliseconds: jitter), connect);
  }

  void close() => _ch?.sink.close(); // call when the app goes to the background
}
```
@@FOLLOW
- How do you show "online / last seen" without keeping a socket open all the time?
- Push arrives but the data on the server isn't ready yet. How do you avoid showing stale content?
@@SOURCE
- A Simple Framework For Mobile System Design Interviews (weeeBox) | https://github.com/weeeBox/mobile-system-design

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

@@@ sd-05 | senior | images, caching, library-design
@@Q
Design an image loading and caching library for a Flutter app (like `cached_network_image`, but yours).
@@QAR
صمّم library لتحميل الصور وعمل cache ليها في Flutter (زي `cached_network_image` بس بتاعتك).
@@A
**Public API first** — small and hard to misuse: `AppImage(url, width, height, placeholder, errorWidget)`, plus `prefetch(urls)` and `evict(url)`. Return results as states, never throw into the UI.

**Pipeline for one request**
1. **Memory cache** (LRU of decoded images, keyed by url + target size). Flutter already has `ImageCache`; size it by bytes, not count.
2. **Disk cache** (files keyed by a hash of the url): LRU eviction with a total size cap (e.g. 200 MB), respect `Cache-Control`/ETag, delete orphaned files in the background.
3. **Network**: download with timeouts and retry with backoff; **de-duplicate in-flight requests** (10 widgets asking for the same avatar → one download).
4. **Decode at display size** (`cacheWidth`/`ResizeImage`) on a background isolate: a 4000×3000 photo decoded at full size costs ~48 MB of memory.

**Behaviour in lists**
- **Cancel** downloads for widgets that scrolled away (or lower their priority), limit parallel downloads (4–6).
- Prefetch the next few items, show a placeholder or blur hash, fade in.
- Ask the server/CDN for the right size (`?w=400`) and modern formats (WebP/AVIF).

**Robustness**: thread safety around the caches, corrupted file → delete and refetch, clear the memory cache on memory pressure (`didHaveMemoryPressure`), and make all limits configurable. Measure: cache hit rate, average load time, memory.
@@AR
ابدأ بالـ API اللي المطورين هيستخدموه: ويدجت بسيطة فيها الـ url والمقاس والـ placeholder، و prefetch و evict، ومترميش exceptions في الـ UI. طريق الصورة: الأول cache في الميموري (LRU بالحجم مش بالعدد)، وبعدين cache على الديسك بحد أقصى للحجم ويحترم الـ ETag، وبعدين النت مع timeout و retry، ولو 10 ويدجتس طالبين نفس الصورة تتحمل مرة واحدة بس. وفك الصورة بمقاس العرض مش مقاسها الأصلي، لأن صورة 4000×3000 بتاكل حوالي 48 ميجا ميموري. في الليستات: الغي تحميل الصور اللي خرجت من الشاشة، وحدد عدد التحميلات اللي شغالة مع بعض، واعمل prefetch للجاي، واطلب من الـ CDN المقاس والصيغة المناسبة. ولو ملف بايظ امسحه وحمّله تاني، وفضّي الميموري لما السيستم يقول إن الميموري قليلة.
@@FOLLOW
- How would you test the eviction logic?
- Where would you put the decode step so it doesn't cause jank?
@@SOURCE
- A Simple Framework For Mobile System Design Interviews (weeeBox) | https://github.com/weeeBox/mobile-system-design

@@@ sd-06 | senior | caching, offline
@@Q
Design a caching layer for a news app: articles should open instantly, work offline, and stay fresh.
@@QAR
صمّم caching layer لتطبيق أخبار: المقالات لازم تفتح فوراً، وتشتغل من غير نت، وتفضل محدّثة.
@@A
**Layers**
1. **Memory** — the current screens' data (inside the state holders / an LRU map). Gone when the app dies.
2. **Database** (Drift/Isar/sqflite) — article lists and article bodies, the **source of truth** for the UI.
3. **HTTP cache** — ETag / `If-None-Match`, so unchanged content returns `304` with no body.
4. **Image/file cache** — separate, size-capped, LRU.

**Read strategy: stale-while-revalidate**
- Show what's in the DB immediately, then fetch in the background and update the DB; the UI refreshes because it watches the DB.
- A **TTL per content type**: breaking news list 1–2 min, article body hours or days, categories a day. Store `fetchedAt` with each row.
- If the network fails, keep showing cached data with an "offline / updated 2h ago" banner instead of an error screen.

**Write and invalidation**
- Pull-to-refresh forces a fetch, ignoring the TTL.
- A push or socket event "article X updated" invalidates just that row.
- On a breaking schema change, bump a cache version and clear.

**Limits and housekeeping**: keep the last N articles (or last 7 days) plus anything the user saved; evict the rest on startup or in a background task; encrypt if content is private; clear everything on logout.

Say the trade-off out loud: more caching = faster and offline-friendly but more storage, more stale data, and harder invalidation.
@@AR
عندك 4 طبقات: الميموري للشاشات الحالية، و database هي مصدر الحقيقة اللي الـ UI بيقرا منه، و HTTP cache بالـ ETag عشان لو مفيش تغيير السيرفر يرد 304 من غير body، و cache منفصل للصور بحد أقصى. طريقة القراية stale-while-revalidate: اعرض اللي في الـ database فوراً، وهات الجديد في الخلفية وحدّث الـ database والـ UI يتحدث لوحده. وحط TTL لكل نوع: الأخبار العاجلة دقيقة أو اتنين، ونص المقال ساعات. ولو النت فاصل اعرض المتخزن مع رسالة "آخر تحديث من ساعتين" بدل شاشة error. الـ pull-to-refresh يتجاهل الـ TTL، والـ push يقدر يلغي مقال واحد بس. واحتفظ بآخر عدد معين من المقالات أو آخر أسبوع والمحفوظات، وامسح الباقي، وامسح كله عند الـ logout. وقول الـ trade-off: cache أكتر يعني أسرع و offline أحسن، بس مساحة أكتر وبيانات قديمة أكتر.
@@FOLLOW
- Two screens show the same article. How do they stay in sync?
- How would you decide the TTL values?
@@SOURCE
- dev.to — Flutter Interview Questions Part 13: Scenarios & System Design | https://dev.to/anurag_dev/flutter-interview-questions-part-13-real-world-scenarios-system-design-4ofn

@@@ sd-07 | senior | upload, background, reliability
@@Q
Design uploading large files (videos up to 1 GB) from the app, so uploads survive bad networks and the app being closed.
@@QAR
صمّم رفع ملفات كبيرة (فيديوهات لحد 1 جيجا) من التطبيق، بحيث الرفع يكمل مع النت الضعيف ولو التطبيق اتقفل.
@@A
**Don't send one 1 GB request.** Use **chunked, resumable uploads**:
1. App asks the backend to create an upload session → gets an `uploadId` (or a pre-signed multipart URL set, e.g. S3 multipart / GCS resumable / the tus protocol).
2. Split the file into chunks (5–10 MB), upload each with its index; the server acknowledges each one.
3. On failure, ask the server which chunks it has and continue from there. Retry each chunk with backoff.
4. Finally call `complete`; the server assembles the file and returns the media id.

**Surviving app close**
- Persist the job (file path, uploadId, uploaded chunks) in the local DB, so a restart resumes it.
- Hand the transfer to the OS: on iOS a **background `URLSession`** upload task keeps running after the app is suspended; on Android a **foreground service / WorkManager** job with a progress notification. Packages like `background_downloader` wrap both.
- Upload directly to storage with pre-signed URLs, so your API servers don't carry the bytes.

**Before uploading**: compress / transcode the video on device if the product allows, strip location metadata if needed, check free space and file type.

**UX and limits**: overall progress (bytes acknowledged / total), pause / cancel, upload only on Wi-Fi option, a queue for several files, clear errors ("file too large", "storage full"). Use an **idempotency key** for `complete` so a retry doesn't create two posts.
@@AR
متبعتش ريكوست واحد بجيجا. اعمل رفع على أجزاء ويقدر يكمل: التطبيق يطلب من الباك إند session ياخد منها uploadId أو روابط موقعة، ويقسم الملف أجزاء 5–10 ميجا، ويرفع كل جزء والسيرفر يأكد عليه، ولو حصل فشل يسأل السيرفر وصلك لحد فين ويكمل، وفي الآخر complete. عشان يكمل لو التطبيق اتقفل: احفظ بيانات الرفع في الـ database عشان يكمل بعد ما يفتح، وسيب الرفع للسيستم: في iOS الـ background URLSession، وفي أندرويد foreground service أو WorkManager مع notification فيها التقدم، وفيه باكدجات زي background_downloader بتعمل ده. وارفع مباشرة على الـ storage بروابط موقعة بدل ما الملف يعدي على سيرفراتك. وقبل الرفع اضغط الفيديو لو ينفع، وبعد كده اعرض التقدم و pause و cancel، وحط idempotency key للـ complete.
@@FOLLOW
- The user deletes the video from the gallery while it's uploading. What happens?
- How do you show upload progress for a job that the OS is running in the background?
@@SOURCE
- A Simple Framework For Mobile System Design Interviews (weeeBox) | https://github.com/weeeBox/mobile-system-design

@@@ sd-08 | senior | analytics, sdk, batching
@@Q
Design an analytics (event tracking) SDK for your apps.
@@QAR
صمّم SDK للـ analytics (تتبّع الأحداث) لتطبيقاتكم.
@@A
**API**: `analytics.track('checkout_started', {'cart_value': 120})`, `identify(userId)`, `screen(name)`, `reset()` on logout. It must **never crash or block the app**: `track` only enqueues and returns.

**Pipeline**
1. Validate and enrich the event: timestamp, session id, app version, platform, an event id (UUID) for de-duplication.
2. **Persist** it in a small local store (SQLite/file) immediately, so events survive crashes and offline time.
3. **Batch**: send every N events or every T seconds, and when the app goes to the background. One request with 50 events instead of 50 requests saves battery and data.
4. On success delete the batch; on failure retry with backoff. Cap the queue (e.g. 10,000 events) and drop the oldest low-priority events when full.
5. The server de-duplicates by event id, so retries are safe.

**Design points interviewers look for**
- **Privacy**: consent before tracking (GDPR), no PII in event names or properties, a way to opt out and delete data, respect the iOS App Tracking Transparency rules if you track across apps.
- **Schema / typing**: a typed event catalogue (`AnalyticsEvent.checkoutStarted(cartValue: 120)`) prevents typos that split your data.
- **Abstraction**: one interface, many destinations (Firebase, Mixpanel, your backend), and a debug destination that just logs.
- **Sampling and kill switch** controlled by remote config for very high-volume events.
- **Testing**: a fake implementation in tests to assert that a screen sends the right events.
@@AR
الـ API بسيط: track و identify و screen و reset عند الـ logout، ولازم ميوقعش التطبيق ولا يعطّله، track بتحط الحدث في طابور وترجع على طول. الطريق: تضيف للحدث الوقت والـ session والإصدار و id فريد، وتحفظه على الجهاز فوراً عشان ميضيعش لو التطبيق وقع أو مفيش نت، وتبعت الأحداث مجموعات كل عدد معين أو كل كام ثانية أو لما التطبيق يروح الخلفية، ولو نجح تمسحها، ولو فشل تعيد بـ backoff، ولو الطابور اتملى تشيل الأقدم. والسيرفر يشيل المكرر بالـ id. ونقط مهمة: موافقة المستخدم والخصوصية ومفيش بيانات شخصية، وأحداث typed عشان الأخطاء الإملائية، و interface واحدة لأكتر من مزود، و kill switch من الـ remote config، و fake للاختبارات.
@@CODE
```dart
abstract interface class Analytics {
  void track(AnalyticsEvent event);
}

sealed class AnalyticsEvent {
  const AnalyticsEvent(this.name);
  final String name;
  Map<String, Object> get props;
}

final class CheckoutStarted extends AnalyticsEvent {
  const CheckoutStarted(this.cartValue) : super('checkout_started');
  final double cartValue;
  @override
  Map<String, Object> get props => {'cart_value': cartValue};
}

class BatchingAnalytics implements Analytics {
  BatchingAnalytics(this._store, this._api);
  final EventStore _store;
  final AnalyticsApi _api;

  @override
  void track(AnalyticsEvent e) {
    // never await, never throw into the caller
    unawaited(_store.add(StoredEvent(id: const Uuid().v4(), name: e.name, props: e.props, at: DateTime.now().toUtc()))
        .then((count) => count >= 50 ? flush() : null)
        .catchError((_) {}));
  }

  Future<void> flush() async {
    final batch = await _store.take(50);
    if (batch.isEmpty) return;
    try {
      await _api.send(batch);
      await _store.remove(batch.map((e) => e.id));
    } catch (_) {/* keep them; retry on the next flush */}
  }
}
```
@@FOLLOW
- How do you guarantee events from the last seconds before a crash aren't lost?
- Product wants a new event added. How do you stop the event catalogue from becoming a mess?
@@SOURCE
- dev.to — Flutter Interview Questions Part 13: Scenarios & System Design | https://dev.to/anurag_dev/flutter-interview-questions-part-13-real-world-scenarios-system-design-4ofn

@@@ sd-09 | senior | feature-flags, remote-config, ab-testing
@@Q
Design feature flags and A/B experiments on the client side.
@@QAR
صمّم الـ feature flags والـ A/B experiments من ناحية التطبيق.
@@A
**Why**: ship code turned off, release gradually, test variants, and have a **kill switch** without waiting for a store review.

**Client design**
- A `FeatureFlags` interface with typed getters (`bool get newCheckout`, `int get maxUploadMb`). Behind it: Firebase Remote Config, LaunchDarkly, Statsig or your own endpoint.
- **Defaults compiled into the app** for every flag, so the app works on first launch and offline.
- **Fetch and activate rules**: fetch in the background, cache the values, and apply them at a safe moment (next launch or next time the screen opens) so the UI doesn't change under the user mid-flow.
- Values must be **stable per user**: the server assigns variants by hashing the user id, so the user doesn't flip between variants.
- Target by app version, platform, country, % rollout.

**Experiments**
- Log an **exposure event** when the user actually sees the variant (not when the flag is fetched), otherwise the results are diluted.
- Define the success metric before starting, and don't run conflicting experiments on the same screen.

**Hygiene**
- Flags have an owner and an expiry; delete the flag and the old code path once rolled out, or the code fills with dead branches.
- Never use a flag for security: the client can change it. The server must enforce permissions.
- In tests, inject a fake `FeatureFlags` to test both paths.
@@AR
الفكرة إنك تنزل الكود مقفول، وتفتحه بالتدريج، وتجرب أكتر من شكل، ويبقى عندك kill switch من غير ما تستنى مراجعة الستور. في التطبيق: interface فيها getters typed، ووراها Firebase Remote Config أو LaunchDarkly أو endpoint بتاعك، ولكل flag قيمة default جوه التطبيق عشان يشتغل أول مرة ومن غير نت. هات القيم في الخلفية وطبقها في وقت آمن، زي الفتحة الجاية، عشان الشاشة متتغيرش والمستخدم شغال. والمستخدم لازم يفضل في نفس الـ variant، والسيرفر بيحدده بالـ hash بتاع الـ user id. سجل الـ exposure لما المستخدم يشوف الـ variant فعلاً، مش لما تجيب القيمة. ولكل flag صاحب وتاريخ انتهاء وامسحه بعد ما يخلص. ومتستخدمش flag للأمان لأن التطبيق ممكن يتلعب فيه.
@@FOLLOW
- A flag turns off a feature while the user is in the middle of it. What should happen?
- How would you test the app with every combination of flags?
@@SOURCE
- A Simple Framework For Mobile System Design Interviews (weeeBox) | https://github.com/weeeBox/mobile-system-design

@@@ sd-10 | senior | stories, video, prefetch
@@Q
Design a "Stories" feature (like Instagram or WhatsApp stories).
@@QAR
صمّم feature الـ "Stories" (زي ستوريز Instagram أو WhatsApp).
@@A
**Requirements**: a row of users with unseen stories, tap to open full screen, auto-advance (images ~5 s, videos their length), tap left/right, hold to pause, swipe to the next user, mark as seen. Stories expire after 24 h.

**API**: `GET /stories/tray` returns users ordered by priority, each with story ids, media URLs (several qualities), duration, `expiresAt` and a `seen` flag. `POST /stories/seen` takes a **batch** of ids.

**Client**
- Tray cached in the DB; show it instantly, refresh in the background; drop expired items locally using `expiresAt`.
- Viewer state: `(userIndex, storyIndex, progress, paused)`. One `AnimationController` drives the progress bar; it pauses on hold, on app background, and while media is buffering.
- **Prefetch is the key**: when a story opens, download the next 1–2 stories (and the first story of the next user). Videos: preload the first seconds, adaptive streaming (HLS) for long ones, pick quality by network.
- Dispose video controllers that are not adjacent, or memory grows fast.
- **Seen state**: update locally at once (optimistic), queue the ids, send them in batches; works offline.

**Edge cases**: a story deleted while viewing (skip it), slow network (spinner, timer paused), accessibility (screen readers can't follow auto-advance: offer manual control), low-end devices (lower quality, less prefetch).
@@AR
المتطلبات: صف فيه الناس اللي عندهم ستوريز، تدوس تفتح full screen، تتقلب لوحدها (الصورة 5 ثواني والفيديو بطوله)، تدوس يمين وشمال، تضغط مطوّل توقف، تسحب للشخص اللي بعده، وتتعلّم إنها اتشافت، وتختفي بعد 24 ساعة. الـ API يرجع الـ tray مرتب مع روابط بأكتر من جودة و expiresAt، و seen تتبعت مجموعات. في التطبيق: الـ tray متخزن ويتعرض فوراً، وفيه AnimationController واحد للـ progress بيقف لما تضغط أو التطبيق يروح الخلفية أو الفيديو بيحمّل. أهم حاجة الـ prefetch: لما ستوري تفتح، حمّل الجاي والستوري الأولى للشخص اللي بعده. وتخلص من الـ video controllers البعيدة عشان الميموري. والـ seen يتعلّم فوراً ويتبعت في الخلفية. وفكر في ستوري اتمسحت، والنت البطيء، والـ accessibility، والأجهزة الضعيفة.
@@FOLLOW
- How many video controllers would you keep alive at once, and why?
- How do you order the tray?
@@SOURCE
- A Simple Framework For Mobile System Design Interviews (weeeBox) | https://github.com/weeeBox/mobile-system-design

@@@ sd-11 | senior | booking, transactions, idempotency
@@Q
Design a booking flow (flights, cinema seats or doctor appointments) where two users might pick the same seat.
@@QAR
صمّم flow للحجز (طيران أو كراسي سينما أو مواعيد دكتور) ممكن فيه اتنين يختاروا نفس الكرسي.
@@A
**The server owns availability.** The client can only show a snapshot, so design for "someone else got it first".

**Flow**
1. **Search / select** — load availability (short cache, it changes quickly). Show it as "available at the time of loading".
2. **Hold** — when the user picks a seat, call `POST /holds` → the server locks the seat for a limited time (e.g. 10 min) and returns `holdId` + `expiresAt`. If the seat is taken, the server answers `409 Conflict`; refresh the map and ask the user to choose again.
3. **Checkout** — show a countdown from `expiresAt` (server time, not device time). Collect details.
4. **Pay and confirm** — create the payment on the server with the `holdId`, use an **idempotency key**, and confirm the booking only after the server verifies the payment (webhook), not because the client SDK said "success".
5. **Result** — booking confirmed, or hold expired → release and restart, or payment pending → show "processing" and poll / wait for push.

**Client concerns**
- Keep the flow state (selected seats, holdId, form data) so a process death or a back navigation doesn't lose it (restoration / persisted state).
- Disable the pay button while a request is in flight; on timeout, **check the status** instead of retrying blindly.
- Never show "failed" if you don't know: "We're confirming your booking" is safer when the money may have been taken.
- Release the hold when the user leaves (best effort); the server expiry is the real guarantee.
@@AR
السيرفر هو اللي بيحدد المتاح، والتطبيق بيعرض صورة لحظية بس، فصمم على إن حد تاني ممكن يسبقك. الخطوات: تجيب الأماكن المتاحة (cache قصير)، ولما المستخدم يختار كرسي تعمل hold، والسيرفر يقفله فترة محددة ويرجع holdId ووقت الانتهاء، ولو حد سبقك يرد 409 فتحدث الخريطة وتخلي المستخدم يختار تاني. في الـ checkout اعرض عداد من وقت السيرفر مش وقت الموبايل. والدفع يتعمل على السيرفر بالـ holdId و idempotency key، والحجز يتأكد بعد ما السيرفر يتأكد من الدفع (webhook) مش لأن الـ SDK قال success. في التطبيق: احفظ حالة الـ flow عشان لو التطبيق اتقفل، واقفل زرار الدفع وهو بيحمّل، ولو حصل timeout اسأل على الحالة بدل ما تعيد. ومتقولش "فشل" وانت مش متأكد، الأفضل "بنأكد الحجز".
@@FOLLOW
- The payment succeeded but the hold expired one second earlier. Who handles it, and how?
- How do you show seats being taken by others in real time?
@@SOURCE
- A Simple Framework For Mobile System Design Interviews (weeeBox) | https://github.com/weeeBox/mobile-system-design

@@@ sd-12 | mid | rest, graphql, grpc, bff
@@Q
REST, GraphQL or gRPC for a mobile app? And what is a BFF (Backend for Frontend)?
@@QAR
REST ولا GraphQL ولا gRPC لتطبيق موبايل؟ ويعني ايه BFF (Backend for Frontend)؟
@@A
- **REST + JSON** — simple, every tool supports it, HTTP caching (ETag, CDN) works out of the box. Downsides: **over-fetching** (you get fields you don't need) and **under-fetching** (a screen needs 4 requests). Good default.
- **GraphQL** — the client asks for exactly the fields a screen needs in one request, with a typed schema and code generation (`ferry`, `graphql_flutter`). Downsides: harder HTTP caching (usually one POST endpoint), more complex backend, expensive queries need limits, N+1 problems on the server.
- **gRPC** — Protobuf over HTTP/2: small binary messages, typed generated clients, streaming. Great between services and for high-volume or streaming apps. Downsides: harder to debug (not readable JSON), no browser support without gRPC-Web, less common in mobile teams.

**BFF**: a thin backend made **for one client** (the mobile app). It calls the internal services and returns exactly what each screen needs, in the shape it needs, so the app makes one request per screen instead of several. It also lets you change backend services without releasing a new app, and adapt responses per app version. The cost: one more service to own and keep fast.

A solid interview answer: "REST by default; GraphQL or a BFF when screens aggregate many resources or several clients need different shapes; gRPC for streaming or service-to-service. Whatever we pick, version the API and keep old app versions working."
@@AR
الـ REST بسيط وكل الأدوات بتدعمه والـ caching بالـ ETag والـ CDN شغال، بس ساعات بيجيلك حقول مش محتاجها، وساعات الشاشة محتاجة 4 ريكوستات، وده الاختيار الافتراضي. الـ GraphQL بيخليك تطلب الحقول اللي الشاشة محتاجاها بالظبط في ريكوست واحد، ومعاه schema و code generation، بس الـ caching أصعب والباك إند أعقد. الـ gRPC رسايل binary صغيرة بـ Protobuf وفيه streaming، ممتاز بين السيرفرات وللحاجات الكتير، بس أصعب في الـ debugging. والـ BFF باك إند صغير معمول مخصوص للموبايل، بيكلم الخدمات الداخلية ويرجع اللي كل شاشة محتاجاه في ريكوست واحد، ويخليك تغير الخدمات من غير إصدار جديد للتطبيق، بس هو خدمة زيادة لازم حد يمسكها.
@@FOLLOW
- How do you keep old app versions working when the API changes?
- How would you cache GraphQL responses on the device?
@@SOURCE
- A Simple Framework For Mobile System Design Interviews (weeeBox) | https://github.com/weeeBox/mobile-system-design

@@@ sd-13 | senior | sync, conflicts, offline
@@Q
Two devices edit the same note while offline, then both come online. How do you design sync and conflict resolution?
@@QAR
جهازين عدّلوا نفس النوت وهما offline، وبعدين الاتنين رجعلهم النت. بتصمم الـ sync وحل التعارض إزاي؟
@@A
**Detect the conflict first.** Every record carries a server **version** (an incrementing number or an ETag). The client sends `PATCH /notes/42` with `If-Match: version 7`. If the server is already at version 8, it answers `409 Conflict` with the current data. Without versions you can't even know there was a conflict.

**Then pick a resolution strategy per data type:**
- **Last write wins** (by server time) — simplest, but silently loses one user's edit. OK for settings or a "last opened" field, bad for content.
- **Field-level merge** — if one device changed the title and the other the body, keep both. Conflict only when the same field changed.
- **Ask the user** — show both versions ("Keep mine / Keep theirs / Keep both as copies"). Common for documents.
- **Append-only / operations** — store actions ("added item X", "checked item Y") instead of full states; most operations merge naturally (shopping lists, counters).
- **CRDTs** (e.g. Yjs/Automerge-style) — data types that always merge automatically; used for real-time collaborative editing. Powerful but complex.

**Client mechanics**
- A local **outbox** of pending changes (with ids and base versions), sent in order when online; each has an **idempotency key** so retries don't apply twice.
- After pushing, **pull** changes since the last sync token and apply them to the DB.
- Deletes are **tombstones** (`deleted: true`), not hard deletes, or another device will "resurrect" the item.
- Show sync state per item (pending / synced / conflict).
@@AR
الأول لازم تكتشف التعارض: كل record معاه version من السيرفر، والتطبيق يبعت التعديل ومعاه الـ version اللي بدأ منها، ولو السيرفر عنده version أحدث يرد 409 بالبيانات الحالية. بعد كده اختار طريقة حل حسب نوع البيانات: آخر واحد يكسب، وده سهل بس بيضيع تعديل حد من غير ما حد يعرف، ينفع للإعدادات بس. أو دمج على مستوى الحقل: لو واحد عدّل العنوان والتاني المحتوى خد الاتنين. أو تسأل المستخدم يختار أنهي نسخة. أو تخزن العمليات نفسها مش الحالة، زي "أضاف عنصر"، ودي بتندمج لوحدها. أو CRDTs اللي بتندمج أوتوماتيك وبتستخدم في التحرير الجماعي بس معقدة. وفي التطبيق: outbox فيه التعديلات المستنية بالترتيب ومع idempotency key، وبعد ما تبعت تسحب التغييرات من آخر sync، والمسح يبقى tombstone مش مسح حقيقي عشان الجهاز التاني ميرجعهوش، واعرض حالة الـ sync لكل عنصر.
@@FOLLOW
- Why are tombstones needed, and when can you finally delete them?
- How do you handle a device whose clock is wrong?
@@SOURCE
- A Simple Framework For Mobile System Design Interviews (weeeBox) | https://github.com/weeeBox/mobile-system-design

@@@ sd-14 | senior | emerging-markets, low-end, performance
@@Q
Your app is launching in markets with cheap Android phones, expensive mobile data and slow networks. What changes in your design?
@@QAR
التطبيق هينزل في أسواق فيها موبايلات أندرويد رخيصة، والنت غالي وبطيء. ايه اللي هيتغير في التصميم بتاعك؟
@@A
**App size** (users skip big downloads and have little storage)
- Android App Bundles (Play delivers per-device APKs), `--split-debug-info`, remove unused packages and fonts, compress assets, download heavy assets on demand. Measure with `flutter build appbundle --analyze-size`.

**Network and data**
- Fewer, smaller requests: a BFF or GraphQL to avoid chatty screens, gzip/brotli, pagination with small pages.
- Images sized for the device, WebP/AVIF, low-quality first; a **data saver** setting (no autoplay, lower quality on cellular).
- Aggressive caching and offline-first: the app should open and show useful data with no network. Queue actions and sync later.
- Long timeouts and retries with backoff; resumable uploads; never block the UI on the network.

**Low-end devices (1–3 GB RAM, slow CPU)**
- Test on a real cheap device in profile mode, not only on a flagship or emulator.
- Decode images at display size, limit the image cache, avoid big lists of heavy widgets, avoid expensive effects (blur, shadows, `saveLayer`).
- Fast startup: defer initialisation of SDKs, lazy-load features, show content from cache first.
- Move heavy work (JSON parsing of big responses) to isolates.

**Product**: support older Android versions per your `minSdk` decision, lightweight onboarding (phone number + OTP rather than heavy forms), localization and RTL, and measure real-user metrics (startup time, ANR/crash rate, data used per session) per device class.
@@AR
حجم التطبيق: استخدم App Bundle وشيل الباكدجات والخطوط اللي مش محتاجها، واضغط الـ assets وحمل التقيل وقت الحاجة، وقيس الحجم بـ analyze-size. النت: ريكوستات أقل وأصغر، وصور بمقاس الجهاز وبصيغ WebP، ووضع توفير البيانات، و caching قوي و offline-first عشان التطبيق يفتح ويعرض حاجة من غير نت، و timeouts طويلة و retry، ورفع يكمل لو اتقطع. الأجهزة الضعيفة: جرب على موبايل رخيص حقيقي في profile mode، وفك الصور بمقاس العرض، وقلل الـ blur والـ shadows، وأجّل تحميل الـ SDKs عشان التطبيق يفتح بسرعة، وانقل الـ parsing التقيل لـ isolate. وعلى مستوى المنتج: دعم أندرويد قديم، و onboarding خفيف بالـ OTP، والـ RTL، وقيس أرقام المستخدمين الحقيقيين حسب نوع الجهاز.
@@FOLLOW
- How would you decide the minimum Android version to support?
- Which metric would you watch first after launch, and why?
@@SOURCE
- A Simple Framework For Mobile System Design Interviews (weeeBox) | https://github.com/weeeBox/mobile-system-design

@@@ sd-15 | mid | search, debounce, cancellation
@@Q
Design a search screen with autocomplete suggestions as the user types.
@@QAR
صمّم شاشة search فيها اقتراحات (autocomplete) وهو بيكتب.
@@A
**The problems to solve:** too many requests while typing, **out-of-order responses** (the answer for "fl" arrives after the answer for "flutter" and overwrites it), and a good empty/error/offline experience.

**Design**
- **Debounce** input (~300 ms) and ignore queries shorter than 2 characters; trim and normalise the text.
- **Cancel or ignore stale requests**: cancel the previous Dio request with a `CancelToken`, or tag each request with the query and drop results that don't match the current text. In Rx/Bloc this is `switchMap` / the `restartable()` transformer.
- **Cache** recent queries in memory (LRU) so backspacing shows results instantly; keep the user's **recent searches** locally.
- **States**: idle (recent searches), loading (keep old results visible with a small indicator instead of a blank screen), results, empty ("No results for …" + suggestions), error/offline (retry, show recent searches).
- **Server side to ask for**: a dedicated lightweight `/suggest?q=` endpoint, limited results, ranking, typo tolerance.
- **UX details**: highlight the matching part, keyboard "search" action submits the full search, analytics for queries with no results.
@@AR
المشاكل: ريكوستات كتير وهو بيكتب، وردود ممكن توصل بترتيب غلط فنتيجة "fl" تيجي بعد نتيجة "flutter" وتمسحها، وتجربة كويسة لما مفيش نتايج أو مفيش نت. الحل: debounce حوالي 300 ملي ثانية ومتبحثش بأقل من حرفين، والغي الريكوست القديم بـ CancelToken أو تجاهل أي نتيجة مش بتاعة الكلمة الحالية، وفي Bloc تستخدم restartable. اعمل cache للكلمات الأخيرة عشان لما يمسح حرف النتايج تظهر فوراً، واحفظ آخر عمليات بحث. وفي التحميل خلي النتايج القديمة ظاهرة مع مؤشر صغير بدل شاشة فاضية، ولو مفيش نتايج قول كده واقترح حاجات، ولو مفيش نت اعرض البحث الأخير. واطلب من الباك إند endpoint خفيف للاقتراحات.
@@CODE
```dart
class SearchCubit extends Cubit<SearchState> {
  SearchCubit(this._api) : super(const SearchState.idle());
  final SearchApi _api;
  Timer? _debounce;
  CancelToken? _inFlight;

  void onChanged(String text) {
    _debounce?.cancel();
    final q = text.trim();
    if (q.length < 2) return emit(const SearchState.idle());
    _debounce = Timer(const Duration(milliseconds: 300), () => _search(q));
  }

  Future<void> _search(String q) async {
    _inFlight?.cancel(); // drop the previous request
    final token = _inFlight = CancelToken();
    emit(state.loading(q)); // keeps the old results visible
    try {
      final results = await _api.suggest(q, cancelToken: token);
      if (token.isCancelled) return;
      emit(SearchState.results(q, results));
    } on DioException catch (e) {
      if (CancelToken.isCancel(e)) return;
      emit(SearchState.error(q));
    }
  }

  @override
  Future<void> close() {
    _debounce?.cancel();
    _inFlight?.cancel();
    return super.close();
  }
}
```
@@FOLLOW
- How would you write a test that proves stale responses are ignored?
- When would you search locally instead of calling the server?
@@SOURCE
- dev.to — Flutter Interview Questions Part 13: Scenarios & System Design | https://dev.to/anurag_dev/flutter-interview-questions-part-13-real-world-scenarios-system-design-4ofn

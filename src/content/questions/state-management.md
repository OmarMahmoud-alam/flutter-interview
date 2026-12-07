@@@ sm-01 | junior | basics
@@Q
What is state, and what is the difference between ephemeral (local) state and app state?
@@QAR
يعني ايه state، وايه الفرق بين الـ ephemeral (local) state والـ app state؟
@@A
State is any data that can change and affects what the UI shows.

- **Ephemeral / local state** — belongs to one widget: the current tab, a checkbox, an animation. `setState` in a `StatefulWidget` is perfect.
- **App / shared state** — needed by many parts of the app or must survive navigation: logged-in user, cart, settings, cached data. Lift it up and use a state management solution (Provider, Riverpod, BLoC...).
@@AR
الـ state أي بيانات بتتغير وبتأثر على الشاشة. فيه state محلية تبع ويدجت واحدة زي التاب الحالي، وsetState كفاية ليها. وفيه app state محتاجها أماكن كتير زي المستخدم أو السلة، ودي محتاجة حل زي Provider أو BLoC.

@@@ sm-02 | junior | setstate
@@Q
What does `setState` do, and what are its limitations?
@@QAR
`setState` بتعمل ايه، وايه حدودها؟
@@A
`setState(fn)` runs `fn` synchronously and marks the element **dirty**, scheduling `build` for the next frame. It rebuilds the whole `State`'s subtree.

Limitations: state is trapped inside one widget (sharing means passing callbacks down — "prop drilling"), business logic mixes with UI, it's hard to unit test without widget tests, and calling it high in the tree causes large rebuilds. Never call it after `dispose` (check `mounted`) or inside `build`.
@@AR
الـ setState بتنفذ الدالة وتعلّم الويدجت إنها محتاجة rebuild في الفريم الجاي. عيوبها إن الـ state محبوسة في ويدجت واحدة، والـ logic بيختلط بالـ UI، وصعب تختبرها، ولو استخدمتها فوق في الشجرة هتعمل rebuild كبير. ومتنادهاش بعد dispose.

@@@ sm-03 | mid | provider
@@Q
How does Provider work? What is the difference between `watch`, `read` and `select`, and why does `context.read` inside `build` cause bugs?
@@QAR
الـ Provider بيشتغل إزاي؟ ايه الفرق بين `watch` و`read` و`select`، وليه `context.read` جوه `build` بتعمل bugs؟
@@A
Provider is a wrapper around `InheritedWidget` that makes it easy to expose and dispose objects (often a `ChangeNotifier`) to a subtree.

- `context.watch<T>()` — gets the value **and** rebuilds when it notifies. Use in `build`.
- `context.read<T>()` — gets the value **without** listening. Use in callbacks (`onPressed`).
- `context.select<T, R>((t) => t.field)` — rebuilds only when the selected value changes.
- `Consumer`/`Selector` widgets do the same while limiting the rebuild scope.

**Why `read` in `build` is a bug:** `read` returns the value **once without subscribing**. Used in `build`, the widget shows the value at that moment and never rebuilds when it changes — a stale UI. Provider even asserts against it in debug.

Rule: `watch`/`select` in `build`, `read` in callbacks (`onPressed`, post-frame logic in `initState`).
@@AR
الـ Provider مبني على InheritedWidget وبيسهل إنك توفر object لجزء من الشجرة ويعمله dispose. الـ watch بتجيب القيمة وتعمل rebuild لما تتغير وتستخدمها في build، الـ read بتجيبها من غير ما تسمع وتستخدمها في onPressed، والـ select بتعمل rebuild بس لما جزء معين يتغير. لو استخدمت read في build الشاشة مش هتتحدث لما القيمة تتغير لأنها مش مشتركة. القاعدة: watch أو select في build، وread في الـ callbacks.
@@CODE
```dart
ChangeNotifierProvider(
  create: (_) => CartModel(),
  child: const App(),
);

// in build:
final count = context.select<CartModel, int>((c) => c.items.length);
// final cart = context.read<CartModel>(); // ❌ in build: never rebuilds

// in a callback:
onPressed: () => context.read<CartModel>().add('Shoes'),
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 12 | https://dev.to/anurag_dev/flutter-interview-questions-part-12-dart-tricks-architecture-dilemmas-debugging-predict-the-4d8h

@@@ sm-04 | mid | bloc, cubit
@@Q
What is the difference between BLoC and Cubit?
@@QAR
ايه الفرق بين BLoC وCubit؟
@@A
Both come from the `bloc` package and expose a stream of immutable states.

- **Cubit** — call methods directly (`cubit.increment()`), which `emit` new states. Less boilerplate.
- **Bloc** — UI adds **events** (`bloc.add(Increment())`); handlers (`on<Event>`) map events to states. More boilerplate, but gives traceability (every change has an event) and stream transformers per event (debounce search, `droppable`, `restartable` via `bloc_concurrency`).

Start with Cubit; use Bloc when you need event transformations or a strict event log.
@@AR
الاتنين من باكدج bloc وبيطلعوا stream من الـ states. الـ Cubit بتنادي ميثود وهي تعمل emit، كود أقل. الـ Bloc بتبعت events وفيه handlers، كود أكتر بس بتعرف كل تغيير جه من أنهي event وتقدر تعمل debounce أو restartable لكل event. ابدأ بـ Cubit واستخدم Bloc لما تحتاج تحكم في الـ events.
@@CODE
```dart
class CounterCubit extends Cubit<int> {
  CounterCubit() : super(0);
  void increment() => emit(state + 1);
}

sealed class SearchEvent {}
class QueryChanged extends SearchEvent { QueryChanged(this.q); final String q; }

class SearchBloc extends Bloc<SearchEvent, List<String>> {
  SearchBloc(this._repo) : super(const []) {
    on<QueryChanged>(
      (e, emit) async => emit(await _repo.search(e.q)),
      transformer: restartable(), // cancel previous search
    );
  }
  final SearchRepository _repo;
}
```

@@@ sm-05 | mid | bloc, widgets
@@Q
Explain BlocBuilder, BlocListener, BlocConsumer and BlocSelector.
@@QAR
اشرح BlocBuilder وBlocListener وBlocConsumer وBlocSelector.
@@A
- **BlocBuilder** — rebuilds UI from state. Must be pure (no side effects). `buildWhen` filters rebuilds.
- **BlocListener** — runs **side effects** once per state change: navigation, SnackBars, dialogs. `listenWhen` filters.
- **BlocConsumer** — builder + listener together.
- **BlocSelector** — rebuilds only when a selected part of the state changes.

Rule: never navigate or show dialogs inside a builder — it may run many times.
@@AR
الـ BlocBuilder بيبني الـ UI من الـ state ولازم يبقى من غير side effects. الـ BlocListener للحاجات اللي بتحصل مرة زي التنقل والـ SnackBar. الـ BlocConsumer الاتنين مع بعض. الـ BlocSelector بيعمل rebuild بس لما جزء معين يتغير. متعملش navigation جوه builder.
@@CODE
```dart
BlocConsumer<LoginCubit, LoginState>(
  listenWhen: (p, c) => p.status != c.status,
  listener: (context, state) {
    if (state.status == Status.success) context.go('/home');
    if (state.status == Status.failure) {
      ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text(state.error!)));
    }
  },
  builder: (context, state) => state.status == Status.loading
      ? const CircularProgressIndicator()
      : const LoginForm(),
);
```

@@@ sm-06 | mid | riverpod
@@Q
What is Riverpod and how does it differ from Provider?
@@QAR
يعني ايه Riverpod، وبيختلف عن Provider في ايه؟
@@A
Riverpod (by Provider's author) declares providers as **global, compile-safe objects** independent of the widget tree.

Differences from Provider:
- No `ProviderNotFoundException` — lookups don't depend on `BuildContext` position.
- Providers can depend on each other with `ref.watch`.
- Built-in async handling (`FutureProvider`, `AsyncValue` with loading/error/data).
- Automatic disposal (`autoDispose`), parameterised providers (`family`), easy overriding in tests via `ProviderScope(overrides: ...)`.
- `Notifier`/`AsyncNotifier` classes for logic, optional code generation (`@riverpod`).
@@AR
الـ Riverpod من نفس صاحب Provider، بس الـ providers بتتعرف global ومش معتمدة على الشجرة، فمفيش ProviderNotFoundException. الـ providers تقدر تعتمد على بعض بـ ref.watch، وفيه AsyncValue للـ loading والـ error، وautoDispose وfamily، وسهل تعمل override في التست.
@@CODE
```dart
final userRepoProvider = Provider((ref) => UserRepository());

final userProvider = FutureProvider.autoDispose.family<User, String>((ref, id) {
  return ref.watch(userRepoProvider).getUser(id);
});

class ProfilePage extends ConsumerWidget {
  const ProfilePage({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(userProvider('42'));
    return user.when(
      data: (u) => Text(u.name),
      loading: () => const CircularProgressIndicator(),
      error: (e, _) => Text('$e'),
    );
  }
}
```

@@@ sm-07 | senior | comparison
@@Q
How do you choose between Provider, Riverpod, BLoC and GetX for a large app?
@@QAR
إزاي تختار بين Provider وRiverpod وBLoC وGetX لتطبيق كبير؟
@@A
Consider team size, testability, conventions and async needs:

- **BLoC/Cubit** — very explicit, predictable, great tooling and testing (`bloc_test`), strict separation. More boilerplate. Popular in large teams and enterprises.
- **Riverpod** — flexible, compile-safe, excellent async + DI built in, less boilerplate. Requires discipline to keep structure consistent.
- **Provider** — simple and official-docs friendly; fine for small–medium apps, but manual for complex async/dependency graphs.
- **GetX** — very fast to start, but mixes routing, DI and state with global magic; harder to test and maintain at scale; many teams avoid it.

A good answer: no silver bullet — pick one the team knows, apply it consistently, and keep business logic independent of the library (repositories/use cases) so it can be replaced.
@@AR
مفيش حل مثالي. الـ BLoC واضح ومتوقع وممتاز في التست بس كود كتير، ومنتشر في الفرق الكبيرة. الـ Riverpod مرن وآمن وفيه DI وasync جاهز بس محتاج انضباط. الـ Provider بسيط ومناسب للصغير والمتوسط. الـ GetX سريع في البداية بس صعب تختبره وتصونه في المشاريع الكبيرة. أهم حاجة الفريق يلتزم بحل واحد والـ business logic تبقى مستقلة عن المكتبة.

@@@ sm-08 | mid | valuenotifier
@@Q
When would you use ValueNotifier and ValueListenableBuilder?
@@QAR
امتى تستخدم ValueNotifier وValueListenableBuilder؟
@@A
For simple, local reactive values (a toggle, a selected index, a counter) where a full state management solution is overkill. `ValueNotifier<T>` is a `ChangeNotifier` holding one value that notifies on assignment if the value changed (`!=`). `ValueListenableBuilder` rebuilds only its builder, not the whole screen.

Caveat: mutating a list inside a `ValueNotifier<List>` won't notify — assign a new list.
@@AR
للقيم البسيطة المحلية زي toggle أو index بدل ما تجيب state management كامل. الـ ValueNotifier بيبلغ لما تديله قيمة مختلفة، والـ ValueListenableBuilder بيعمل rebuild للجزء ده بس. لو بتعدل جوه ليستة مش هيحس، لازم تديله ليستة جديدة.
@@CODE
```dart
final isDark = ValueNotifier<bool>(false);

ValueListenableBuilder<bool>(
  valueListenable: isDark,
  builder: (context, dark, _) => Switch(
    value: dark,
    onChanged: (v) => isDark.value = v,
  ),
);

// lists: isDark-style notifiers need a NEW list
// items.value = [...items.value, newItem];
```

@@@ sm-10 | senior | bloc, testing
@@Q
How do you test a Bloc or Cubit?
@@QAR
إزاي تعمل test لـ Bloc أو Cubit؟
@@A
Use `bloc_test` with a mocked/fake repository. `blocTest` builds the bloc, performs an action (`act`), and asserts the exact sequence of emitted states (`expect`). Also `verify` that the repository was called. Because states are immutable value objects, comparisons are straightforward.
@@AR
استخدم bloc_test مع repository وهمي. blocTest بيعمل الـ bloc، وينفذ action، ويتأكد من ترتيب الـ states اللي طلعت بالظبط، وتقدر تعمل verify إن الـ repository اتنادى.
@@CODE
```dart
class MockAuthRepo extends Mock implements AuthRepository {}

void main() {
  late MockAuthRepo repo;
  setUp(() => repo = MockAuthRepo());

  blocTest<LoginCubit, LoginState>(
    'emits [loading, success] when login succeeds',
    setUp: () => when(() => repo.login(any(), any())).thenAnswer((_) async {}),
    build: () => LoginCubit(repo),
    act: (cubit) => cubit.login('a@b.com', 'pass'),
    expect: () => const [
      LoginState(status: Status.loading),
      LoginState(status: Status.success),
    ],
  );
}
```

@@@ sm-11 | mid | lifting-state
@@Q
What does "lifting state up" mean?
@@QAR
يعني ايه "lifting state up"؟
@@A
When two sibling widgets need the same state, move it to their **closest common ancestor** and pass it down (with callbacks to change it). This keeps a single source of truth. When the common ancestor gets too far away, that's the signal to use `InheritedWidget`/Provider/BLoC instead of passing data through many layers.
@@AR
لو ويدجتين جنب بعض محتاجين نفس الـ state، طلّعها لأقرب أب مشترك ومررها لتحت مع callbacks. كده عندك مصدر واحد للحقيقة. ولو الأب بقى بعيد أوي، ده وقت تستخدم Provider أو BLoC.

@@@ sm-12 | senior | bloc-communication
@@Q
How should two Blocs/Cubits communicate with each other?
@@QAR
إزاي اتنين Blocs أو Cubits المفروض يكلموا بعض؟
@@A
Avoid injecting one bloc into another (tight coupling, hard to test). Options:
1. **Shared repository/stream** (preferred) — both depend on a repository that exposes a stream (e.g. `authStatusStream`); each reacts independently.
2. **Presentation layer** — a `BlocListener` on bloc A calls a method on bloc B.
3. Combine in a parent bloc only if they're really one feature.
@@AR
متحطش bloc جوه bloc تاني لأن ده ربط قوي وصعب في التست. الأحسن الاتنين يعتمدوا على repository بيطلع stream وكل واحد يتصرف لوحده، أو في الـ UI تستخدم BlocListener على الأول ينادي ميثود في التاني.
@@CODE
```dart
class CartCubit extends Cubit<CartState> {
  CartCubit(AuthRepository auth) : super(const CartState()) {
    _sub = auth.status.listen((s) {
      if (s == AuthStatus.loggedOut) emit(const CartState()); // clear cart
    });
  }
  late final StreamSubscription<AuthStatus> _sub;

  @override
  Future<void> close() {
    _sub.cancel();
    return super.close();
  }
}
```

@@@ sm-13 | mid | riverpod
@@Q
Riverpod: what is the difference between `ref.watch`, `ref.read` and `ref.listen`? Why shouldn't you use `ref.read` inside `build`?
@@QAR
في Riverpod: ايه الفرق بين `ref.watch` و`ref.read` و`ref.listen`؟ وليه ما تستخدمش `ref.read` جوه `build`؟
@@A
- **`ref.watch(p)`** — reads the value **and subscribes**. When the provider changes, the widget (or the provider that watches it) rebuilds. Use it in `build` and inside provider bodies to combine providers.
- **`ref.read(p)`** — reads the value **once**, without subscribing. Use it in callbacks (`onPressed`, notifier methods) where you just want to trigger an action.
- **`ref.listen(p, (prev, next) {...})`** — subscribes but runs a **side effect** instead of rebuilding: show a SnackBar, navigate, log an error.

Using `ref.read` in `build` looks fine at first, but the widget never rebuilds when the value changes, so the UI goes stale. Inside a provider body it is even worse: the provider takes a one-time snapshot and loses its reactive link. The official guidance is: prefer `watch`; use `read` only in event handlers.
@@AR
الـ watch بتقرا القيمة وبتشترك فيها، فلو اتغيرت الويدجت تعمل rebuild، ودي اللي تستخدمها في build. الـ read بتقرا مرة واحدة من غير اشتراك، وتستخدمها في onPressed. الـ listen بتشترك بس بدل الـ rebuild بتعمل side effect زي SnackBar أو navigation. لو استخدمت read في build الشاشة مش هتتحدث لما القيمة تتغير.
@@CODE
```dart
class CartBadge extends ConsumerWidget {
  const CartBadge({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    // rebuild when the count changes
    final count = ref.watch(cartProvider.select((c) => c.items.length));

    // side effect, no rebuild
    ref.listen(cartProvider, (prev, next) {
      if (next.error != null) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text(next.error!)));
      }
    });

    return IconButton(
      icon: Badge(label: Text('$count'), child: const Icon(Icons.shopping_cart)),
      // one-off action: read, don't watch
      onPressed: () => ref.read(cartProvider.notifier).checkout(),
    );
  }
}
```
@@FOLLOW
- What does `.select` add on top of `ref.watch`?
- Is it OK to call `ref.listen` inside `build`?
@@SOURCE
- Riverpod docs — FAQ | https://riverpod.dev/docs/essentials/faq
- dev.to — Flutter Interview Questions Part 3 | https://dev.to/anurag_dev/flutter-interview-questions-part-3-state-management-deep-dive-1d6i

@@@ sm-14 | mid | riverpod
@@Q
Riverpod: what are `autoDispose`, `family` and `keepAlive`?
@@QAR
في Riverpod: يعني ايه `autoDispose` و`family` و`keepAlive`؟
@@A
- **`autoDispose`** — the provider's state is destroyed when nothing listens to it any more (e.g. the user leaves the screen). Good for screen-specific data; it frees memory and resets state on the next visit. With code generation (`@riverpod`), providers are auto-dispose by default.
- **`family`** — lets a provider take a parameter, so you get one instance per argument: `userProvider(42)` and `userProvider(7)` are separate caches. The argument must have proper `==`/`hashCode` (use primitives, records or freezed classes), otherwise you get a new provider on every build.
- **`keepAlive`** — opts out of auto-dispose. `@Riverpod(keepAlive: true)` keeps it forever (good for global state like auth); `ref.keepAlive()` inside the provider keeps it alive conditionally, e.g. only after a successful fetch so a failed request is retried next time.

A common bug: state "resets unexpectedly" because an auto-dispose provider lost its last listener for a moment (for example, read with `ref.read` only).
@@AR
الـ autoDispose بتمسح الـ state لما محدش يبقى سامع للـ provider، زي لما تخرج من الشاشة. الـ family بتخلي الـ provider ياخد parameter، فكل id ليه نسخة لوحده، والـ parameter لازم يكون ليه == صح. الـ keepAlive بتلغي المسح التلقائي، ممكن دايماً للحاجات العامة زي الـ auth أو بشرط زي بعد ما الطلب ينجح.
@@CODE
```dart
final userProvider =
    FutureProvider.autoDispose.family<User, int>((ref, id) async {
  final user = await ref.watch(apiProvider).fetchUser(id);
  // cache successful results even after the screen closes
  ref.keepAlive();
  return user;
});

// usage
final user = ref.watch(userProvider(42));
```
@@FOLLOW
- What happens if you pass a new `List` as a family argument on every build?
- How would you make a kept-alive provider expire after 5 minutes?
@@SOURCE
- Riverpod docs — FAQ | https://riverpod.dev/docs/essentials/faq
- dev.to — Flutter Interview Questions Part 3 | https://dev.to/anurag_dev/flutter-interview-questions-part-3-state-management-deep-dive-1d6i

@@@ sm-15 | mid | riverpod, async
@@Q
Riverpod: how do `AsyncNotifier` and `AsyncValue` handle loading, error and data states?
@@QAR
في Riverpod: إزاي `AsyncNotifier` و`AsyncValue` بيتعاملوا مع حالات الـ loading والـ error والـ data؟
@@A
`AsyncNotifier<T>` is a notifier whose `build()` returns a `Future<T>`. Riverpod wraps the result in an **`AsyncValue<T>`**, a sealed type with three cases: `AsyncData`, `AsyncLoading` and `AsyncError`. You don't need your own `isLoading`/`error` fields.

- The UI handles all three with `.when(...)` or a `switch` on the sealed type.
- For mutations, set `state = const AsyncLoading()` and then `state = await AsyncValue.guard(() async {...})`. `guard` catches exceptions and turns them into `AsyncError`, so a failure never crashes the notifier.
- On refresh, `AsyncValue` keeps the previous data (`isRefreshing`, `hasValue`), so you can show old content with a small spinner instead of a blank screen.
@@AR
الـ AsyncNotifier الـ build بتاعه بيرجع Future، وRiverpod بيلف النتيجة في AsyncValue اللي ليها تلات حالات: data وloading وerror، فمش محتاج تعمل isLoading بنفسك. في الـ UI بتستخدم when أو switch. ولما تعمل تعديل بتستخدم AsyncValue.guard اللي بتمسك الـ exception وتحولها لـ AsyncError.
@@CODE
```dart
class TodosNotifier extends AsyncNotifier<List<Todo>> {
  @override
  Future<List<Todo>> build() => ref.watch(todoRepoProvider).fetchAll();

  Future<void> add(String title) async {
    final repo = ref.read(todoRepoProvider);
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      await repo.add(title);
      return repo.fetchAll();
    });
  }
}

final todosProvider =
    AsyncNotifierProvider<TodosNotifier, List<Todo>>(TodosNotifier.new);

// UI
ref.watch(todosProvider).when(
  data: (todos) => TodoList(todos),
  loading: () => const CircularProgressIndicator(),
  error: (e, st) => ErrorView(e),
);
```
@@SOURCE
- Code with Andrea — Notifier and AsyncNotifier | https://codewithandrea.com/articles/flutter-riverpod-async-notifier/
- dev.to — Flutter Interview Questions Part 3 | https://dev.to/anurag_dev/flutter-interview-questions-part-3-state-management-deep-dive-1d6i

@@@ sm-16 | senior | riverpod, testing
@@Q
Riverpod: what is the difference between `ref.invalidate` and `ref.refresh`? How do you override providers in tests?
@@QAR
في Riverpod: ايه الفرق بين `ref.invalidate` و`ref.refresh`؟ وإزاي تعمل override للـ providers في الـ tests؟
@@A
- **`ref.invalidate(p)`** — marks the provider as stale and disposes its state. It is rebuilt **lazily**, the next time something reads or watches it. Returns nothing. Use it after a mutation ("the list is outdated").
- **`ref.refresh(p)`** — invalidate **plus** read immediately, and returns the new value. Typical use: pull-to-refresh, where `RefreshIndicator` needs a `Future` to await: `onRefresh: () => ref.refresh(todosProvider.future)`.

**Overrides** replace a provider's implementation for a subtree or a test, without touching production code:
- Unit tests: create a `ProviderContainer(overrides: [...])` and read providers from it.
- Widget tests: wrap the widget in `ProviderScope(overrides: [...])`.
- Use `overrideWithValue` for a fake object, or `overrideWith` to supply a different builder or notifier.

This is why Riverpod is easy to test: every dependency is a provider, so each one can be swapped.
@@AR
الـ invalidate بتعلّم الـ provider إنه قديم وبيتبني تاني لما حد يقراه. الـ refresh بتعمل invalidate وتقرا على طول وترجع القيمة الجديدة، فتنفع في pull-to-refresh. وفي التستات بتعمل override لأي provider بـ fake عن طريق ProviderContainer أو ProviderScope من غير ما تغير الكود الأصلي.
@@CODE
```dart
test('loads todos from the fake repo', () async {
  final container = ProviderContainer(overrides: [
    todoRepoProvider.overrideWithValue(FakeTodoRepo()),
  ]);
  addTearDown(container.dispose);

  final todos = await container.read(todosProvider.future);
  expect(todos, hasLength(2));
});

testWidgets('shows todos', (tester) async {
  await tester.pumpWidget(ProviderScope(
    overrides: [todoRepoProvider.overrideWithValue(FakeTodoRepo())],
    child: const MaterialApp(home: TodosPage()),
  ));
  await tester.pumpAndSettle();
  expect(find.byType(ListTile), findsNWidgets(2));
});
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 3 | https://dev.to/anurag_dev/flutter-interview-questions-part-3-state-management-deep-dive-1d6i

@@@ sm-17 | senior | bloc, concurrency
@@Q
Bloc: how do you control events that arrive quickly one after another? Explain the `bloc_concurrency` transformers.
@@QAR
في Bloc: إزاي تتحكم في events بتيجي ورا بعض بسرعة؟ اشرح الـ transformers بتاعة `bloc_concurrency`.
@@A
Since bloc 7.2, event handlers run **concurrently** by default: if the user taps "Load" three times, three handlers run in parallel and may emit in any order. Each `on<Event>` accepts a `transformer` that changes this:

- **`concurrent()`** — the default; all events processed at the same time.
- **`sequential()`** — queue: the next event starts only after the previous handler finishes. Good for actions that must not overlap (e.g. writes to a local DB).
- **`droppable()`** — ignore new events while one is still running. Good for "Submit"/"Pay" buttons, so a double tap doesn't send two payments.
- **`restartable()`** — cancel the previous one and start the new one; emits from the old handler are ignored. Good for search, where only the latest query matters.

You can write your own transformer too, e.g. debounce + restartable for search-as-you-type using `rxdart`.
@@AR
من bloc 7.2 الـ events بتشتغل مع بعض في نفس الوقت كـ default. الـ transformers بتغير ده: sequential بتعمل طابور، droppable بتتجاهل أي event جديد لحد ما اللي شغال يخلص، فتنفع لزرار الدفع عشان الضغطة المزدوجة. والـ restartable بتلغي القديم وتبدأ الجديد، فتنفع للبحث.
@@CODE
```dart
import 'package:bloc_concurrency/bloc_concurrency.dart';
import 'package:rxdart/rxdart.dart';

EventTransformer<E> debounceRestartable<E>(Duration d) =>
    (events, mapper) => restartable<E>().call(events.debounceTime(d), mapper);

class CheckoutBloc extends Bloc<CheckoutEvent, CheckoutState> {
  CheckoutBloc() : super(const CheckoutState()) {
    on<PayPressed>(_onPay, transformer: droppable());
    on<QueryChanged>(
      _onQuery,
      transformer: debounceRestartable(const Duration(milliseconds: 300)),
    );
  }
  // ...
}
```
@@FOLLOW
- What is the default transformer, and what bug can it cause?
- How would you test that a second `PayPressed` is dropped?
@@SOURCE
- dev.to — Flutter Interview Questions Part 3 | https://dev.to/anurag_dev/flutter-interview-questions-part-3-state-management-deep-dive-1d6i

@@@ sm-18 | mid | getx
@@Q
GetX: what is the difference between `Obx` and `GetBuilder`? What are the main criticisms of GetX?
@@QAR
في GetX: ايه الفرق بين `Obx` و`GetBuilder`؟ وايه أهم الانتقادات لـ GetX؟
@@A
- **`Obx`** — reactive. Variables are declared `.obs` (`final count = 0.obs;`) and `Obx(() => Text('${c.count}'))` rebuilds automatically whenever an observable it reads changes. It uses streams under the hood, so it costs a bit more memory.
- **`GetBuilder<T>`** — simple and manual. Variables are plain fields; the controller calls `update()` (optionally with ids) to rebuild the builders. Lighter, no streams.

**Common criticisms** (worth knowing, even if you've used it):
- It does much more than state: routing, DI, snackbars, HTTP, translations. You become tied to one package for everything.
- It hides `BuildContext` and uses global access (`Get.find`), which makes dependencies implicit and harder to test.
- Its patterns differ from Flutter's own conventions, so it's harder for newcomers to move to other codebases.
- Maintenance and long release gaps have worried teams in the past.

A balanced answer: GetX is fast for prototypes and small apps; for large, long-lived apps teams usually prefer Bloc or Riverpod for explicit dependencies and testability.
@@AR
الـ Obx ريأكتيف: المتغير يبقى .obs والويدجت بتعمل rebuild لوحدها لما يتغير. الـ GetBuilder يدوي: بتنادي update بنفسك، وأخف. أشهر الانتقادات إن GetX بيعمل كل حاجة (routing وDI وstate)، وبيخبي الـ context ويعتمد على global access فالتست بيصعب، وبعيد عن أسلوب Flutter نفسه. سريع للمشاريع الصغيرة، والمشاريع الكبيرة غالباً بتختار Bloc أو Riverpod.
@@CODE
```dart
class CounterController extends GetxController {
  final reactive = 0.obs; // for Obx
  int simple = 0; // for GetBuilder

  void incReactive() => reactive.value++;
  void incSimple() {
    simple++;
    update();
  }
}

Obx(() => Text('${Get.find<CounterController>().reactive}'));

GetBuilder<CounterController>(
  builder: (c) => Text('${c.simple}'),
);
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 3 | https://dev.to/anurag_dev/flutter-interview-questions-part-3-state-management-deep-dive-1d6i

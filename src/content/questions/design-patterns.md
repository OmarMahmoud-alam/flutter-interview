@@@ dp-02 | junior | singleton, creational
@@Q
Implement a Singleton in Dart. What are its downsides?
@@QAR
اكتب Singleton في Dart. وايه عيوبه؟
@@A
A Singleton guarantees one instance with a global access point. In Dart the idiomatic way is a private named constructor plus a `factory` (or a `static final` instance). Dart's top-level and static fields are lazily initialised, so this is also lazy.

**Downsides:** hidden global state, hard to mock in tests, hidden dependencies (the class doesn't declare what it needs), and lifetime is the whole app. Prefer registering a single instance in a DI container (`get_it` `registerLazySingleton`) and injecting it.
@@AR
الـ Singleton يضمن إن فيه نسخة واحدة بس من الكلاس. في Dart بنعمل private constructor و factory بيرجع نفس الـ instance. عيوبه إنه global state، وصعب تعمل له mock، والكلاسات بتعتمد عليه من غير ما توضح. الأحسن تسجله في get_it كـ lazySingleton وتعمله inject.
@@CODE
```dart
class AppLogger {
  AppLogger._internal();
  static final AppLogger _instance = AppLogger._internal();
  factory AppLogger() => _instance;

  void log(String m) => print(m);
}

// identical(AppLogger(), AppLogger()) == true
```

@@@ dp-03 | mid | factory, creational
@@Q
What is the Factory pattern? Where do you see it in Flutter/Dart?
@@QAR
يعني ايه الـ Factory pattern؟ وبتشوفه فين في Flutter أو Dart؟
@@A
A factory centralises object creation so callers ask for "a thing" without knowing the concrete class. Dart supports this at the language level with `factory` constructors, which can return a cached instance or a subtype.

In practice: `fromJson` factories, `ThemeData.light()`, platform-specific widgets (returning a Cupertino or Material widget based on the platform), and creating the right `Failure` from an exception.
@@AR
الـ Factory بيجمع إنشاء الـ objects في مكان واحد، فاللي بينادي مش محتاج يعرف الكلاس الحقيقي. Dart فيها factory constructor بيقدر يرجع نسخة متخزنة أو نوع فرعي. بتشوفه في fromJson وفي ويدجتس بتختار Cupertino أو Material حسب المنصة.
@@CODE
```dart
abstract class AppButton extends StatelessWidget {
  const AppButton({super.key});

  factory AppButton.adaptive({required VoidCallback onTap, required String label}) {
    return Platform.isIOS
        ? _IosButton(onTap: onTap, label: label)
        : _AndroidButton(onTap: onTap, label: label);
  }
}
```

@@@ dp-04 | mid | builder, creational
@@Q
What is the Builder pattern? How is it related to Flutter's `builder` callbacks?
@@QAR
يعني ايه الـ Builder pattern؟ وليه علاقة بالـ `builder` callbacks في Flutter؟
@@A
The GoF **Builder** constructs a complex object step by step, separating construction from representation (useful when an object has many optional parts). In Dart, named optional parameters and cascades (`..`) often remove the need for a classic builder, but it's still used for things like `Uri`, request builders or `StringBuffer`.

Flutter's `builder:` callbacks (`ListView.builder`, `LayoutBuilder`, `StreamBuilder`) are a different idea: they're **lazy factory callbacks** that build widgets on demand with extra context. Interviewers like it if you distinguish the two.
@@AR
الـ Builder pattern بيبني object معقد خطوة بخطوة. في Dart الـ named parameters والـ cascade (..) بيغنوا عنه غالباً. أما الـ builder اللي في فلاتر زي ListView.builder فده مختلف: callback بيبني الويدجت وقت الحاجة. وضّح الفرق ده في الانترفيو.
@@CODE
```dart
final buffer = StringBuffer()
  ..write('Hello')
  ..write(', ')
  ..write('World');

final uri = Uri(
  scheme: 'https',
  host: 'api.example.com',
  path: '/v1/users',
  queryParameters: {'page': '2'},
);
```

@@@ dp-05 | mid | observer, behavioral
@@Q
Explain the Observer pattern and where Flutter uses it.
@@QAR
اشرح الـ Observer pattern، وFlutter بيستخدمه فين.
@@A
A **subject** keeps a list of **observers** and notifies them when its state changes, so they stay decoupled from it.

Flutter uses it everywhere: `ChangeNotifier`/`Listenable` (`addListener`), `ValueNotifier`, `Stream`/`StreamController`, `AnimationController`, `ScrollController`, and every BLoC/Cubit (a stream of states). Remember to remove listeners / cancel subscriptions in `dispose` to avoid leaks.
@@AR
الـ Observer: فيه subject شايل قايمة observers وبيبلغهم لما حالته تتغير. فلاتر مليانة بيه: ChangeNotifier وValueNotifier والـ Streams والـ AnimationController والـ BLoC نفسه. أهم حاجة تشيل الـ listener أو تعمل cancel للـ subscription في dispose عشان متعملش memory leak.
@@CODE
```dart
class CartModel extends ChangeNotifier {
  final _items = <String>[];
  List<String> get items => List.unmodifiable(_items);

  void add(String item) {
    _items.add(item);
    notifyListeners(); // notify observers
  }
}

// cart.addListener(() => print('cart changed'));
```

@@@ dp-06 | mid | strategy, behavioral
@@Q
What is the Strategy pattern? Give a practical Flutter example.
@@QAR
يعني ايه الـ Strategy pattern؟ اديني مثال عملي في Flutter.
@@A
Strategy defines a family of interchangeable algorithms behind one interface so you can swap them at runtime without changing the client.

Examples: sorting products by price/rating/newest, different validation rules per country, caching policies (network-first vs cache-first), or analytics providers. In Dart a strategy can be a class or simply a **function type**.
@@AR
الـ Strategy إنك تحط كذا خوارزمية ورا interface واحد وتبدّل بينهم وقت التشغيل. أمثلة: ترتيب المنتجات بالسعر أو التقييم، أو سياسة الكاش network-first أو cache-first. في Dart ممكن الـ strategy تبقى مجرد function.
@@CODE
```dart
typedef SortStrategy = int Function(Product a, Product b);

int byPrice(Product a, Product b) => a.price.compareTo(b.price);
int byRating(Product a, Product b) => b.rating.compareTo(a.rating);

List<Product> sortProducts(List<Product> list, SortStrategy strategy) =>
    [...list]..sort(strategy);

class Product {
  Product(this.price, this.rating);
  final double price, rating;
}
```

@@@ dp-07 | mid | adapter, structural
@@Q
What is the Adapter pattern? When would you use it in a Flutter app?
@@QAR
يعني ايه الـ Adapter pattern؟ وامتى تستخدمه في تطبيق Flutter؟
@@A
An Adapter converts one interface into another that the client expects, so incompatible classes can work together.

In Flutter apps: wrapping a third-party SDK (e.g. a payment or analytics SDK) behind your own interface, converting API DTOs to domain entities, or adapting a legacy service. It also shields your app from SDK changes — only the adapter needs updating.
@@AR
الـ Adapter بيحوّل interface لـ interface تاني الكود بتاعك متوقعه. بنستخدمه لما نلف SDK خارجي ورا interface بتاعنا، أو نحوّل الـ DTO لـ entity. وميزته إن لو الـ SDK اتغير هتعدل الـ adapter بس.
@@CODE
```dart
abstract interface class Analytics {
  void track(String event, [Map<String, Object>? props]);
}

class FirebaseAnalyticsAdapter implements Analytics {
  FirebaseAnalyticsAdapter(this._fa);
  final FirebaseAnalytics _fa;

  @override
  void track(String event, [Map<String, Object>? props]) =>
      _fa.logEvent(name: event, parameters: props);
}
```

@@@ dp-08 | mid | decorator, structural
@@Q
What is the Decorator pattern? How is it different from inheritance?
@@QAR
يعني ايه الـ Decorator pattern؟ ويفرق ايه عن الـ inheritance؟
@@A
A Decorator wraps an object that has the same interface and adds behaviour before/after delegating to it. Decorators can be stacked at runtime, unlike inheritance which is fixed at compile time.

Examples: a `CachedRepository` that wraps a `RemoteRepository`, a `LoggingHttpClient` wrapping `http.Client`, Dio interceptors. Flutter's widget wrapping (`Padding(child: ...)`) has the same spirit.
@@AR
الـ Decorator بيلف object ليه نفس الـ interface ويزود سلوك قبل أو بعد ما ينادي الأصلي، وتقدر تركب كذا decorator وقت التشغيل عكس الوراثة. مثال: CachedRepository بيلف RemoteRepository، أو LoggingClient بيلف http.Client.
@@CODE
```dart
abstract interface class ProductRepository {
  Future<List<String>> getProducts();
}

class CachedProductRepository implements ProductRepository {
  CachedProductRepository(this._inner);
  final ProductRepository _inner;
  List<String>? _cache;

  @override
  Future<List<String>> getProducts() async =>
      _cache ??= await _inner.getProducts();
}
```

@@@ dp-09 | mid | facade, structural
@@Q
What is the Facade pattern?
@@QAR
يعني ايه الـ Facade pattern؟
@@A
A Facade provides one simple interface over a complex subsystem. Example: an `AuthService.signIn()` that internally calls the auth SDK, saves tokens to secure storage, registers the push token and logs analytics — the UI calls one method.

It reduces coupling between the UI and many low-level services. Be careful it doesn't grow into a "god object".
@@AR
الـ Facade واجهة بسيطة قدام نظام معقد. مثلاً signIn واحدة جواها بتكلم الـ SDK وتحفظ التوكن وتسجل الـ push token وتبعت analytics، والـ UI بينادي ميثود واحدة. خلي بالك متكبرش وتبقى god object.

@@@ dp-10 | junior | repository
@@Q
What is the Repository pattern and why use it?
@@QAR
يعني ايه الـ Repository pattern وليه تستخدمه؟
@@A
A Repository is an abstraction over data access that exposes domain-friendly methods (`getUser(id)`) and hides where the data comes from — REST API, local DB, cache, Firebase.

Benefits: the UI/business logic doesn't care about data sources, you can add caching or offline support in one place, and it's easy to mock in tests. It usually coordinates one or more **data sources** (remote, local).
@@AR
الـ Repository طبقة بتخبي البيانات جاية منين (API، داتابيز، كاش) وبتطلع ميثودز بسيطة زي getUser. الـ business logic مش بيهمه المصدر، وتقدر تضيف كاش أو offline في مكان واحد، وسهل تعمله mock.
@@CODE
```dart
class UserRepositoryImpl implements UserRepository {
  UserRepositoryImpl(this._remote, this._local);
  final UserRemoteDataSource _remote;
  final UserLocalDataSource _local;

  @override
  Future<User> getUser(String id) async {
    try {
      final user = await _remote.fetchUser(id);
      await _local.save(user);
      return user;
    } on SocketException {
      return _local.read(id); // offline fallback
    }
  }
}
```

@@@ dp-11 | mid | state-pattern, behavioral
@@Q
What is the State pattern, and how does it relate to UI states in Flutter?
@@QAR
يعني ايه الـ State pattern، وليه علاقة بحالات الـ UI في Flutter؟
@@A
The State pattern lets an object change its behaviour when its internal state changes, by representing each state as its own object instead of many `if` flags.

In Flutter, modelling screen state as a **sealed class** (`Initial`, `Loading`, `Loaded(data)`, `Error(message)`) applies the same idea: impossible combinations like `isLoading && hasError` can't exist, and the UI switches on the type.
@@AR
الـ State pattern إن كل حالة تبقى object لوحدها بدل flags كتير زي isLoading وhasError. في فلاتر بنعمل sealed class فيها Loading وLoaded وError، فمستحيل يبقى عندك حالتين متناقضين مع بعض، والـ UI يعمل switch على النوع.
@@CODE
```dart
sealed class ProductsState {}
class ProductsLoading extends ProductsState {}
class ProductsLoaded extends ProductsState { ProductsLoaded(this.items); final List<String> items; }
class ProductsError extends ProductsState { ProductsError(this.message); final String message; }

Widget buildBody(ProductsState state) => switch (state) {
  ProductsLoading() => const CircularProgressIndicator(),
  ProductsLoaded(:final items) => Text('${items.length} items'),
  ProductsError(:final message) => Text(message),
};
```

@@@ dp-12 | mid | command, behavioral
@@Q
What is the Command pattern? Where could you use it in an app?
@@QAR
يعني ايه الـ Command pattern؟ وممكن تستخدمه فين في تطبيق؟
@@A
Command wraps a request as an object (an action plus its data). This lets you queue, log, retry or undo requests.

Uses: undo/redo in an editor, an offline queue of pending API actions that replay when connectivity returns, Flutter's `Actions`/`Intents` system for keyboard shortcuts. BLoC **events** are also command-like.
@@AR
الـ Command بيحوّل الطلب لـ object فيه العملية وبياناتها، فتقدر تحطه في طابور أو تسجله أو تعمل retry أو undo. مثال: طابور عمليات offline تتبعت لما النت يرجع، أو undo/redo، والـ events في BLoC شبهه.
@@CODE
```dart
abstract interface class PendingAction {
  Future<void> execute();
}

class LikePost implements PendingAction {
  LikePost(this.postId);
  final String postId;
  @override
  Future<void> execute() async { /* POST /posts/$postId/like */ }
}

class OfflineQueue {
  final _queue = <PendingAction>[];
  void add(PendingAction a) => _queue.add(a);
  Future<void> flush() async {
    while (_queue.isNotEmpty) await _queue.removeAt(0).execute();
  }
}
```

@@@ dp-13 | senior | composite, flutter
@@Q
Which design patterns does the Flutter framework itself use internally?
@@QAR
ايه الـ design patterns اللي Flutter نفسه بيستخدمها من جوه؟
@@A
- **Composite** — the widget tree: a widget can contain other widgets, and parents and leaves are treated uniformly.
- **Observer** — `Listenable`, `ChangeNotifier`, streams, `InheritedWidget` dependents.
- **Builder / factory callbacks** — `ListView.builder`, `LayoutBuilder`.
- **Strategy** — `ScrollPhysics`, `Curve`, `SliverGridDelegate`, `PageTransitionsBuilder`.
- **Decorator** — wrapper widgets (`Padding`, `Opacity`) and `BoxDecoration`.
- **Flyweight-ish reuse** — `const` widgets are canonicalised and elements are reused across rebuilds.
- **Template Method** — `State` lifecycle methods (`initState`, `build`, `dispose`) that the framework calls in order.
@@AR
فلاتر نفسها بتستخدم: Composite في شجرة الويدجتس، Observer في ChangeNotifier والـ InheritedWidget، Strategy في ScrollPhysics والـ Curves، Decorator في ويدجتس اللف زي Padding، وTemplate Method في lifecycle بتاع State اللي الفريمورك بينادي ميثودزه بترتيب.


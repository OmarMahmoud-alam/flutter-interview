@@@ arch-01 | mid | clean-architecture
@@Q
Explain Clean Architecture in a Flutter app. What are its layers?
@@QAR
اشرح الـ Clean Architecture في تطبيق Flutter. ايه هي الـ layers بتاعتها؟
@@A
Clean Architecture separates code by responsibility, with dependencies pointing **inwards** toward business rules:

- **Presentation** — widgets + state holders (Cubit/Bloc/Notifier). Knows about the domain.
- **Domain** — pure Dart: **entities**, **use cases**, and **repository interfaces**. No Flutter, no JSON, no HTTP. The most stable layer.
- **Data** — **models/DTOs**, **data sources** (remote API, local DB), and **repository implementations** that implement the domain interfaces.

Flow: `Widget → Cubit → UseCase → Repository (interface) ← RepositoryImpl → DataSource`. The domain doesn't depend on data — data depends on domain (Dependency Inversion).
@@AR
الـ Clean Architecture بتقسم الكود لطبقات والاعتماد بيروح للداخل ناحية الـ business. الـ Presentation فيها الويدجتس والـ cubits. الـ Domain دارت صافي: entities وuse cases وinterfaces للـ repositories من غير فلاتر ولا JSON. الـ Data فيها الـ models والـ data sources وتنفيذ الـ repositories. الـ data هي اللي بتعتمد على الـ domain مش العكس.
@@CODE
```text
lib/
  features/
    auth/
      data/
        datasources/auth_remote_data_source.dart
        models/user_model.dart
        repositories/auth_repository_impl.dart
      domain/
        entities/user.dart
        repositories/auth_repository.dart
        usecases/login.dart
      presentation/
        cubit/login_cubit.dart
        pages/login_page.dart
        widgets/login_form.dart
  core/
    network/  errors/  di/  theme/
```

@@@ arch-02 | mid | entity, model
@@Q
What is the difference between an Entity and a Model (DTO)?
@@QAR
ايه الفرق بين الـ Entity والـ Model (DTO)؟
@@A
- **Entity** (domain) — the business object your app reasons about. Pure Dart, no serialisation, shaped for business needs (`User(id, name, isPremium)`).
- **Model / DTO** (data) — mirrors the API/DB shape and knows how to (de)serialise: `fromJson`, `toJson`, field names like `full_name`.

The repository maps model → entity, so a backend rename only touches the data layer. Some teams let the model `extends` the entity to save code, but separate classes with a mapper keep the layers cleaner.
@@AR
الـ Entity هو الـ object بتاع البيزنس في الـ domain، دارت صافي ومن غير JSON. الـ Model أو DTO شكله زي الـ API وفيه fromJson وtoJson. الـ repository بيحوّل من model لـ entity، فلو الباك إند غيّر اسم فيلد هتعدل في الـ data بس.
@@CODE
```dart
// domain
class User {
  const User({required this.id, required this.name});
  final String id;
  final String name;
}

// data
class UserModel {
  UserModel({required this.id, required this.fullName});
  factory UserModel.fromJson(Map<String, dynamic> j) =>
      UserModel(id: j['id'] as String, fullName: j['full_name'] as String);
  final String id;
  final String fullName;

  User toEntity() => User(id: id, name: fullName);
}
```

@@@ arch-03 | mid | usecase
@@Q
What is a use case (interactor)? Isn't it just extra boilerplate?
@@QAR
يعني ايه use case (interactor)؟ مش ده مجرد boilerplate زيادة؟
@@A
A use case encapsulates **one business action** (`LoginUser`, `PlaceOrder`, `GetFeed`) and orchestrates repositories and rules. It keeps cubits thin and makes business logic reusable across screens and testable in pure Dart.

It *can* be boilerplate when it only forwards one repository call. Pragmatic teams add use cases when there's real logic (combining repositories, validation, rules) or keep them for consistency in large codebases — be ready to argue both sides.
@@AR
الـ use case بيمثل عملية بيزنس واحدة زي تسجيل الدخول أو عمل طلب، وبيجمع الـ repositories والقواعد. بيخلي الـ cubit خفيف والمنطق قابل لإعادة الاستخدام والتست. لو بينادي ميثود واحدة بس يبقى boilerplate، فيه فرق بتستخدمه بس لما يكون فيه منطق حقيقي.
@@CODE
```dart
class PlaceOrder {
  PlaceOrder(this._cart, this._orders, this._payments);
  final CartRepository _cart;
  final OrderRepository _orders;
  final PaymentRepository _payments;

  Future<Order> call() async {
    final items = await _cart.items();
    if (items.isEmpty) throw EmptyCartException();
    final order = await _orders.create(items);
    await _payments.charge(order.total);
    await _cart.clear();
    return order;
  }
}
```

@@@ arch-04 | mid | mvvm, mvc
@@Q
What are MVC and MVVM, how do they compare, and how does MVVM map to Flutter? What does the official Flutter architecture guide recommend?
@@QAR
يعني ايه MVC وMVVM، والفرق بينهم ايه، وإزاي الـ MVVM بيتطبق في Flutter؟ والـ architecture guide الرسمي بتاع Flutter بينصح بإيه؟
@@A
**MVC (Model–View–Controller)**: the **Model** holds data and business rules, the **View** shows it, the **Controller** receives input, updates the model and decides what the view shows. Simple and well known, but the controller usually knows the view directly, so they're tightly coupled and logic piles up there ("Massive View Controller" on iOS) — and it's hard to unit test.

**MVVM (Model–View–ViewModel)**: the **View** renders and forwards user actions; the **ViewModel** holds UI state and presentation logic, exposes **state** and **commands**, and has **no reference to the view**; the **Model** is data + business logic. The view observes the ViewModel and rebuilds itself. That one-way dependency (View → ViewModel → Repository) makes ViewModels easy to test and fits Flutter's reactive UI. (MVP sits in between: the Presenter talks to the View through an interface.)

**In Flutter:** View = widgets, ViewModel = `ChangeNotifier`/Cubit/Notifier, Model = repositories and services. The official app-architecture guide recommends exactly this: a **UI layer** (views + view models), a **data layer** (repositories as the source of truth + services wrapping APIs), and an optional **domain layer** (use cases) when logic is complex.
@@AR
في MVC الـ Model فيه الداتا، والـ View بيعرض، والـ Controller بياخد الـ input ويحدّث الـ model ويقول للـ view يعرض إيه. ميزته البساطة وعيبه إن الـ controller بيبقى مربوط بالـ view وبيكبر جداً وصعب يتعمله تست. في MVVM الـ ViewModel شايل حالة الشاشة والمنطق ومعندوش أي reference للـ view، والـ view بتسمع وتعمل rebuild، فالتست أسهل. في فلاتر الـ View ويدجتس والـ ViewModel هو ChangeNotifier أو Cubit، ودليل فلاتر الرسمي بيقترح UI layer وdata layer فيها repositories وservices، والـ domain layer اختيارية.
@@CODE
```dart
class CounterViewModel extends ChangeNotifier {
  CounterViewModel(this._repo);
  final CounterRepository _repo;

  int count = 0;

  Future<void> increment() async {
    count = await _repo.increment(count);
    notifyListeners(); // the view decides how to show it
  }
}

ListenableBuilder(
  listenable: viewModel,
  builder: (context, _) => Text('${viewModel.count}'),
);
```
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e

@@@ arch-05 | junior | folder-structure
@@Q
Feature-first vs layer-first folder structure — which do you prefer?
@@QAR
تقسيم الفولدرات feature-first ولا layer-first، تفضّل أنهي؟
@@A
- **Layer-first**: `lib/data`, `lib/domain`, `lib/presentation`, each containing every feature. Simple for small apps, but a single feature is scattered across folders.
- **Feature-first**: `lib/features/auth/{data,domain,presentation}`. Everything for a feature lives together, easier to navigate, scale, assign to teams and delete. Shared code goes into `core/` or `shared/`.

Most medium/large apps use feature-first.
@@AR
الـ layer-first تقسم بالطبقة فالفيتشر الواحدة متفرقة في كذا فولدر، مناسبة للصغير. الـ feature-first كل فيتشر في فولدر فيه الطبقات بتاعتها، أسهل في التنقل والتوسع وتقسيم الشغل، والحاجات المشتركة في core. أغلب المشاريع الكبيرة بتستخدم feature-first.

@@@ arch-06 | mid | errors, either
@@Q
How do you handle errors across layers in Clean Architecture?
@@QAR
إزاي تتعامل مع الأخطاء بين الـ layers في الـ Clean Architecture؟
@@A
- **Data layer** catches low-level exceptions (`DioException`, `SocketException`, `FormatException`) and converts them to app-specific **failures** or exceptions.
- **Domain/repository** returns a result type — `Either<Failure, T>` (fpdart/dartz) or a Dart 3 `sealed class Result<T>` — so errors are explicit in the type.
- **Presentation** maps failures to user messages (localised) and UI states.

This prevents raw HTTP errors from leaking into the UI and forces callers to handle failure.
@@AR
الـ data layer بتمسك الأخطاء الخام زي DioException وتحولها لـ Failure بتاعة التطبيق. الـ repository بيرجع Result أو Either فالخطأ يبقى واضح في النوع. والـ presentation تحول الـ Failure لرسالة للمستخدم. كده مفيش error خام بيوصل للـ UI.
@@CODE
```dart
sealed class Result<T> {
  const Result();
}
class Ok<T> extends Result<T> { const Ok(this.value); final T value; }
class Err<T> extends Result<T> { const Err(this.failure); final Failure failure; }

sealed class Failure { const Failure(); }
class NetworkFailure extends Failure { const NetworkFailure(); }
class ServerFailure extends Failure { const ServerFailure(this.code); final int code; }

class ProductRepositoryImpl implements ProductRepository {
  ProductRepositoryImpl(this._api);
  final ProductApi _api;

  @override
  Future<Result<List<Product>>> getProducts() async {
    try {
      return Ok(await _api.fetchProducts());
    } on DioException catch (e) {
      if (e.type == DioExceptionType.connectionError) return const Err(NetworkFailure());
      return Err(ServerFailure(e.response?.statusCode ?? 0));
    }
  }
}
```

@@@ arch-07 | mid | di, service-locator
@@Q
How do you set up dependency injection in a Flutter app? What is a Service Locator, and how does it compare to constructor injection?
@@QAR
إزاي تعمل dependency injection في تطبيق Flutter؟ يعني ايه Service Locator، ويفرق ايه عن الـ constructor injection؟
@@A
Common approaches:
- **get_it** (service locator) + optional **injectable** for code generation — register singletons/factories at startup.
- **Riverpod** providers act as DI.
- **Provider/RepositoryProvider** (from flutter_bloc) inject through the tree.

Guidelines: register long-lived services (Dio, storage, repositories) as lazy singletons, and cubits/blocs as **factories** (a fresh instance per screen). Keep registration in one place (the composition root).

**Service Locator vs constructor injection:** a Service Locator is a global registry that code asks for a dependency (`getIt<AuthRepository>()`); constructor injection passes dependencies in explicitly. The locator is convenient and avoids passing objects through many layers, but dependencies become hidden. Good compromise: use `get_it` only at the composition root (where cubits/blocs are created) and constructor injection everywhere else, so classes stay testable without the locator.
@@AR
أشهر طرق: get_it مع injectable، أو Riverpod، أو RepositoryProvider. سجّل الحاجات اللي بتعيش طول التطبيق زي Dio والـ repositories كـ lazySingleton، والـ cubits كـ factory عشان كل شاشة تاخد نسخة جديدة، وخلي التسجيل في مكان واحد. الـ Service Locator سجل global بتطلب منه الحاجة، والـ constructor injection إنك تمرر الحاجات صريحة. الـ locator مريح بس بيخبي الاعتماديات، فالحل الوسط تستخدم get_it بس في المكان اللي بتعمل فيه الـ cubits، وجوه الكلاسات constructor injection.
@@CODE
```dart
final sl = GetIt.instance;

Future<void> initDi() async {
  final prefs = await SharedPreferences.getInstance();
  sl
    ..registerSingleton<SharedPreferences>(prefs)
    ..registerLazySingleton(() => Dio(BaseOptions(baseUrl: Env.apiUrl)))
    ..registerLazySingleton<AuthRemoteDataSource>(() => AuthRemoteDataSource(sl()))
    ..registerLazySingleton<AuthRepository>(() => AuthRepositoryImpl(sl()))
    ..registerLazySingleton(() => Login(sl()))
    ..registerFactory(() => LoginCubit(sl()));
}

// composition root only:
// BlocProvider(create: (_) => sl<LoginCubit>(), child: const LoginView());
```

@@@ arch-08 | senior | drawbacks
@@Q
What are the drawbacks of Clean Architecture in Flutter?
@@QAR
ايه عيوب الـ Clean Architecture في Flutter؟
@@A
- **Boilerplate**: entity + model + mapper + repository interface + impl + use case + cubit + state for a simple GET.
- **Slower start** for small apps/MVPs; over-engineering risk.
- **Indirection** makes the code harder for juniors to follow.
- Mapping costs and duplicated classes.

Mitigations: scale the architecture to the feature (skip use cases for trivial CRUD), use code generation (`freezed`, `json_serializable`, `injectable`), and use templates/bricks (`mason`).
@@AR
عيوبها: كود كتير جداً لحاجة بسيطة، وبطء في بداية المشاريع الصغيرة، وصعب على الجونيور يتتبع الكود. الحل إنك تكبر الـ architecture على قد الفيتشر، وتستخدم code generation زي freezed وinjectable، وقوالب زي mason.

@@@ arch-09 | mid | data-sources
@@Q
What is the role of remote and local data sources?
@@QAR
ايه دور الـ remote والـ local data sources؟
@@A
Data sources are the lowest layer and talk to **one** technology each:
- **Remote** — REST/GraphQL/Firebase calls; returns models, throws exceptions.
- **Local** — SQLite/Drift, Hive/Isar, SharedPreferences, secure storage.

The repository decides the **strategy**: cache-first, network-first, stale-while-revalidate, offline queue. Data sources stay dumb so they're easy to swap and mock.
@@AR
الـ data sources أوطى طبقة وكل واحدة بتكلم تقنية واحدة: remote للـ API وlocal للداتابيز أو SharedPreferences. الـ repository هو اللي بيقرر الاستراتيجية زي cache-first أو network-first، والـ data sources تفضل بسيطة وسهل تبدلها.

@@@ arch-10 | senior | modularization
@@Q
How would you modularise a large Flutter app worked on by several teams?
@@QAR
إزاي تقسّم تطبيق Flutter كبير لـ modules وفيه كذا فريق شغالين عليه؟
@@A
- Split into **local packages** (melos/pub workspaces): `core_ui` (design system), `core_network`, `core_analytics`, and `feature_*` packages.
- Features depend on core packages but **not on each other**; cross-feature navigation goes through a router contract or route names.
- Define public APIs with barrel files (`export`) and keep internals in `src/`.
- Benefits: clear ownership, faster isolated tests, enforced boundaries, reusable design system.
- Costs: dependency/version management, more setup.
@@AR
قسّم التطبيق لـ packages محلية بـ melos أو pub workspaces: core_ui للـ design system وcore_network وfeature packages. الفيتشرز تعتمد على الـ core بس مش على بعض، والتنقل بينهم عن طريق الراوتر. ده بيوضح مين مسؤول عن إيه وبيسرّع التستات، بس محتاج إدارة versions.
@@CODE
```yaml
# pubspec.yaml (root) — Dart pub workspaces
name: my_app_workspace
environment:
  sdk: ^3.6.0
workspace:
  - app
  - packages/core_ui
  - packages/core_network
  - packages/feature_auth
  - packages/feature_orders
```

@@@ arch-11 | mid | environments, flavors, firebase
@@Q
How do you manage environments/flavors (dev, staging, prod), including separate Firebase projects for each?
@@QAR
إزاي تدير الـ environments أو الـ flavors (dev وstaging وprod)، ومعاها مشروع Firebase منفصل لكل واحد؟
@@A
- **Flavors** (Android product flavors / iOS schemes) for different app IDs, names, icons and native config files.
- Pass config with `--dart-define` or `--dart-define-from-file=env/dev.json` and read it with `String.fromEnvironment`.
- Optionally separate entry points (`main_dev.dart`, `main_prod.dart`).
- Never commit production secrets; API keys shipped in an app are not secret anyway — protect them server-side.

**Firebase per environment:** create one Firebase project per environment so test data, analytics and crashes never mix with production. Run `flutterfire configure` once per environment with a different output file (`--out=lib/firebase_options_dev.dart`) and bundle ID (`com.app.dev`), then pick the options at startup from the flavor.
@@AR
استخدم flavors في أندرويد وschemes في iOS عشان app id واسم وأيقونة مختلفين لكل بيئة، ومرر الإعدادات بـ dart-define-from-file، وممكن تعمل main منفصل لكل بيئة. ماترفعش أسرار الـ production، وأي key جوه التطبيق مش سر أصلاً. وفي Firebase اعمل مشروع لكل بيئة عشان الداتا والكراشات متختلطش، وشغّل flutterfire configure لكل بيئة بملف وbundle ID مختلف، واختار الإعدادات في البداية حسب الـ flavor.
@@CODE
```dart
// flutter run --flavor dev -t lib/main_dev.dart --dart-define-from-file=env/dev.json
import 'firebase_options_dev.dart' as dev;

class Env {
  static const apiUrl = String.fromEnvironment('API_URL');
  static const isProd = bool.fromEnvironment('IS_PROD');
}

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(options: dev.DefaultFirebaseOptions.currentPlatform);
  runApp(const App(flavor: Flavor.dev));
}
```
@@SOURCE
- dev.to — Flutter Interview Questions Part 8 (Firebase) | https://dev.to/anurag_dev/flutter-interview-questions-part-8-firebase-backend-services-1lck

@@@ arch-12 | junior | lints, code-quality
@@Q
What is `analysis_options.yaml`? How do you enforce lint rules across a whole team?
@@QAR
يعني ايه `analysis_options.yaml`؟ وإزاي تفرض الـ lint rules على الفريق كله؟
@@A
`analysis_options.yaml` (in the project root) configures the Dart analyzer that powers IDE warnings and `flutter analyze`:
- **`include:`** a ready-made rule set: `package:flutter_lints/flutter.yaml` (the default in new projects), or stricter sets like `very_good_analysis` or `lints/recommended.yaml`.
- **`linter: rules:`** turn individual rules on or off (`prefer_single_quotes`, `require_trailing_commas`, `avoid_print`...).
- **`analyzer: errors:`** change severity, e.g. make `missing_required_param` an error or ignore a rule.
- **`analyzer: exclude:`** skip generated files (`**/*.g.dart`, `**/*.freezed.dart`).

To enforce it for the team:
- Run `flutter analyze` (and `dart format --set-exit-if-changed .`) in **CI**, so a PR with warnings fails.
- Use `dart fix --apply` to auto-fix many issues.
- For project-specific rules (e.g. "no direct `http` calls in the UI layer"), use analyzer plugins such as `custom_lint` (`riverpod_lint` is built on it).
- In a monorepo, share one config package that every package `include`s.
@@AR
الملف analysis_options.yaml بيظبط الـ analyzer اللي بيطلع التحذيرات في الـ IDE وفي flutter analyze. بتعمل include لمجموعة قواعد جاهزة زي flutter_lints أو very_good_analysis، وتشغّل أو تقفل قواعد معينة، وتستبعد الملفات المتولدة. وعشان الفريق كله يلتزم، شغّل flutter analyze في الـ CI عشان أي PR فيه تحذيرات يفشل.
@@CODE
```yaml
include: package:flutter_lints/flutter.yaml

analyzer:
  exclude:
    - "**/*.g.dart"
    - "**/*.freezed.dart"
  errors:
    missing_required_param: error
    todo: ignore

linter:
  rules:
    avoid_print: true
    prefer_single_quotes: true
    require_trailing_commas: true
```

@@@ arch-14 | mid | native, cross-platform, dart
@@Q
Why Flutter (and why did Flutter choose Dart)? When do you choose native development and when cross-platform?
@@QAR
ليه Flutter (وليه Flutter اختار Dart)؟ امتى تختار native وامتى cross-platform؟
@@A
**Why Flutter** (give reasons tied to the product, not just "it's popular"):
- One codebase for Android, iOS (and web/desktop) → one team, one set of features and bugs.
- Flutter draws its own UI, so the design looks the same on every device, and custom designs are easy.
- AOT-compiled to native code, with the Impeller renderer → smooth performance for most apps.
- Fast development: hot reload, strong tooling (DevTools), a large package ecosystem.

**Why Dart:** **JIT** in development enables hot reload, **AOT** in release gives native machine code and fast startup (plus JS/Wasm for web); fast allocation and a generational GC handle the many short-lived widget objects cheaply; UI is written in the same language as logic (no XML/JSX); a single-threaded event loop + isolates means no locks in UI code; sound null safety and a familiar typed syntax; and Google owns both, so the language evolves with the framework.

**Choose native when:**
- The app depends heavily on platform features: AR, advanced camera/media pipelines, home-screen widgets, watch/CarPlay extensions, background processing.
- You need new OS APIs on day one, or the strict look and behaviour of each platform.
- App size or startup time is critical, or the team already has strong native developers for both platforms.
- It's a game, where a game engine is the better tool.

**Middle ground:** Flutter with platform channels/Pigeon for the native parts, or add-to-app to introduce Flutter gradually.

A good answer ends with the trade-off: cross-platform saves time and cost for most business apps; native wins when the platform itself is the product.
@@AR
اختار Flutter عشان كود واحد لـ Android وiOS، وتصميم ثابت على كل الأجهزة، وأداء كويس لأنه AOT ومعاه Impeller، وتطوير سريع بالـ hot reload. وFlutter اختار Dart لأنها JIT وقت التطوير فيبقى فيه hot reload وAOT في الـ release فالتطبيق native وسريع، والـ GC بيلمّ الـ objects الصغيرة بسهولة، والـ UI بيتكتب بنفس اللغة، وGoogle مسؤولة عن الاتنين. واختار native لو التطبيق معتمد جامد على مميزات المنصة زي AR أو widgets أو الساعة، أو محتاج APIs جديدة من أول يوم، أو الحجم مهم جداً، أو لو بتعمل لعبة. وفيه حل وسط: Flutter مع platform channels، أو add-to-app.
@@SOURCE
- Medium — My CRED Flutter Developer Interview Experience | https://medium.com/@gawadepooja729/my-cred-flutter-developer-interview-experience-off-campus-f9a56063626e
- Medium — Flutter interview questions and answers (KharagEdition) | https://codingwithtashi.medium.com/flutter-interview-question-and-answer-8cb71438eb61

@@@ arch-15 | mid | cross-platform, react-native, kmp
@@Q
Flutter vs React Native vs Kotlin Multiplatform: what are the differences?
@@QAR
Flutter ولا React Native ولا Kotlin Multiplatform: ايه الفروق بينهم؟
@@A
| | Flutter | React Native | Kotlin Multiplatform (KMP) |
|---|---|---|---|
| Language | Dart | JavaScript/TypeScript (React) | Kotlin |
| UI | Draws its own UI (Impeller) | Uses real **native components** | Native UI per platform (SwiftUI/Compose), or shared UI with **Compose Multiplatform** |
| What is shared | UI + logic | UI + logic | Mainly **business logic** (networking, DB, models); UI optional |
| Look | Identical everywhere | Platform look by default | Fully native look |
| Good fit | Custom-designed apps, one team for all platforms | Teams with web/React skills, sharing code with a web app | Existing native apps, teams with Android/Kotlin skills, gradual adoption |

Key points to mention:
- **React Native**'s New Architecture (JSI, Fabric, TurboModules, Hermes) removed the old asynchronous bridge, so native calls are faster than before.
- **KMP** lets you share logic without changing how the UI is built, so it's easy to add to an existing native app module by module.
- **Flutter** gives the most consistent UI and one codebase for everything, but its UI doesn't use platform components, and native integration goes through channels/FFI.

The right choice depends on the team's skills, how native the UI must feel, and whether there's an existing app.
@@AR
الـ Flutter بيرسم الـ UI بنفسه بـ Dart، فالشكل واحد على كل المنصات والكود كله مشترك. الـ React Native بيستخدم JavaScript وReact وبيعرض components نيتف حقيقية، ومناسب للفرق اللي عندها خبرة web. الـ KMP بيشارك الـ business logic بـ Kotlin والـ UI بيفضل native أو Compose Multiplatform، ومناسب لو عندك تطبيقات native موجودة. الاختيار بيعتمد على خبرة الفريق وشكل الـ UI المطلوب.
@@SOURCE
- Medium — Flutter interview questions and answers (KharagEdition) | https://codingwithtashi.medium.com/flutter-interview-question-and-answer-8cb71438eb61

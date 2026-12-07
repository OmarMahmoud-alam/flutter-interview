@@@ solid-01 | junior | overview
@@Q
What are the SOLID principles?
@@QAR
ايه هي مبادئ SOLID؟
@@A
Five design principles for maintainable object-oriented code (Robert C. Martin):

- **S — Single Responsibility**: a class should have one reason to change.
- **O — Open/Closed**: open for extension, closed for modification.
- **L — Liskov Substitution**: subtypes must be usable wherever their base type is expected without breaking behaviour.
- **I — Interface Segregation**: many small, client-specific interfaces beat one fat interface.
- **D — Dependency Inversion**: high-level code depends on abstractions, not on concrete low-level details.

Their goal is code that is easy to change, test and reason about.
@@AR
خمس مبادئ عشان الكود يبقى سهل تغيّره وتختبره: كل كلاس مسؤولية واحدة، تزود سلوك من غير ما تعدّل القديم، أي نوع فرعي يحل محل الأب من غير ما يبوّظ حاجة، interfaces صغيرة متخصصة، والكود المهم يعتمد على abstractions مش على تنفيذ معين.
@@FOLLOW
- Which principle do you find most useful in Flutter apps, and why?
- Can following SOLID too strictly hurt a project?

@@@ solid-02 | junior | srp, widgets
@@Q
Explain the Single Responsibility Principle with a Flutter example. How does it apply to widgets themselves?
@@QAR
اشرح الـ Single Responsibility Principle بمثال من Flutter. وإزاي بيتطبق على الـ widgets نفسها؟
@@A
A class should have **one reason to change**. A common violation is a widget/state class that fetches data with `http`, parses JSON, holds business rules **and** builds UI. Any change to the API, the rules or the design touches the same file.

Split it: a **data source** talks to the API, a **repository** maps data, a **cubit/view model** holds presentation logic, and the **widget** only renders state.

**For widgets:** a 600-line `build` mixes layout, styling and logic. Extract **widget classes** (not helper methods) for each meaningful piece — header, list item, form section. Each has one visual responsibility, can be `const`, rebuilds independently, and can be tested and reused. Formatting, validation and decisions belong in a cubit/view model or a pure function.
@@AR
كل كلاس يكون له سبب واحد بس يخليك تعدّله. الغلط المشهور إن الشاشة نفسها تنادي الـ API وتعمل parse وفيها الـ business logic وكمان الـ UI. الحل تقسّمهم: data source للـ API، repository، cubit للمنطق، والويدجت يعرض بس. ونفس الكلام على الويدجتس: لو الـ build بتاعك 600 سطر قسّمه لويدجتس منفصلة (كلاسات مش helper methods)، كل واحدة مسؤولة عن حاجة واحدة وتقدر تبقى const وتعمل rebuild لوحدها.
@@CODE
```dart
// ❌ One class with many reasons to change
class ProfilePageState extends State<ProfilePage> {
  Future<void> load() async {
    final res = await http.get(Uri.parse('https://api.x.com/me'));
    final json = jsonDecode(res.body);
    setState(() => name = json['name']);
  }
  // + build() ...
}

// ✅ Each class has one job
class ProfileRepository {
  ProfileRepository(this._api);
  final ProfileApi _api;
  Future<Profile> getMe() async => Profile.fromJson(await _api.fetchMe());
}

class ProfileCubit extends Cubit<ProfileState> {
  ProfileCubit(this._repo) : super(const ProfileState());
  final ProfileRepository _repo;
  Future<void> load() async => emit(ProfileState(profile: await _repo.getMe()));
}

// ✅ Small widget classes, one visual job each
class OrderPage extends StatelessWidget {
  const OrderPage({super.key});
  @override
  Widget build(BuildContext context) => const Column(
        children: [OrderHeader(), Expanded(child: OrderItemsList()), CheckoutBar()],
      );
}
```

@@@ solid-03 | mid | ocp
@@Q
Explain the Open/Closed Principle. How would you apply it to payment methods in an app?
@@QAR
اشرح الـ Open/Closed Principle. وإزاي تطبقه على طرق الدفع في تطبيق؟
@@A
Software entities should be **open for extension, closed for modification**: adding a new behaviour should mean adding new code, not editing tested code.

A `switch` on a payment type inside `checkout()` must be edited for every new method. Instead define a `PaymentMethod` abstraction; each method is a new class. `checkout()` never changes when you add Apple Pay.
@@AR
يعني لما تضيف سلوك جديد تكتب كود جديد مش تعدّل في كود شغال ومتختبر. بدل switch على نوع الدفع جوه checkout، اعمل abstraction اسمه PaymentMethod وكل طريقة دفع كلاس جديد، فلما تضيف Apple Pay مش هتلمس checkout.
@@CODE
```dart
abstract interface class PaymentMethod {
  Future<void> pay(double amount);
}

class CardPayment implements PaymentMethod {
  @override
  Future<void> pay(double amount) async { /* card SDK */ }
}

class WalletPayment implements PaymentMethod {
  @override
  Future<void> pay(double amount) async { /* wallet SDK */ }
}

class CheckoutService {
  Future<void> checkout(PaymentMethod method, double total) =>
      method.pay(total); // never changes when a new method is added
}
```

@@@ solid-04 | mid | lsp
@@Q
Explain the Liskov Substitution Principle. Give an example of a violation.
@@QAR
اشرح الـ Liskov Substitution Principle. اديني مثال على كسره.
@@A
If `S` is a subtype of `T`, any code using a `T` must keep working correctly when given an `S` — no stronger preconditions, no weaker guarantees, no surprise exceptions.

Classic violation: `Square extends Rectangle`. Setting the width of a square also changes its height, so code that sets width=5, height=4 and expects area 20 breaks. Another common one: a `ReadOnlyCache` that implements `Cache` but throws on `put()`.

Fix: model the hierarchy around behaviour (separate `Shape` types, or split `ReadableCache` and `WritableCache` interfaces).
@@AR
أي نوع فرعي لازم يشتغل مكان الأب من غير ما الكود يتفاجئ. المثال المشهور Square يورث من Rectangle: لو غيرت العرض الطول بيتغير معاه فالحسبة تبوظ. وكمان كلاس بيعمل implements لـ Cache ويرمي exception في put ده كسر للمبدأ.
@@CODE
```dart
// ❌ Violates LSP: callers of Cache don't expect put() to throw
abstract class Cache { String? get(String k); void put(String k, String v); }
class ReadOnlyCache implements Cache {
  @override String? get(String k) => null;
  @override void put(String k, String v) => throw UnsupportedError('read only');
}

// ✅ Split by capability
abstract interface class ReadableCache { String? get(String k); }
abstract interface class WritableCache implements ReadableCache {
  void put(String k, String v);
}
```

@@@ solid-05 | mid | isp
@@Q
Explain the Interface Segregation Principle with an example.
@@QAR
اشرح الـ Interface Segregation Principle بمثال.
@@A
Clients should not be forced to depend on methods they don't use. A fat `UserRepository` with `login`, `logout`, `updateAvatar`, `deleteAccount`, `fetchOrders` forces every implementation and every mock to implement everything.

Split into focused interfaces (`AuthRepository`, `ProfileRepository`, `OrdersRepository`). Classes can still implement several of them. Tests become simpler because a fake only implements what the test needs.
@@AR
متجبرش أي حد يعتمد على ميثودز مش بيستخدمها. بدل repository تخين فيه كل حاجة، قسّمه لـ AuthRepository وProfileRepository وغيرهم. الـ mocks في التست هتبقى أسهل بكتير لأنك هتنفذ اللي محتاجه بس.
@@CODE
```dart
abstract interface class AuthRepository {
  Future<void> login(String email, String password);
  Future<void> logout();
}

abstract interface class ProfileRepository {
  Future<void> updateAvatar(String path);
}

// One class may still implement both
class FirebaseUserRepository implements AuthRepository, ProfileRepository {
  @override Future<void> login(String e, String p) async {}
  @override Future<void> logout() async {}
  @override Future<void> updateAvatar(String path) async {}
}
```

@@@ solid-06 | mid | dip, di, testing
@@Q
Explain the Dependency Inversion Principle. How is it different from Dependency Injection, and how does following DIP make Flutter code easier to test?
@@QAR
اشرح الـ Dependency Inversion Principle. يفرق ايه عن الـ Dependency Injection، وإزاي الـ DIP بيسهّل الـ testing في Flutter؟
@@A
**DIP** (a principle): high-level modules (business logic) should not depend on low-level modules (HTTP, database); **both** should depend on abstractions, and the abstraction is owned by the high-level side.

**Dependency Injection** (a technique): an object receives its dependencies from outside (constructor, setter, a DI container like `get_it`) instead of creating them.

DI is a common way to *achieve* DIP, but you can inject a concrete class and still violate DIP. In Clean Architecture the domain layer declares `abstract interface class WeatherRepository`, and the data layer implements it — that's the inversion.

**Testing:** when a cubit depends on the abstraction instead of `FirebaseAuth`/`http` directly, a test passes a **fake** or **mock**. It runs fast, needs no network or Firebase setup, and can simulate errors or slow responses deterministically.
@@AR
الـ DIP مبدأ: الكود المهم ميعتمدش على تفاصيل زي HTTP أو داتابيز، الاتنين يعتمدوا على abstraction. الـ Dependency Injection تقنية: إنك تدّي الكلاس الحاجات اللي محتاجها من بره. الـ DI وسيلة لتطبيق الـ DIP بس ممكن تعمل inject لكلاس concrete وتفضل كاسر المبدأ. وفايدته في التست إنك تدّي الـ cubit نسخة fake أو mock، فالتست يبقى سريع ومش محتاج نت ولا Firebase وتقدر تجرب حالات الأخطاء بسهولة.
@@CODE
```dart
// domain layer owns the abstraction
abstract interface class WeatherRepository {
  Future<double> currentTemp(String city);
}

class GetWeather {                       // high-level use case
  GetWeather(this._repo);                // injected
  final WeatherRepository _repo;
  Future<double> call(String city) => _repo.currentTemp(city);
}

// data layer implements it
class HttpWeatherRepository implements WeatherRepository {
  @override
  Future<double> currentTemp(String city) async => 21.5;
}

// test: swap in a fake
class FakeWeatherRepository implements WeatherRepository {
  @override
  Future<double> currentTemp(String city) async => throw Exception('offline');
}

final getWeather = GetWeather(HttpWeatherRepository()); // composition root
```
@@FOLLOW
- What is a composition root?
- How does `get_it` differ from Provider for DI?

@@@ solid-07 | senior | tradeoffs
@@Q
How do you balance SOLID with deadlines and simplicity? When is SOLID overkill?
@@QAR
إزاي توازن بين SOLID والـ deadlines والبساطة؟ وامتى SOLID يبقى زيادة عن اللزوم؟
@@A
SOLID is a tool to reduce the cost of change, not a goal. Applying every principle everywhere creates indirection: interfaces with one implementation, use cases that only forward a call, five files for a simple screen.

A pragmatic approach:
- Add an abstraction when there's a **real reason**: a second implementation, a test seam, or an unstable dependency (network, SDK, platform).
- Keep small features simple; refactor towards SOLID when a class starts changing for multiple reasons (follow the pain).
- Agree on team conventions so structure stays consistent.

Good interview answer: show you know the principles *and* their costs (YAGNI, KISS).
@@AR
الـ SOLID وسيلة مش هدف. لو طبقته في كل حتة هتلاقي interfaces ليها تنفيذ واحد وuse cases بتنادي ميثود وخلاص. الصح إنك تضيف abstraction لما يكون فيه سبب حقيقي زي تنفيذ تاني أو محتاج تعمل mock أو dependency مش مستقرة، وتعمل refactor لما الكلاس يبدأ يتغير لأكتر من سبب. اذكر YAGNI وKISS في الإجابة.

@@@ solid-09 | senior | ocp, dart3
@@Q
Does using a `sealed` class with an exhaustive `switch` violate the Open/Closed Principle?
@@QAR
هل استخدام `sealed` class مع `switch` بيغطي كل الحالات بيكسر الـ Open/Closed Principle؟
@@A
It's a trade-off, the classic **expression problem**:

- **Sealed + switch** (closed set of types): adding a new *operation* is easy (write a new function with a switch); adding a new *type* forces you to update every switch — but the compiler finds them all for you.
- **Interface + polymorphism** (open set of types): adding a new *type* is easy; adding a new *operation* means editing every class.

Sealed classes fit closed domains like `Result`, UI states (`Loading/Loaded/Error`) or events. Use open interfaces for plug-in style extension points (payment methods, analytics providers).
@@AR
ده trade-off اسمه expression problem. الـ sealed مع switch مناسب لما مجموعة الأنواع مقفولة زي حالات الشاشة Loading/Loaded/Error، وإضافة نوع جديد هتخليك تعدّل كل switch بس الكومبايلر هيدلك عليهم. الـ interface مناسب لما الأنواع مفتوحة زي طرق الدفع.


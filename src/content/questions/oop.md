@@@ oop-01 | junior | pillars, basics
@@Q
What are the four pillars of OOP? Explain each with a Dart example.
@@QAR
ايه هي الـ four pillars بتاعة الـ OOP؟ اشرح كل واحدة بمثال في Dart.
@@A
- **Encapsulation** — keep data and the code that changes it together, and hide internal state behind a public API. In Dart, privacy is per *library*: a name starting with `_` is private to its file.
- **Abstraction** — expose *what* an object does, not *how*. Abstract classes and interfaces describe a contract.
- **Inheritance** — a class reuses and specialises another class with `extends`.
- **Polymorphism** — code written against a base type works with any subtype; the right override runs at runtime.
@@AR
الأربع أعمدة: الـ Encapsulation إنك تخبي البيانات جوه الكلاس وتطلع API بس، الـ Abstraction إنك تقول الحاجة بتعمل إيه مش بتتعمل إزاي، الـ Inheritance إن كلاس ياخد من كلاس تاني، والـ Polymorphism إن نفس الكود يشتغل مع أي نوع فرعي وكل واحد ينفذ بطريقته. خلي بالك إن الـ private في Dart على مستوى الملف مش الكلاس.
@@CODE
```dart
abstract class Shape {            // abstraction
  double get area;
}

class Circle extends Shape {      // inheritance
  Circle(this._r);
  final double _r;                // encapsulation (private to the file)
  @override
  double get area => 3.14159 * _r * _r;
}

class Square extends Shape {
  Square(this.side);
  final double side;
  @override
  double get area => side * side;
}

void printAreas(List<Shape> shapes) {
  for (final s in shapes) print(s.area); // polymorphism
}
```
@@FOLLOW
- Why is privacy in Dart library-level and not class-level?
- Can you have polymorphism without inheritance?

@@@ oop-02 | junior | abstract, interface, mixins
@@Q
What is the difference between `extends`, `implements` and `with` in Dart? And abstract class vs interface — how does Dart handle interfaces?
@@QAR
ايه الفرق بين `extends` و`implements` و`with` في Dart؟ وabstract class ولا interface، وDart بتتعامل مع الـ interfaces إزاي؟
@@A
- `extends` — single inheritance. You get the parent's implementation and can override it. Only one superclass.
- `implements` — every class is also an implicit interface. Implementing it means you must provide **all** members yourself; nothing is inherited. You can implement many.
- `with` — applies one or more **mixins**, copying their members into the class. Used to share behaviour across unrelated classes.

**Abstract class vs interface:** an **abstract class** can't be instantiated and may contain both abstract members and real code. An **interface** is only a contract. Dart has no Java-style `interface` keyword: **every class defines an implicit interface**. Dart 3 class modifiers:
- `abstract interface class` — a pure contract: can be implemented, not extended outside its library.
- `interface class` — can be instantiated and implemented, but not extended outside its library.

Use an abstract class to share default code; use an interface when callers should depend only on the contract (e.g. a repository).
@@AR
الـ extends بتورث التنفيذ من أب واحد بس. الـ implements بتاخد العقد بس ولازم تكتب كل حاجة بنفسك، وتقدر تعمل implements لأكتر من كلاس. الـ with بتحط mixin جوه الكلاس عشان تشارك سلوك بين كلاسات ملهاش علاقة ببعض. الـ abstract class ممكن يكون فيها كود جاهز ومينفعش تعمل منها object، والـ interface عقد بس. في Dart أي كلاس هو interface ضمني، ومن Dart 3 تقدر تكتب abstract interface class عشان تعمل عقد صافي زي الـ repository.
@@CODE
```dart
class Animal {
  void breathe() => print('breathing');
}

mixin Swimmer {
  void swim() => print('swimming');
}

abstract interface class Pet {
  String get name;
}

class Dog extends Animal with Swimmer implements Pet {
  @override
  String get name => 'Rex';
}

abstract interface class AuthRepository {
  Future<String> login(String email, String password);
}
```
@@FOLLOW
- What happens if two mixins define the same method?
- What does `abstract interface class` add in Dart 3?

@@@ oop-03 | mid | mixins
@@Q
What is a mixin and when would you use it instead of inheritance?
@@QAR
يعني ايه mixin، وامتى تستخدمه بدل الـ inheritance؟
@@A
A mixin is a reusable set of members that can be applied to a class with `with`. It solves the "I need this behaviour in several classes that don't share a parent" problem without multiple inheritance.

Use a mixin when the behaviour is a **capability** (logging, validation, `TickerProviderStateMixin`) rather than an "is-a" relationship. Restrict where it can be used with `on`:

Mixins are applied in order — the last one wins when names clash (linearisation).
@@AR
الـ mixin حتة كود بتلزقها في أي كلاس بـ with. بتستخدمه لما يكون عندك قدرة (زي logging أو animation ticker) محتاجها في كذا كلاس مش من نفس العيلة. بـ on تقدر تقول الـ mixin ده يتحط بس على نوع معين، ولو اتنين فيهم نفس الميثود اللي آخر واحد هو اللي بيكسب.
@@CODE
```dart
mixin Logger {
  void log(String msg) => print('[${runtimeType}] $msg');
}

// Only classes that extend State can use this mixin.
mixin AutoDisposeLogger<T extends StatefulWidget> on State<T> {
  @override
  void dispose() {
    print('disposing $runtimeType');
    super.dispose();
  }
}

class AuthService with Logger {
  void login() => log('login called');
}
```
@@FOLLOW
- How does `TickerProviderStateMixin` work?
- What is a `mixin class`?

@@@ oop-05 | mid | polymorphism, overriding, overloading
@@Q
Explain polymorphism. What is the difference between method overriding and overloading (runtime vs compile-time polymorphism), and which does Dart support?
@@QAR
اشرح الـ polymorphism. ايه الفرق بين الـ method overriding والـ overloading (runtime ولا compile-time polymorphism)، وDart بتدعم أنهي؟
@@A
Polymorphism means one interface, many implementations.

- **Runtime (subtype) polymorphism — overriding**: a **subclass** gives a new implementation of an inherited method with the **same name and a compatible signature**. A `Shape` variable holding a `Circle` calls `Circle.area`, decided at **runtime**. In Dart: `@override`, and `super.method()` calls the parent's version.
- **Compile-time (ad-hoc) polymorphism — overloading**: several methods in the **same class** with the same name but different parameter lists. **Dart does not support method overloading** (it's a compile error). Use optional/named parameters, **named constructors** (`User.fromJson()`), generics, or a wider type with `is`/pattern matching.
- **Parametric polymorphism** — generics (`List<T>`), supported.

Exception: Dart **does** allow **operator overloading** (`+`, `==`, `[]` via the `operator` keyword).

| | Overriding | Overloading |
|---|---|---|
| Where | Subclass vs superclass | Same class |
| Signature | Same (compatible) | Different parameters |
| Resolved | Runtime | Compile time |
| In Dart | ✅ `@override` | ❌ (use optional/named params) |
@@AR
الـ Polymorphism يعني واجهة واحدة وتنفيذات كتير. الـ Overriding إن الكلاس الابن يكتب تنفيذ جديد لميثود ورثها بنفس الشكل، وأنهي نسخة تشتغل بيتحدد وقت التشغيل، وبنحط @override وممكن ننادي نسخة الأب بـ super. الـ Overloading إن يبقى فيه كذا ميثود بنفس الاسم في نفس الكلاس بباراميترز مختلفة وبيتحدد وقت الكومبايل، وDart مفيهاش ده، وبدله بنستخدم optional وnamed parameters وnamed constructors والـ generics. الاستثناء إن Dart بتسمح بـ operator overloading زي + و ==.
@@CODE
```dart
class Animal {
  String sound() => '...';
}

class Dog extends Animal {
  @override // runtime dispatch
  String sound() => 'Woof (${super.sound()})';
}

// No overloading — one method with optional/named params instead.
String greet(String name, {String? title}) =>
    title == null ? 'Hi $name' : 'Hi $title $name';

// Parametric polymorphism
T firstOrDefault<T>(List<T> items, T fallback) =>
    items.isEmpty ? fallback : items.first;

class Vector {
  const Vector(this.x, this.y);
  final double x, y;
  Vector operator +(Vector o) => Vector(x + o.x, y + o.y); // operator overloading ✅
}

void main() {
  Animal a = Dog();
  print(a.sound()); // Woof (...)
}
```
@@FOLLOW
- What does the `@override` annotation actually do if Dart would override without it?
- How would you design a `Point` class that can be created from coordinates, a list, or JSON without overloading?
- Can you override a field or a getter in Dart?

@@@ oop-06 | mid | composition
@@Q
What does "composition over inheritance" mean? Why is Flutter built around it?
@@QAR
يعني ايه "composition over inheritance"؟ وليه Flutter مبني عليها؟
@@A
Prefer building objects by **combining** smaller objects (has-a) instead of creating deep class hierarchies (is-a). Inheritance couples a subclass tightly to its parent's internals ("fragile base class"); composition lets you swap parts freely.

Flutter is the textbook example: you don't subclass `Container` to make a padded red box — you **compose** `Padding`, `DecoratedBox`, `Align`, etc. Widgets are small, single-purpose and nest. You almost never extend a concrete widget; you extend `StatelessWidget`/`StatefulWidget` and compose.
@@AR
يعني ابني الحاجة من حتت صغيرة مركّبة جوه بعض بدل ما تعمل وراثة طويلة. فلاتر كلها كده: مش بتورث من Container، بتركّب Padding جوه DecoratedBox جوه Align. الوراثة بتربطك بتفاصيل الأب، والتركيب بيخليك تبدّل أي حتة بسهولة.
@@CODE
```dart
// Composition: a reusable widget built from smaller widgets
class PrimaryCard extends StatelessWidget {
  const PrimaryCard({super.key, required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(8),
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(12),
        ),
        child: Padding(padding: const EdgeInsets.all(16), child: child),
      ),
    );
  }
}
```

@@@ oop-07 | senior | dart3, modifiers
@@Q
Explain Dart 3 class modifiers: `base`, `interface`, `final`, `sealed`, `mixin class`.
@@QAR
اشرح الـ class modifiers في Dart 3: `base` و`interface` و`final` و`sealed` و`mixin class`.
@@A
They control what code **outside the declaring library** may do with a class:

| Modifier | Construct? | Extend outside? | Implement outside? |
|---|---|---|---|
| (none) | ✅ | ✅ | ✅ |
| `base` | ✅ | ✅ | ❌ |
| `interface` | ✅ | ❌ | ✅ |
| `final` | ✅ | ❌ | ❌ |
| `sealed` | ❌ (implicitly abstract) | ❌ | ❌ |

`sealed` also tells the compiler the full list of subtypes, so `switch` over it is **exhaustive**. `mixin class` can be used both as a class and as a mixin.
@@AR
الـ modifiers دي بتتحكم في اللي بره الملف (الـ library) يقدر يعمل إيه بالكلاس. base يعني ينفع تورث بس متعملش implements، interface العكس، final ممنوع الاتنين، وsealed كمان abstract والكومبايلر يعرف كل الأنواع الفرعية فالـ switch يبقى exhaustive.
@@CODE
```dart
sealed class Result<T> {}
class Success<T> extends Result<T> { Success(this.data); final T data; }
class Failure<T> extends Result<T> { Failure(this.error); final Object error; }

String describe(Result<int> r) => switch (r) {
  Success(:final data) => 'got $data',
  Failure(:final error) => 'failed: $error',
  // no default needed — the compiler knows all subtypes
};
```
@@FOLLOW
- Why would a package author mark a class `base`?

@@@ oop-08 | junior | constructors
@@Q
What kinds of constructors does Dart have?
@@QAR
ايه أنواع الـ constructors في Dart؟
@@A
- **Generative** — `Point(this.x, this.y);`
- **Named** — `Point.origin() : x = 0, y = 0;` (Dart has no overloading, so named constructors fill that role)
- **Initializer list** — runs before the body, used for `final` fields and asserts.
- **Redirecting** — `Point.zero() : this(0, 0);`
- **const** — all fields `final`; instances can be canonicalised at compile time.
- **factory** — may return an existing instance or a subtype; doesn't have to create a new object (used for caching, singletons, `fromJson`).
@@AR
عندك constructor عادي، وnamed constructors بدل الـ overloading، وinitializer list بتشتغل قبل الـ body، وredirecting بيحوّل لـ constructor تاني، وconst لو كل الفيلدز final، وfactory اللي ممكن يرجع object موجود أو نوع فرعي زي fromJson والـ singleton.
@@CODE
```dart
class Point {
  const Point(this.x, this.y);
  const Point.origin() : this(0, 0);          // redirecting
  Point.fromList(List<double> l)
      : assert(l.length == 2),
        x = l[0],
        y = l[1];                              // initializer list

  factory Point.fromJson(Map<String, dynamic> j) =>
      Point((j['x'] as num).toDouble(), (j['y'] as num).toDouble());

  final double x, y;
}
```

@@@ oop-10 | mid | immutability
@@Q
Why prefer immutable objects? How do you "update" an immutable object?
@@QAR
ليه تفضّل الـ immutable objects؟ وإزاي "تعدّل" immutable object؟
@@A
Immutable objects can't change after creation, so they're safe to share, easy to compare, and make state changes explicit — every change produces a **new** object, which is exactly what reactive state management needs to detect a change.

You update with a `copyWith` method that returns a new instance with some fields replaced (hand-written or generated by `freezed`).
@@AR
الـ object الـ immutable مبيتغيرش بعد ما يتعمل، فآمن تشاركه وسهل تقارنه، وأي تغيير بيطلع object جديد وده اللي الـ state management محتاجه عشان يحس بالتغيير. التحديث بيتم بـ copyWith.
@@CODE
```dart
class UserState {
  const UserState({this.name = '', this.isLoading = false});
  final String name;
  final bool isLoading;

  UserState copyWith({String? name, bool? isLoading}) => UserState(
        name: name ?? this.name,
        isLoading: isLoading ?? this.isLoading,
      );
}

// emit(state.copyWith(isLoading: true));
```
@@FOLLOW
- How would `copyWith` set a nullable field back to `null`?

@@@ oop-11 | junior | static
@@Q
What is the difference between static and instance members?
@@QAR
ايه الفرق بين الـ static والـ instance members؟
@@A
**Instance** members belong to each object; each object has its own copy of instance fields. **Static** members belong to the class itself — one copy shared by everyone, accessed as `ClassName.member`, and they can't access `this`.

Use static for constants, pure helper functions and factories' caches. Overusing static mutable state creates hidden global state that is hard to test.
@@AR
الـ instance members تبع كل object لوحده، والـ static تبع الكلاس نفسه ونسخة واحدة للكل وماتقدرش تستخدم this جواها. استخدم static للثوابت والدوال المساعدة، وابعد عن static متغيرة لأنها global state صعب تختبره.
@@CODE
```dart
class AppConfig {
  static const apiVersion = 'v2';   // shared constant
  static int _instances = 0;        // shared mutable (use carefully)

  AppConfig() { _instances++; }
  final createdAt = DateTime.now(); // per instance
}
```

@@@ oop-12 | mid | getters, encapsulation
@@Q
How do getters and setters support encapsulation in Dart?
@@QAR
إزاي الـ getters والـ setters بيساعدوا في الـ encapsulation في Dart؟
@@A
In Dart a public field already *is* a getter/setter pair, so you don't need Java-style `getX()` boilerplate. You introduce explicit getters/setters only when you need logic: validation, computed values, or read-only access to private state. Callers' code doesn't change when you switch from a field to a getter.
@@AR
في Dart الفيلد العام هو أصلاً getter و setter، فمش محتاج تكتب getX زي جافا. بتكتب getter أو setter بس لما يكون فيه منطق زي validation أو قيمة محسوبة أو تخلي حاجة read-only.
@@CODE
```dart
class BankAccount {
  double _balance = 0;

  double get balance => _balance;          // read-only outside

  set deposit(double amount) {
    if (amount <= 0) throw ArgumentError('amount must be positive');
    _balance += amount;
  }
}
```

@@@ oop-13 | senior | covariance
@@Q
What is the `covariant` keyword used for?
@@QAR
الـ keyword `covariant` بتتستخدم في ايه؟
@@A
Normally an override must accept the same parameter type (or a wider one) to stay type-safe. `covariant` lets an override **narrow** a parameter type, telling the compiler "I know this is safe; check it at runtime". Flutter uses it in places like `didUpdateWidget(covariant MyWidget oldWidget)` so you get the concrete widget type.
@@AR
عادةً لما تعمل override لازم الباراميتر يكون نفس النوع أو أوسع. الـ covariant بتسمحلك تضيّقه وتقول للكومبايلر أنا عارف ده آمن واتشيك وقت التشغيل. فلاتر بتستخدمها في didUpdateWidget عشان تاخد نوع الويدجت بتاعك على طول.
@@CODE
```dart
class Animal { void chase(Animal other) {} }
class Mouse extends Animal {}
class Cat extends Animal {
  @override
  void chase(covariant Mouse other) {} // narrowed parameter type
}
```


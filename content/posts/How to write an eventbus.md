---
title: 如何编写一个Java 事件巴士
category: 杂谈
---

> 阅读本文之时，笔者默认您（读者）具有一定的Java 基础。并且本文所采用的技术架构无法保证足够高的性能。

<p align="center">
    <img src="images/wtf.png" width=887 height=443>
</p>

如标题所言，本文章将会简单介绍一下如何使用 <a href="https://wikipedia.org/wiki/Java">Java</a> 中的 反射 来进行一个 <a href="https://zh.wikipedia.org/wiki/%E4%BA%8B%E4%BB%B6%E9%A9%85%E5%8B%95%E7%A8%8B%E5%BC%8F%E8%A8%AD%E8%A8%88">EventBus</a> 的编写。  
首先我们需要简单了解一下 Event 系统的架构。  
Event 系统，本质上就是一个事件触发广播器。举个例子， A 在游玩<a href="https://zh.wikipedia.org/wiki/%E4%B8%96%E7%95%8C%E8%AE%A1%E5%88%92_%E7%BC%A4%E7%BA%B7%E8%88%9E%E5%8F%B0%EF%BC%81_feat._%E5%88%9D%E9%9F%B3%E6%9C%AA%E6%9D%A5">《プロジェクトセカイ カラフルステージ！ feat. 初音ミク》</a>的时候在<a href="https://www.youtube.com/watch?v=TbakFPc4ZTw">《怪獣になりたい》</a>的 APPEND 38 铺面中取得了ALL PERFECT的成绩，并且将这件事情发送到了小团体当中。 B 在得知这个消息之后回复了一句"🐉🖊"。

假设此时小团体当中又加入了一位  C，而 C 在得知这件事情之后选择了将A 踢出<a href="https://zh.wikipedia.org/wiki/%E7%BE%A4%E7%BB%84">群聊</a>。那么对于 A 而言，他并不需要知道 B 和 C 会对这件事情做出什么反应，甚至不需要知道 B 和 C 的存在。他只需要将自己的成绩发送到群聊当中即可。  

那么在这里，Event为A取得了ALL PERFECT，接收者为 B 和 C ，接收者在接收到这件事件之后就可以对其做出对应的反应了。  

A 在发布自己取得了ALL PERFECT的时候，并不需要知道 B 和 C 的存在。

这也就是 EventBus 所能带来的好处之一 —— <a href="https://zh.wikipedia.org/wiki/%E8%84%AB%E9%89%A4">解耦</a>。

如果我们不使用 EventBus 的话，那么 A 可能需要在取得 ALL PERFECT 的时候手动调用 B 和 C 的方法。

```java
public void onAllPerfect() {
    b.sendMessage("🐉🖊");
    c.kick(a);
}
```

显而易见，这非常的不优雅。首先，A 需要持有 B 和 C 的实例。其次，假设此时又有一位 D 加入了这个小团体，并且决定在 A 取得 ALL PERFECT 的时候给 A 转账 50 元人民币，那么我们还需要对 A 的<a href="https://zh.wikipedia.org/wiki/%E8%AE%A1%E7%AE%97%E6%9C%BA%E4%BB%A3%E7%A0%81">代码</a>进行修改。

更何况，为什么 A 要主动调用一个将自己踢出群聊的方法？(笑)

而在引入了 EventBus 之后，A 只需要做以下事情。

```java
public void onAllPerfect() {
    eventBus.post(new AllPerfectEvent(this));
}
```

至于 B、C、D 想干什么，那就是他们自己的事情了。

## Event 的定义

首先我们需要定义一个 Event。在 Java 当中，我们可以使用一个空<a href="https://zh.wikipedia.org/wiki/%E6%8E%A5%E5%8F%A3_(Java)">接口</a>来标识一个<a href="https://zh.wikipedia.org/wiki/%E5%AF%B9%E8%B1%A1_(%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%A7%91%E5%AD%A6)">对象</a>是否为 Event。

```java
public interface Event {
}
```

随后我们便可以定义一个表示 A 取得 ALL PERFECT 的事件。

```java
public class AllPerfectEvent implements Event {
    private final Player player;

    public AllPerfectEvent(Player player) {
        this.player = player;
    }

    public Player getPlayer() {
        return player;
    }
}
```

如果您正在使用 Java 16 及以上版本，那么您也可以使用 Record 来简化上述代码。

```java
public record AllPerfectEvent(Player player) implements Event {
}
```

Event 本身并不需要关心自己被发布之后会发生什么事情。它只需要携带足够的<a href="https://zh.wikipedia.org/wiki/%E4%BF%A1%E6%81%AF">信息</a>，以供接收者使用即可。

## 如何接收一个 Event

在开始编写 EventBus 之前，我们不妨先思考一下，我们希望以一种怎样的方式去接收一个 Event。

至少对于笔者而言，笔者希望能够以以下方式来接收一个 Event。

```java
public class B {
    @Subscribe
    public void onAllPerfect(AllPerfectEvent event) {
        System.out.println("🐉🖊");
    }
}
```

```java
public class C {
    @Subscribe
    public void onAllPerfect(AllPerfectEvent event) {
        kick(event.getPlayer());
    }
}
```

我们先暂时忽略掉 `kick()` <a href="https://zh.wikipedia.org/wiki/%E6%96%B9%E6%B3%95_(%E9%9B%BB%E8%85%A6%E7%A7%91%E5%AD%B8)">方法</a>的具体实现，以及 C 是否具有群<a href="https://zh.wikipedia.org/wiki/%E7%AE%A1%E7%90%86%E5%91%98">管理员</a><a href="https://zh.wikipedia.org/wiki/%E6%9D%83%E9%99%90">权限</a>这一<a href="https://zh.wikipedia.org/wiki/%E9%97%AE%E9%A2%98">问题</a>。

在上述代码当中，我们使用了一个名为 `Subscribe` 的<a href="https://zh.wikipedia.org/wiki/%E6%B3%A8%E8%A7%A3">注解</a>来标识一个方法为事件监听方法，并且通过该方法所接收的参数类型来判断其所需要监听的事件类型。

那么，如何实现这一<a href="https://zh.wikipedia.org/wiki/%E5%8A%9F%E8%83%BD_(%E8%BB%9F%E9%AB%94%E5%B7%A5%E7%A8%8B)">功能</a>呢？

这就需要用到我们今天的主角了 —— <a href="https://www.oracle.com/technical-resources/articles/java/javareflection.html">反射</a>。

## Annotation

首先我们需要定义一个注解。

```java
@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
public @interface Subscribe {
}
```

在这里我们使用了两个元注解。

- `@Retention(RetentionPolicy.RUNTIME)` 表示该注解将会被保留至<a href="https://zh.wikipedia.org/wiki/%E5%9F%B7%E8%A1%8C%E6%9C%9F">运行时</a>，使得我们能够通过反射获取到该注解。
- `@Target(ElementType.METHOD)` 表示该注解仅能够被用于方法之上。

值得一提的是，注解本身并不会帮我们完成任何事情。即使您在一个方法上面写了 919178786767 个不同的注解，只要没有东西去处理这些注解，那么它们就不会凭空为您实现对应的<a href="https://zh.wikipedia.org/wiki/%E4%B8%9A%E5%8A%A1%E9%80%BB%E8%BE%91">业务逻辑</a>。

因此，我们需要自己去寻找这些被 `@Subscribe` 所标记的方法。

## Reflection

Java 为我们提供了一套能够在运行时获取类的相关信息以及操作对象的 API，即反射。

举个例子，假设我们现在拥有一个 B 的<a href="https://zh.wikipedia.org/wiki/%E5%AF%A6%E4%BE%8B">实例</a>。

```java
B b = new B();
```

我们可以通过 `getClass()` 方法获取到该实例所对应的 `Class` 对象。

```java
Class<?> clazz = b.getClass();
```

随后通过 `getDeclaredMethods()` 方法获取到该类所声明的所有方法（不包含<a href="https://zh.wikipedia.org/wiki/%E7%BB%A7%E6%89%BF">继承</a>而来的方法）。

```java
Method[] methods = clazz.getDeclaredMethods();
```

那么接下来的事情就非常简单了。我们只需要遍历这个<a href="https://zh.wikipedia.org/wiki/%E6%95%B0%E7%BB%84">数组</a>，并且判断其中的每一个方法是否具有 `@Subscribe` 注解即可。

```java
for (Method method : clazz.getDeclaredMethods()) {
    if (!method.isAnnotationPresent(Subscribe.class)) {
        continue;
    }
}
```

与此同时，我们还可以通过 `getParameterTypes()` 方法获取到该方法所接收的<a href="https://zh.wikipedia.org/wiki/%E5%8F%83%E6%95%B8_(%E7%A8%8B%E5%BC%8F%E8%A8%AD%E8%A8%88)">参数</a><a href="https://zh.wikipedia.org/wiki/%E8%B3%87%E6%96%99%E9%A1%9E%E5%9E%8B">类型</a>。

```java
Class<?>[] parameterTypes = method.getParameterTypes();
```

以及通过 `invoke()` 方法来调用该方法。

```java
method.invoke(b, new AllPerfectEvent(a));
```

当然，您还需要处理反射调用时可能抛出的<a href="https://zh.wikipedia.org/wiki/%E5%BC%82%E5%B8%B8%E5%A4%84%E7%90%86">异常</a>。

至此，我们已经解决了以下三个问题。

- 如何得知一个方法是否需要监听事件？
- 如何得知一个方法需要监听什么事件？
- 如何在事件发生的时候调用这个方法？

那么接下来，我们只需要想办法将这些东西存储起来即可。

## EventBus 的实现

我们先来思考一个问题。

假设这个小团体当中有 9178 个人，每个人都有 67 个方法。当 A 取得 ALL PERFECT 的时候，我们难道需要遍历这 9178 个人的共计 614926 个方法，逐个判断其是否需要接收这个事件吗？

很显然，我们的 <a href="https://zh.wikipedia.org/wiki/%E4%B8%AD%E5%A4%AE%E5%A4%84%E7%90%86%E5%99%A8">CPU</a> 并没有做错什么。  

因此，我们完全可以在一个对象被注册至 EventBus 的时候就完成上述操作，并且将其结果缓存起来。在事件被发布的时候，我们只需要根据事件的类型去寻找对应的监听方法即可。

那么，我们需要存储哪些东西呢？

回顾一下上文当中我们通过反射调用方法的代码。

```java
method.invoke(b, new AllPerfectEvent(a));
```

不难发现，除了 Event 本身之外，我们还需要一个 `Method` 对象以及该方法所对应的实例。

因此我们可以<a href="https://zh.wikipedia.org/wiki/%E5%AE%9A%E4%B9%89">定义</a>以下类。

```java
public class EventHandler {
    private final Object instance;
    private final Method method;

    public EventHandler(Object instance, Method method) {
        this.instance = instance;
        this.method = method;
    }

    public Object getInstance() {
        return instance;
    }

    public Method getMethod() {
        return method;
    }
}
```

接下来我们便可以开始编写我们的 EventBus 了。

```java
public class EventBus {
    private final Map<Class<? extends Event>, List<EventHandler>> handlers
            = new HashMap<>();
}
```

假设此时 B、C、D 均已经注册至 EventBus，并且 B 除了对 A 取得 ALL PERFECT 这件事情感兴趣之外，还对 A 取得 FULL COMBO 这件事情感兴趣。

那么我们的 Map 当中所存储的内容大致如下。

| Key | Value |
| --- | --- |
| AllPerfectEvent.class | [B.onAllPerfect, C.onAllPerfect, D.onAllPerfect] |
| FullComboEvent.class | [B.onFullCombo] |

这样一来，当 A 取得 FULL COMBO 的时候，我们就没有必要去询问 C 是否想要将 A 踢出群聊了。

### Register

接下来我们需要<a href="https://zh.wikipedia.org/wiki/%E5%AF%A6%E7%8F%BE">实现</a>一个用于注册事件监听器的方法。

```java
public void register(Object listener) {
    for (Method method : listener.getClass().getDeclaredMethods()) {
        if (!method.isAnnotationPresent(Subscribe.class)) {
            continue;
        }

        if (method.getParameterCount() != 1) {
            continue;
        }

        Class<?> type = method.getParameterTypes()[0];

        if (!Event.class.isAssignableFrom(type)) {
            continue;
        }

        Class<? extends Event> eventType = type.asSubclass(Event.class);

        method.setAccessible(true);

        handlers.computeIfAbsent(eventType, k -> new ArrayList<>())
                .add(new EventHandler(listener, method));
    }
}
```

我们来逐步<a href="https://zh.wikipedia.org/wiki/%E5%88%86%E6%9E%90">分析</a>一下上述代码。

```java
if (!method.isAnnotationPresent(Subscribe.class)) {
    continue;
}
```

这个我们在上文当中已经提到过了，跳过所有没有被 `@Subscribe` 所标记的方法。

```java
if (method.getParameterCount() != 1) {
    continue;
}
```

由于我们约定了一个事件监听方法仅能够接收一个参数，因此我们需要排除掉以下这种奇怪的东西。

```java
@Subscribe
public void onAllPerfect() {
    // ?
}

@Subscribe
public void onAllPerfect(AllPerfectEvent event, int money) {
    // ?
}
```

随后我们获取该方法的第一个参数的类型，并且判断其是否为 Event 或其子类型。

```java
Class<?> type = method.getParameterTypes()[0];

if (!Event.class.isAssignableFrom(type)) {
    continue;
}
```

这里的 `isAssignableFrom()` 可能有些反直觉。

举个例子。

```java
Event.class.isAssignableFrom(AllPerfectEvent.class); // true
AllPerfectEvent.class.isAssignableFrom(Event.class); // false
Event.class.isAssignableFrom(String.class); // false
```

您可以简单地将其<a href="https://zh.wikipedia.org/wiki/%E7%90%86%E8%A7%A3">理解</a>为，右边这个类型的实例能否被赋值给左边这个类型的变量。

随后我们便可以通过 `asSubclass()` 将 `Class<?>` 转换为我们所需要的 `Class<? extends Event>`。

```java
Class<? extends Event> eventType = type.asSubclass(Event.class);
```

再然后是一个非常有意思的东西。

```java
method.setAccessible(true);
```

正常情况下，假设 B 将自己的事件监听方法声明为了 `private`。

```java
@Subscribe
private void onAllPerfect(AllPerfectEvent event) {
    System.out.println("🐉🖊");
}
```

那么当我们尝试在 B 的外部通过反射调用该方法的时候，便得到一个 `IllegalAccessException`。

而通过调用 `setAccessible(true)`，我们便可以在<a href="https://zh.wikipedia.org/wiki/%E8%BF%90%E8%A1%8C%E6%97%B6%E7%B3%BB%E7%BB%9F">运行环境</a>允许的情况下跳过 Java 的访问权限检查。

至于您是否应该允许一个 `private` 方法被作为事件监听方法使用，这取决于您自己的<a href="https://zh.wikipedia.org/wiki/%E8%AE%BE%E8%AE%A1%E6%A8%A1%E5%BC%8F_(%E8%AE%A1%E7%AE%97%E6%9C%BA)">设计</a>。

~~毕竟 B 可能并不想让别人知道自己私底下在骂 A。~~

最后便是将我们的 EventHandler 存储至 Map 当中。

```java
handlers.computeIfAbsent(eventType, k -> new ArrayList<>())
        .add(new EventHandler(listener, method));
```

如果您没有使用过 `computeIfAbsent()` 的话，那么上述代码在这里可以近似理解为以下代码。

```java
if (!handlers.containsKey(eventType)) {
    handlers.put(eventType, new ArrayList<>());
}

handlers.get(eventType).add(new EventHandler(listener, method));
```

至此，我们便完成了事件监听器的注册。

### Unregister

有加入群聊的自然也就有退出群聊的。

假设某一天 B 终于受不了 A 每天在群聊当中发送自己的 ALL PERFECT 成绩，决定退出这个小团体并且卸载<a href="https://zh.wikipedia.org/wiki/%E4%B8%96%E7%95%8C%E8%AE%A1%E5%88%92_%E7%BC%A4%E7%BA%B7%E8%88%9E%E5%8F%B0%EF%BC%81_feat._%E5%88%9D%E9%9F%B3%E6%9C%AA%E6%9D%A5">《プロジェクトセカイ カラフルステージ！ feat. 初音ミク》</a>。

那么我们自然也就没有必要继续向 B 发送事件了。

```java
public void unregister(Object listener) {
    for (List<EventHandler> list : handlers.values()) {
        list.removeIf(handler -> handler.getInstance() == listener);
    }

    handlers.values().removeIf(List::isEmpty);
}
```

这里我们遍历了 Map 当中的所有列表，并且移除了所有实例与传入的 listener 相同的 EventHandler，随后将已经为空的列表一并移除。

细心的<a href="https://zh.wikipedia.org/wiki/%E9%96%B1%E8%81%BD%E4%BA%BA">读者</a>可能已经发现了，笔者在这里使用了 `==` 而非 `equals()`。

这是因为我们需要判断两个引用是否指向同一个对象。

假设此时群聊当中存在两个昵称、头像、个人简介完全相同的人，并且他们的 `equals()` 方法恰好也认为他们是相等的。

总不能一个人退群了，另一个人也被顺带踢出去吧？

除此之外，及时注销一个不再被使用的事件监听器也是非常有必要的。

由于我们的 EventHandler 当中持有一个指向 listener 的强引用，只要 EventBus 仍然可达，并且该 EventHandler 仍然被存储在 EventBus 当中，那么即使您在其他地方已经不再使用这个 listener，<a href="https://zh.wikipedia.org/wiki/%E5%9E%83%E5%9C%BE%E5%9B%9E%E6%94%B6_(%E8%A8%88%E7%AE%97%E6%A9%9F%E7%A7%91%E5%AD%B8)">GC</a> 也无法将其回收。

久而久之，您便有可能获得一个非常精美的 <a href="https://zh.wikipedia.org/wiki/%E5%86%85%E5%AD%98%E6%B3%84%E6%BC%8F">Memory Leak</a>。

### Post

终于，我们可以让 A 发布自己的成绩了。

```java
public void post(Event event) {
    List<EventHandler> list = handlers.get(event.getClass());

    if (list == null) {
        return;
    }

    for (EventHandler handler : new ArrayList<>(list)) {
        try {
            handler.getMethod().invoke(handler.getInstance(), event);
        } catch (IllegalAccessException | InvocationTargetException e) {
            e.printStackTrace();
        }
    }
}
```

相信在阅读完上文之后，您应该已经能够十分轻松地理解上述代码了。

首先我们通过 `event.getClass()` 获取到当前事件的实际类型，随后从 Map 当中获取对应的 EventHandler 列表，并且逐个调用其中所存储的方法。

如果没有任何人监听这个事件，那么我们直接 return 即可。

毕竟并不是所有人都在乎 A 今天又 AP 了什么东西。

不过这里有两个地方值得我们注意一下。

```java
for (EventHandler handler : new ArrayList<>(list))
```

为什么我们需要在这里额外创建一个 ArrayList？

假设 B 在接收到 A 取得 ALL PERFECT 这一事件之后，执行了以下代码。

```java
@Subscribe
public void onAllPerfect(AllPerfectEvent event) {
    System.out.println("🐉🖊");
    eventBus.unregister(this);
}
```

是的，B 骂完就跑了。

如果我们直接遍历原有的 ArrayList，那么在遍历的过程当中，`unregister()` 方法便会对我们正在遍历的列表进行结构性的修改，从而有可能导致 `ConcurrentModificationException`，或者使得部分监听方法被意外跳过。

因此在这里我们简单粗暴地对列表进行了一次浅拷贝。

这样一来，即使 B 在接收事件的过程当中退出了群聊，也不会影响本次事件的分发。当然，这也意味着本次分发开始时已经在列表当中的监听器，即使中途被注销，仍然可能接收到本次事件。

其次便是异常处理。

```java
try {
    handler.getMethod().invoke(handler.getInstance(), event);
} catch (IllegalAccessException | InvocationTargetException e) {
    e.printStackTrace();
}
```

在通过反射调用一个方法的时候，如果被调用的方法本身抛出了异常，那么该异常将会被包装至一个 `InvocationTargetException` 当中。

您可以通过 `getCause()` 获取到原始异常。

笔者在这里选择了对每一个 EventHandler 单独进行异常处理，以避免其中一个事件监听方法所抛出的异常影响到后续事件的分发。

举个例子，假设 C 并没有管理员权限，因此其在尝试将 A 踢出群聊的时候抛出了一个异常。

总不能因为 C 没有管理员权限就导致 D 无法给 A 转账 50 元人民币吧？

## 让 A 再打一次 APPEND 38

至此，一个十分简陋的 EventBus 便已经编写完成了。

接下来让我们简单地<a href="https://zh.wikipedia.org/wiki/%E8%BD%AF%E4%BB%B6%E6%B5%8B%E8%AF%95">测试</a>一下它是否能够正常工作。

```java
public class Player {
    private final String name;

    public Player(String name) {
        this.name = name;
    }

    public String getName() {
        return name;
    }
}
```

```java
public class B {
    @Subscribe
    public void onAllPerfect(AllPerfectEvent event) {
        System.out.println("B: 🐉🖊");
    }
}
```

```java
public class C {
    @Subscribe
    public void onAllPerfect(AllPerfectEvent event) {
        System.out.println(
            "C 将 " + event.getPlayer().getName() + " 踢出了群聊。"
        );
    }
}
```

```java
public class D {
    @Subscribe
    public void onAllPerfect(AllPerfectEvent event) {
        System.out.println(
            "D 向 " + event.getPlayer().getName() + " 转账了 50 元。"
        );
    }
}
```

随后编写我们的 Main 方法。

```java
public static void main(String[] args) {
    EventBus eventBus = new EventBus();

    Player a = new Player("A");
    B b = new B();
    C c = new C();
    D d = new D();

    eventBus.register(b);
    eventBus.register(c);
    eventBus.register(d);

    eventBus.post(new AllPerfectEvent(a));
}
```

运行结果如下。

```text
B: 🐉🖊
C 将 A 踢出了群聊。
D 向 A 转账了 50 元。
```

恭喜您，您已经成功地使用 Java 编写了一个基于反射的 EventBus。

### 事件优先级

假设我们希望 D 在 C 将 A 踢出群聊之前完成转账，那么我们可以为 Subscribe 注解添加一个优先级属性。

```java
@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
public @interface Subscribe {
    int priority() default 0;
}
```

随后在注册监听器的时候获取该属性，并且按照优先级对 EventHandler <a href="https://zh.wikipedia.org/wiki/%E8%A1%A8%E6%A0%BC">列表</a>进行<a href="https://zh.wikipedia.org/wiki/%E6%8E%92%E5%BA%8F%E7%AE%97%E6%B3%95">排序</a>即可。

```java
@Subscribe(priority = 114514)
public void onAllPerfect(AllPerfectEvent event) {
    // ...
}
```

### 事件继承

目前我们在分发事件的时候使用了以下代码。

```java
handlers.get(event.getClass());
```

这意味着我们的 EventBus 仅支持事件类型的精确匹配。

假设我们编写了以下监听方法。

```java
@Subscribe
public void onEvent(Event event) {
    System.out.println(event);
}
```

即使 AllPerfectEvent 实现了 Event 接口，该方法也不会接收到 AllPerfectEvent。

因为 `Event.class` 与 `AllPerfectEvent.class` 在我们的 Map 当中是两个不同的 Key。

如果您希望支持事件的<a href="https://zh.wikipedia.org/wiki/%E5%A4%9A%E6%80%81_(%E8%AE%A1%E7%AE%97%E6%9C%BA%E7%A7%91%E5%AD%A6)">多态</a>分发，那么您可以考虑遍历事件的继承层次以及其所实现的接口，并且将匹配结果进行缓存。

### 性能

虽然我们已经将寻找监听方法的过程提前至了注册阶段，但是在每一次分发事件的时候，我们仍然需要通过 `Method.invoke()` 来调用对应的方法，并且需要额外创建一个 ArrayList。

对于一些非常高频的事件而言，这些操作所带来的开销可能并不理想。

如果您对此感兴趣的话，可以自行了解一下以下内容。

- <a href="https://docs.oracle.com/javase/8/docs/api/java/lang/invoke/MethodHandle.html">MethodHandle</a>
- <a href="https://docs.oracle.com/javase/8/docs/api/java/lang/invoke/LambdaMetafactory.html">LambdaMetafactory</a>
- Annotation Processing Tool（APT）
- 字节码生成
- <a href="https://github.com/openjdk/jmh">JMH（Java Microbenchmark Harness）</a>

不过在您开始对自己的 EventBus 进行各种奇奇怪怪的性能优化之前，笔者还是建议您先进行一次 Benchmark。

毕竟 A 一秒钟应该也打不完 100000 次《怪獣になりたい》的 APPEND 38 谱面。（笑）

## 写在最后

本文仅仅简单介绍了一下如何使用 Java 中的反射来编写一个 EventBus，其中仍然有非常多的地方可以进行改进。

您完全可以根据自己的实际需求来决定是否需要实现上述功能，甚至决定自己是否真的需要一个 EventBus。

EventBus 在降低对象之间直接耦合的同时，也可能增加程序执行流程的追踪难度。当您的项目当中充斥着大量的 Event 以及事件监听器的时候，您可能需要花费相当长的一段时间才能够搞清楚某一行代码究竟是被谁调用的。

请合理使用。

最后，本文当中的所有人物以及事件均为虚构。
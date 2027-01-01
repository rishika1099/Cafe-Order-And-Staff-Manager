# CafeFlow

**Subject**  Java Programming

**Concepts**  FIFO queues with ArrayDeque, TreeMap directory lookup and CSV export

Manage a cafe queue, assign baristas, look up regulars and export a contact directory.

**[Open the live app](https://rishika1099.github.io/Cafe-Order-And-Staff-Manager/)** | [Java source](src/main/java/App.java) | [Tests](src/test/java/AppTest.java)

![CafeFlow sample session](preview.png)

## Workflow and architecture

```mermaid
flowchart TD
    N0["Drink selection"] --> N1["Create order ticket"] --> N2["FIFO queue in ArrayDeque"] --> N3["Serve oldest order"] --> N4["Update sales total"]
    N5["Staff directory in TreeMap"] --> N6["Assign barista"] --> N1
    N5 --> N7["Export contacts as CSV"]
```

## How Java works in this app

[App.java](src/main/java/App.java) implements the data structures and exports methods with `@JSExport`. The [Maven build](pom.xml) uses TeaVM to compile Java bytecode into [engine.js](docs/engine.js). The [browser interface](docs/app.js) imports that module as `api`, so visitors can run the Java logic without installing a JVM.

**Serve the next order**

1. Clicking **Serve next** calls `api.serve()`. Java checks whether any tickets are open.
2. The queue is an `ArrayDeque`. Its `remove()` method takes the oldest ticket, so a later order cannot jump ahead.
3. Java adds that ticket’s price in cents to sales and increments the served count. The interface reads `state()` to refresh the queue and totals.

From [App.java](src/main/java/App.java#L49)

```java
String ticket=tickets.remove();
```

## Using the app

Select drinks to build a ticket, choose a barista and add the order. Serve next closes the oldest ticket. The sales total includes served orders only. Prices are example USD amounts stored as integer cents.

Open Directory to add or update staff and customers, search details or export a CSV. A case-insensitive Java TreeMap indexes each name within its type. A FIFO ArrayDeque holds open tickets. The browser stores the directory, queue and totals in local storage. Use sample details only. Restore sample replaces your local shift.

## Development

The Java logic runs in the browser. Maven compiles it to an ES module with [TeaVM](https://teavm.org/). The interface uses native browser APIs. This is a single-device demonstration with no backend or multi-user sync.

Use JDK 21 and Maven 3.9 or newer from the repository root.

\`\`\`sh
mvn clean package
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
\`\`\`

Open [localhost](http://127.0.0.1:8000/). Run \`mvn test\` for the Java unit tests. Rebuild and commit \`docs/engine.js\` after editing Java. GitHub Pages serves \`docs/\` from \`main\`.

# fastify-course

A Fastify course repo

## Lesson 1: Summary

- **_Application vs server_** Our app.ts creates an application. Our server.ts starts it. This separation will become increasingly important when we introduce testing, plugins and application lifecycle management.

- **_Native TypeScript versus compilation_** We are using Node.js to execute TypeScript directly. But don't confuse execution with type checking. Node executes the application; TypeScript checks its types.

- **Fastify is asynchronous** Node.js is excellent at handling asynchronous I/O. Our route handlers are asynchronous, and later we'll examine what happens when requests overlap, when promises reject, and when CPU-intensive operations block the event loop.

- **Logging is part of the architecture** We're already using structured logging, rather than adding it as an afterthought. We'll build on this with request IDs, correlation IDs and observability.

## Lesson 2 — Understanding the Node.js Runtime

### 1. Event Loop

- Node.js executes JavaScript on a main thread by default.
- The event loop coordinates asynchronous operations and callbacks.
- Its phases include Timers, Pending Callbacks, Poll, Check and Close Callbacks.
- `setImmediate()` executes during the Check phase.
- Timers specify a minimum delay, not an exact execution time.

### 2. Microtasks

- `queueMicrotask()` and Promise callbacks use the JavaScript microtask queue.
- Microtasks execute after the current JavaScript stack completes.
- `process.nextTick()` uses a separate Node.js queue and has different ordering semantics.
- Prefer `queueMicrotask()` for most new userland code.
- ESM and CommonJS can produce different `nextTick()` ordering.

### 3. Asynchronous I/O and libuv

- libuv provides Node.js with its event loop and asynchronous I/O infrastructure.
- Certain operations, such as asynchronous filesystem operations, use the libuv worker pool.
- Network socket I/O is generally handled through operating-system mechanisms.
- `await` suspends an async function while its Promise is pending. It does not create another JavaScript thread.

### 4. Concurrency vs Parallelism

- Concurrency: Multiple operations can make progress during overlapping periods.
- Parallelism: Multiple operations execute simultaneously on different execution threads or CPU cores.
- `Promise.all()` coordinates promises; it does not create CPU threads.
- Worker Threads allow CPU-intensive JavaScript to execute in parallel.

### 5. Event Loop Blocking

- Synchronous CPU-intensive operations block the main JavaScript thread.
- This prevents other request handlers, timers and callbacks from executing.
- An `async` function does not automatically make synchronous work non-blocking.
- Use asynchronous APIs for I/O and consider Worker Threads for CPU-intensive JavaScript.

### Important APIs

| API                   | Purpose                                |
| --------------------- | -------------------------------------- |
| `queueMicrotask()`    | Schedule a microtask                   |
| `process.nextTick()`  | Schedule a Node.js next-tick callback  |
| `setTimeout()`        | Schedule a timer callback              |
| `setImmediate()`      | Schedule a callback in the Check phase |
| `Promise.all()`       | Coordinate multiple promises           |
| `node:worker_threads` | Run JavaScript in worker threads       |

### Main Takeaway

Node.js achieves high I/O concurrency without requiring one JavaScript thread per request. Understanding the event loop, asynchronous I/O and blocking behavior is fundamental to building performant backend applications.

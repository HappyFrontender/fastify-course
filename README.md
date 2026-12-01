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

## Lesson 3 — Modern Node.js and Module Architecture

### 1. ECMAScript Modules (ESM)

- Node.js supports both CommonJS (CJS) and ECMAScript Modules (ESM).
- Our project uses ESM through `"type": "module"` in package.json.
- ESM uses `import` and `export`; CommonJS uses `require()` and `module.exports`.
- Native Node.js ESM requires explicit file extensions for relative imports.
- Use `import type` for type-only imports.

### 2. Module Resolution

- `package.json` `exports` defines a package's public entry points.
- `package.json` `imports` defines private package import mappings.
- Package import aliases must start with `#`.
- TypeScript `paths` aliases are not automatically understood by native Node.js.
- Use `NodeNext` module resolution for Node.js TypeScript projects.

### 3. Modern ESM APIs

- Use the `node:` prefix for built-in Node.js modules, e.g. `node:fs/promises`.
- `import.meta.url` provides the current module's URL.
- `import.meta.dirname` provides the current module's directory.
- `process.cwd()` returns the process working directory and can differ from the module directory.
- Use `new URL('./file.txt', import.meta.url)` to resolve files relative to the current module.

### 4. Native HTTP Communication

- Node.js provides global `fetch()` without requiring an additional package.
- `fetch()` does not automatically reject on HTTP 4xx or 5xx responses.
- Always check `response.ok` or `response.status`.
- Treat external JSON as untrusted input.
- TypeScript type assertions do not validate runtime data.

### 5. Request Cancellation

- `AbortController` allows manual cancellation.
- `AbortSignal.timeout()` provides automatic timeouts.
- `AbortSignal.any()` combines multiple cancellation signals.
- Cancellation is cooperative: the underlying operation must support the signal.
- Cancellation does not guarantee that remote side effects have been reversed.

### 6. Environment Configuration

- Use `process.env` to access environment variables.
- Environment variables are strings and must be parsed and validated.
- Node supports native `.env` loading through `--env-file` and `--env-file-if-exists`.
- Never commit secrets or local `.env` files.
- Keep configuration centralized and validate it during application initialization.
- Production platforms should generally inject environment variables.

### 7. Native TypeScript

- Node.js supports stable native TypeScript type stripping.
- Node removes erasable type syntax but does not perform type checking.
- Node does not read `tsconfig.json`.
- Syntax requiring JavaScript code generation, such as enums and parameter properties, is unsupported by basic type stripping.
- Use `tsc --noEmit` for static type checking.
- `erasableSyntaxOnly` and `verbatimModuleSyntax` help align TypeScript with Node's runtime.

### Main Takeaway

Modern Node.js supports ESM, native TypeScript type stripping, built-in fetch, cancellation APIs and environment file loading.

Understanding the difference between TypeScript tooling and Node's actual runtime behavior is essential when building maintainable backend applications.

## Lesson 4 — Streams, Buffers and Backpressure

### 1. Streams

- Streams process data incrementally in chunks instead of loading an entire dataset into memory.
- Readable streams provide data.
- Writable streams receive data.
- Duplex streams support reading and writing.
- Transform streams modify data as it passes through.
- Streams are useful for large files, HTTP responses, uploads, downloads and data processing.

### 2. Buffers

- A Buffer represents binary data as a sequence of bytes.
- Buffer is a subclass of Uint8Array.
- JavaScript string length and UTF-8 byte length are not necessarily equal.
- `Buffer.from()` creates a Buffer from existing data.
- `Buffer.alloc()` creates initialized memory.
- `Buffer.allocUnsafe()` creates uninitialized memory and must not be read before being fully overwritten.
- Avoid the deprecated `new Buffer()` constructor.

### 3. Backpressure

- Backpressure prevents a producer from overwhelming a slower consumer.
- `highWaterMark` defines a buffering threshold.
- `Writable.write()` returning `true` means more data can be written immediately.
- Returning `false` means we should stop writing and wait for the `drain` event.
- In object mode, `highWaterMark` counts objects rather than bytes.
- Streams and their consumers must respect backpressure.

### 4. Stream Composition

- `.pipe()` connects readable and writable streams and handles backpressure.
- `pipeline()` is generally preferred because it also handles error propagation and stream cleanup.
- `pipeline()` from `node:stream/promises` integrates naturally with async/await.
- `createReadStream()` reads files incrementally.
- `createWriteStream()` writes files incrementally.
- Node's `node:zlib` module provides streaming compression and decompression through `createGzip()` and `createGunzip()`.

### 5. Async Iteration

- Node.js Readable streams support asynchronous iteration.
- `for await...of` allows chunks to be processed as they become available.
- Async iteration provides straightforward error handling and flow control.
- Avoid collecting every chunk in memory when the goal is memory-efficient processing.

### 6. Node.js Streams vs Web Streams

- Node.js Streams and WHATWG Web Streams are separate APIs.
- `fetch()` returns a response body using Web Streams.
- Node provides `Readable.fromWeb()` and `Readable.toWeb()` for interoperability.
- Use the appropriate stream conversion when connecting APIs that use different stream implementations.

### 7. Fastify Integration

- Fastify supports Node.js Readable streams through `reply.send()`.
- Set the appropriate `Content-Type` when sending streamed content.
- Stream responses are treated as pre-serialized and do not receive normal response-schema validation.
- Production streaming endpoints must account for stream errors and client disconnections.

### Main Takeaway

Streams allow Node.js applications to process large amounts of data incrementally. Backpressure ensures that data producers respect the capacity of their consumers, helping prevent uncontrolled memory consumption.

Use `pipeline()` for most stream composition and `for await...of` when processing readable streams incrementally.

### Additional Important Notes

- Buffers represent raw bytes. Encoding determines how bytes
  are converted into text.
- JavaScript String.length counts UTF-16 code units.
- Writable.write() returning false means stop writing and
  wait for the 'drain' event.
- highWaterMark is a buffering threshold, not a strict
  memory limit.
- pipe() already handles backpressure.
- pipeline() additionally provides integrated error handling,
  stream cleanup and completion management.

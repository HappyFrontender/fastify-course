# fastify-course

A Fastify course repo

### Lesson 1: Summary

- **_Application vs server_** Our app.ts creates an application. Our server.ts starts it. This separation will become increasingly important when we introduce testing, plugins and application lifecycle management.

- **_Native TypeScript versus compilation_** We are using Node.js to execute TypeScript directly. But don't confuse execution with type checking. Node executes the application; TypeScript checks its types.

- **Fastify is asynchronous** Node.js is excellent at handling asynchronous I/O. Our route handlers are asynchronous, and later we'll examine what happens when requests overlap, when promises reject, and when CPU-intensive operations block the event loop.

- **Logging is part of the architecture** We're already using structured logging, rather than adding it as an afterthought. We'll build on this with request IDs, correlation IDs and observability.

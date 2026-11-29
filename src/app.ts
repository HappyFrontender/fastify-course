import Fastify from "fastify";

export function buildApp() {
  const app = Fastify({ logger: true });

  // Defining an example route for the root path
  // Notice that Fastify serializes the response as JSON by default!
  app.get("/", async () => {
    return {
      message: "Hello from Fastify",
      runtime: "Node.js",
      framework: "Fastify",
    };
  });

  app.get("/health", async () => {
    return { status: "ok" };
  });

  return app;
}

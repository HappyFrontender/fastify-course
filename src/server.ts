import { buildApp } from "./app.ts";

const app = buildApp();

try {
  const address = await app.listen({
    port: Number(process.env.PORT ?? 3000),
    host: process.env.HOST ?? "127.0.0.1",
  });

  app.log.info({ address }, "Server listening");
} catch (error) {
  app.log.error({ error }, "Server failed to start");
  process.exit(1);
}

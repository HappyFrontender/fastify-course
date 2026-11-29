import { buildApp } from './app.ts'
import { config } from './config.ts'

const app = buildApp()

try {
  const address = await app.listen({
    // Why: Never hardcode infrastructure config in server startup.
    port: config.port,
    host: config.host,
  })

  app.log.info({ address }, 'Server listening')
} catch (error) {
  app.log.error({ error }, 'Server failed to start')
  process.exit(1)
}

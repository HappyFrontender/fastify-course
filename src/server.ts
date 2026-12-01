import { buildApp } from './app.ts'
import { config } from './config.ts'

const app = buildApp()

let isShuttingDown = false

async function shutdown(signal: NodeJS.Signals): Promise<void> {
  // why: Prevent multiple signals from initiating multiple shutdown sequences.
  if (isShuttingDown) {
    return
  }

  isShuttingDown = true

  app.log.info({ signal }, 'Shutdown initiated')

  try {
    // why: Fastify handles its own HTTP shutdown lifecycle,
    // including waiting for in-flight requests and running onClose hooks.
    await app.close()

    app.log.info('Application shut down successfully')
  } catch (error) {
    app.log.error({ err: error }, 'Application shutdown failed')
    process.exitCode = 1
  }
}

// Ctrl+C from the terminal
process.once('SIGINT', () => {
  void shutdown('SIGINT')
})

// Termination request from the operating system or deployment platform.
process.once('SIGTERM', () => {
  void shutdown('SIGTERM')
})

try {
  const address = await app.listen({
    // Why: Never hardcode infrastructure config in server startup.
    port: config.port,
    host: config.host,
  })

  app.log.info({ address }, 'Server listening')
} catch (error) {
  app.log.error({ error }, 'Server failed to start')
  process.exitCode = 1
}

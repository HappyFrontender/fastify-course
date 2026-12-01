import { createReadStream } from 'node:fs'
import Fastify from 'fastify'
import { requestContext } from './request-context.ts'

export function buildApp() {
  const app = Fastify({ logger: true })

  // why: onRequest executes at the beginning of each request.
  // We establish an isolated context before downstream handler run.
  app.addHook('onRequest', (request, _reply, done) => {
    requestContext.run(
      {
        requestId: request.id,
        startedAt: Date.now(),
      },
      done,
    )
  })

  // Defining an example route for the root path
  // Notice that Fastify serializes the response as JSON by default!
  app.get('/', async () => {
    return {
      message: 'Hello from Fastify',
      runtime: 'Node.js',
      framework: 'Fastify',
    }
  })

  app.get('/context', async () => {
    // The request context is available without passing it as an argument.
    const context = requestContext.getStore()
    return {
      requestId: context?.requestId,
      startedAt: context?.startedAt,
    }
  })

  app.get('/health', async () => {
    return { status: 'ok' }
  })

  app.get('/download', async (_request, reply) => {
    // why: Resolve the asset relative to this module
    // so the application's working directory does not matter.
    const file = createReadStream(new URL('../assets/example.txt', import.meta.url))

    // Explicitly declare the file type and download filename.
    // Fastify can then stream the Readable directly to the response.
    return reply
      .type('text/plain; charset=utf-8')
      .header('content-disposition', 'attachment; filename="example.txt"')
      .send(file)
  })

  return app
}

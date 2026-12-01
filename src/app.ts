import { createReadStream } from 'node:fs'
import Fastify from 'fastify'

export function buildApp() {
  const app = Fastify({ logger: true })

  // Defining an example route for the root path
  // Notice that Fastify serializes the response as JSON by default!
  app.get('/', async () => {
    return {
      message: 'Hello from Fastify',
      runtime: 'Node.js',
      framework: 'Fastify',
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

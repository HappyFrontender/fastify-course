import { once } from 'node:events'
import { createServer } from 'node:http'

// Create a local server to simulate a slow external dependecy.
const server = createServer((_request, response) => {
  const timer = setTimeout(() => {
    response.writeHead(200, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify({ message: 'Slow operation completed' }))
  }, 1_000)

  // why: Stop unnecessary work if the client disconnects before completion.
  response.on('close', () => clearTimeout(timer))
})

// Use port 0 so the operating system assigns an available port.
server.listen(0, '127.0.0.1')
await once(server, 'listening')

const address = server.address()

if (!address || typeof address === 'string') {
  throw new Error('Could not determine local server address')
}

const controller = new AbortController()

// why: Combine manual cancellation with an automatic timeout
const signal = AbortSignal.any([
  controller.signal,
  // AbortSignal.timeout(2_000)
])

setTimeout(() => controller.abort(new Error('No longer needed')), 100)

const url = `http://127.0.0.1:${address.port}`

try {
  const response = await fetch(url, { signal })
  const body = await response.json()
  console.log(body)
} catch (error) {
  if (signal.aborted) {
    console.log('Request was cancelled:', signal.reason)
  } else {
    throw error
  }
} finally {
  // why: Always release resources, even when a request fails or is cancelled.
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error)
      } else {
        resolve()
      }
    })
  })
}

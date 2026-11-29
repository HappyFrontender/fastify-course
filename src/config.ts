// Read environment variables once during application initialization
const rawPort = process.env.PORT ?? '3000'

// Environment variables are strings, so parse the port explicitly
const port = Number(rawPort)

// Fail immediately if the configuration is invalid.
// This is preferable to discovering the problem when the server starts.
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error(`Invalid PORT configuration: ${rawPort}`)
}

const host = process.env.HOST ?? '127.0.0.1'

// Why: Keep application configuration in one place.
// Later, we can replace or extend this with @fastify/env and JSON Schema validation.
export const config = Object.freeze({
  port,
  host,
})

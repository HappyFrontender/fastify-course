import { performance } from 'node:perf_hooks'

/**
 * Demonstrates the impact of blocking the event loop with CPU-intensive work.
 * It shows how a setTimeout callback is delayed when the event loop is blocked.
 */

const startedAt = performance.now()

setTimeout(() => {
  const elapsed = performance.now() - startedAt
  console.log(`Timer fired after ${elapsed.toFixed(0)}ms`)
}, 100)

console.log('Starting CPU-intensive work')

const workStartedAt = performance.now()

while (performance.now() - workStartedAt < 1500) {
  // Intentionally blocking the event loop for 1.5 seconds
}

console.log('CPU-intensive work finished')

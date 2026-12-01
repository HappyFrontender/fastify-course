import { performance } from 'node:perf_hooks'
import { Worker } from 'node:worker_threads'

interface WorkerResult {
  iterations: number
  result: number
}

function runCalculation(iterations: number): Promise<WorkerResult> {
  return new Promise((resolve, reject) => {
    // why: Starting a Worker creates a separate Javascript execution thread.
    // The worker receives its initial input through workerData.
    const worker = new Worker(new URL('./cpu-worker.ts', import.meta.url), {
      workerData: { iterations },
    })

    let resultReceived = false

    // Receive the calculated result.
    worker.once('message', (result: WorkerResult) => {
      resultReceived = true
      resolve(result)
    })

    // Worker errors should reject the operation
    worker.once('error', reject)

    // why: A worker  can exit without sending a message.
    // Detect that situation rather than leaving out Promise pending.
    worker.once('exit', (code) => {
      if (code !== 0) {
        reject(new Error(`Worker stopped with exit code ${code}`))
      } else if (!resultReceived) {
        reject(new Error('Worker exited without returning a result'))
      }
    })
  })
}

// This calculation runs asynchronously on whichever thread calls it.
function performCalculationOnMainThread(iterations: number): number {
  let result = 0

  for (let i = 0; i < iterations; i++) {
    result += Math.sqrt(i % 1000)
  }

  return result
}

console.log('Main thread: starting calculation')

const heartbeat = setInterval(() => {
  // why: This callback demonstrates that the main event loop
  // remains responsive while the worker performs its calculation.
  console.log('Main thread is still responsive')
}, 100)

try {
  const startedAt = performance.now()
  const result = await runCalculation(1_000_000_000)
  const duration = performance.now() - startedAt

  console.log('Worker result:', result.result)
  console.log('Iterations:', result.iterations)
  console.log(`Execution time: ${duration.toFixed(2)} ms`)

  // DEMO SYNC CALCULATION
  /* const timerStartedAt = performance.now()

  setTimeout(() => {
    console.log(`Timer could execute after ${(performance.now() - timerStartedAt).toFixed(2)} ms`)
  }, 0)

  // why: This deliberately blocks the main Javascript thread.
  // The timer cannot execute until this synchronous calculation completes.
  performCalculationOnMainThread(1_000_000_000) */
} catch (error) {
  console.error('Worker calculation failed:', error)
  process.exit(1)
} finally {
  clearInterval(heartbeat)
}

console.log('Main thread: finished')

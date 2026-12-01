import { parentPort, workerData } from 'node:worker_threads'

// Define the data we expect to receive from the main thread.
interface WorkerInput {
  iterations: number
}

// why: This file runs inside a Worker Thread, not the main thread.
if (parentPort === null) {
  throw new Error('Worker must be started from a parent thread')
}

// The initial data received from the main thread.
const { iterations } = workerData as WorkerInput

// Simulate CPU-intensive Javascript work.
// This deliberately comsumes PCU to demonstrate parallel execution.
function performCalculations(iterations: number) {
  let result = 0

  for (let index = 0; index < iterations; index++) {
    result += Math.sqrt(index % 1000)
  }

  return result
}

const result = performCalculations(iterations)

// why: Worker threads communicate with their parent using messages.
// The result is transferred using Node's structured-clone messaging mechanism.
parentPort.postMessage({
  iterations,
  result,
})

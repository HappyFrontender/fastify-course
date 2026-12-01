import { once } from 'node:events'
import { Writable } from 'node:stream'
import { finished } from 'node:stream/promises'

// Create a deliberately slow consumer.
const slowSink = new Writable({
  // Use a small threshold so backpressure becomes easy to observe.
  highWaterMark: 16,

  write(_chunk, _encoding, callback) {
    // Simulate a slow operation taking 25ms per chunk.
    setTimeout(callback, 25)
  },
})

let backpressureEvents = 0

for (let index = 0; index < 20; index++) {
  // Each chunk contains eight bytes
  const canContinue = slowSink.write(Buffer.alloc(8))

  if (!canContinue) {
    backpressureEvents++
    console.log('Backpressure detected. Waiting for drain...')

    // why: Don't continue writing while the destination is overloaded.
    await once(slowSink, 'drain')
  }
}

// Tell the Writable that we are finished writing.
slowSink.end()

// Wait until all buffered data has been processed.
await finished(slowSink)

console.log('Backpressure events:', backpressureEvents)
console.log('All writes completed')

import process from 'node:process'

console.log('1. Synchronous start')

// Should be last executed in a module because it schedules a
//  microtask to run after the current operation completes
process.nextTick(() => {
  console.log('5. Next tick')
})

// Should be executed as a normal microtask in order of other microtasks
// such as Promise callbacks and other microtasks
queueMicrotask(() => {
  console.log('3. Queue microtask')
})

// Should be executed as a normal microtask in order of other microtasks
// such as Promise callbacks and other microtasks
Promise.resolve().then(() => {
  console.log('4. Promise resolved')
})

// Should be executed synchronously as part of the current operation
console.log('2. Synchronous end')

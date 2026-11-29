import { readFile } from 'node:fs'

/**
 * Demonstrates the use of setTimeout and setImmediate
 * within a readFile callback.
 * It shows the order in which these timers are executed relative to each other.
 * The expected output is usually "Immediate" followed by "Timeout".
 */
readFile(new URL('./sample.txt', import.meta.url), 'utf-8', (error) => {
  if (error) {
    throw error
  }

  setTimeout(() => {
    console.log('Timeout')
  })

  setImmediate(() => {
    console.log('Immediate')
  })
})

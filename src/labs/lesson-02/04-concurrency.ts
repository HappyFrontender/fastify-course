import { readFile } from 'node:fs/promises'
import { performance } from 'node:perf_hooks'

/**
 * Reads two files concurrently and logs their contents along with the time taken.
 */

const startedAt = performance.now()

const [first, second] = await Promise.all([
  readFile(new URL('first.txt', import.meta.url), 'utf-8'),
  readFile(new URL('second.txt', import.meta.url), 'utf-8'),
])

/* const first = await readFile(new URL('first.txt', import.meta.url), 'utf-8')
const second = await readFile(new URL('second.txt', import.meta.url), 'utf-8') */

console.log(first.trim())
console.log(second.trim())

console.log(`Both operations completed in ${(performance.now() - startedAt).toFixed(2)}ms`)

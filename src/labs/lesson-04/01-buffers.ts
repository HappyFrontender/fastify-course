import { Buffer } from 'node:buffer'

const message = 'Hello Node.js ®'

// Convert a Javascript string into its UTF-8 byte representation
const buffer = Buffer.from(message, 'utf-8')

console.log('Original string:', message)
console.log('String length:', message.length)
console.log('Buffer content:', buffer)
console.log('Buffer length:', buffer.length)

// This calculates the actual number of UTF-8 bytes without creating a Buffer.
console.log('UTF-8 byte length: ', Buffer.byteLength(message, 'utf-8'))

// Convert binary data back into a Javascript string.
console.log('Decoded string:', buffer.toString('utf-8'))

// Buffer.alloc create initialized memory.
const safeBuffer = Buffer.alloc(4)
console.log('Safe buffer content:', safeBuffer)

// Write exactly four ASCII characters into the four-byte Buffer.
safeBuffer.write('Node')

console.log('Safe buffer: ', safeBuffer)
console.log('Safe buffer decoded: ', safeBuffer.toString())

// Task: Create a Buffer from Hex input using `Buffer.from('48656c6c6f', 'hex')`.
const hexBuffer = Buffer.from('48656c6c6f', 'hex')
console.log('Hex buffer content:', hexBuffer)
console.log('Hex buffer decoded:', hexBuffer.toString())

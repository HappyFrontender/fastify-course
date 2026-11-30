import { readFile } from 'node:fs/promises'

console.log('Module URL: ', import.meta.url)
console.log('Module Directory: ', import.meta.dirname)
console.log('Module Filename: ', import.meta.filename)

// why: process.cwd() depends on where we started the Node process.
// import.meta.dirname always refers to the current module's directory.
console.log('Current working directory: ', process.cwd())

// Resolve a file relative to this module instead of the terminal directory.
const messageUrl = new URL('./message.txt', import.meta.url)

const message = await readFile(messageUrl, 'utf-8')

console.log('File contents: ', message)

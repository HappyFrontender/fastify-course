import { createReadStream } from 'node:fs'
import { fileURLToPath } from 'node:url'

const filePath = fileURLToPath(new URL('./output/uppercase.log', import.meta.url))

let totalChunks = 0
let totalBytes = 0
let totalLines = 0

const stream = createReadStream(filePath)

for await (const chunk of stream) {
  // Each chunk is processed as the filesystem provides it.
  totalChunks += 1
  totalBytes += chunk.length
  totalLines += (chunk.toString().match(/\n/g) || []).length

  // We intentionally don't retain previous chunks.
}

console.log('Finished reading file.')
console.log('Total chunks:', totalChunks)
console.log('Total bytes:', totalBytes)
console.log('Total lines:', totalLines)

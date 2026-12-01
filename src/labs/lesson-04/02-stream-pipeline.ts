import { createWriteStream } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { Readable, Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { fileURLToPath } from 'node:url'

// Generate records incrementally instead of building a huge array.
function* generateRows(): Generator<Buffer> {
  for (let index = 1; index <= 100_000; index += 1) {
    yield Buffer.from(`Row ${index},status=queued\n`, 'utf-8')
  }
}

// Resolve the output relative to this lab file.
const outputPath = fileURLToPath(new URL('./output/uppercase.log', import.meta.url))

// Create the output directory if it does not exist.
await mkdir(dirname(outputPath), { recursive: true })

// This Transform stream converts every incoming chunk to uppercase.
const uppercaseTransform = new Transform({
  transform(chunk: Buffer, _encoding, callback) {
    const uppercaseChunk = chunk.toString('utf-8').toUpperCase()

    // Pass the transformed data to the next stream.
    callback(null, uppercaseChunk)
  },
})

try {
  await pipeline(
    // Generate the source data incrementally.
    Readable.from(generateRows(), { objectMode: false }),

    // Transform each chunk without collecting the entire file.
    uppercaseTransform,

    // Write the transformed chunks incrementally to disk.
    createWriteStream(outputPath),
  )

  console.log('Pipeline completed successfully!')
  console.log('Output: ', outputPath)
} catch (error) {
  console.error('Pipeline failed:', error)
  process.exit(1)
}

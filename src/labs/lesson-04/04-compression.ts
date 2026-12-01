import { createReadStream, createWriteStream } from 'node:fs'
import { mkdir, stat } from 'node:fs/promises'
import { dirname } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { fileURLToPath } from 'node:url'
import { createGunzip, createGzip } from 'node:zlib'

const sourcePath = fileURLToPath(new URL('./output/uppercase.log', import.meta.url))
const compressedPath = fileURLToPath(new URL('./output/uppercase.log.gz', import.meta.url))
const restoredPath = fileURLToPath(new URL('./output/restored.log', import.meta.url))

await mkdir(dirname(compressedPath), { recursive: true })

try {
  // Compress the source file through a streaming pipeline.
  await pipeline(createReadStream(sourcePath), createGzip(), createWriteStream(compressedPath))

  console.log('Compression completed')

  // Decompress the result into another file.
  await pipeline(createReadStream(compressedPath), createGunzip(), createWriteStream(restoredPath))

  console.log('Decompression completed')

  // Compare file sizes without loading either file into memory.
  const originalStats = await stat(sourcePath)
  const compressedStats = await stat(compressedPath)
  const restoredStats = await stat(restoredPath)

  console.log('Original bytes:', originalStats.size)
  console.log('Compressed bytes:', compressedStats.size)
  console.log('Restored bytes:', restoredStats.size)

  const compressionPercentage = (1 - compressedStats.size / originalStats.size) * 100

  console.log(`Compression reduction: ${compressionPercentage.toFixed(1)}%`)
} catch (error) {
  console.error('Compression pipeline failed:', error)
  process.exit(1)
}

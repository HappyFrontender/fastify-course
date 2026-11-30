const url = 'http://localhost:3000/health'

try {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(3_000),
  })

  // why: HTTP errors such as 404 and 500 don't automatically reject fetch()
  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`)
  }

  // Why: Treat data from external services as untrusted
  const body: unknown = await response.json()

  console.log('Response status: ', response.status)
  console.log('Response body: ', body)
} catch (error) {
  if (error instanceof Error && error.name === 'TimeoutError') {
    console.error('The request timed out.')
  } else {
    console.error('The request failed: ', error)
  }

  process.exit(1)
}

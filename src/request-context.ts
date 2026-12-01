import { AsyncLocalStorage } from 'node:async_hooks'

export interface RequestContext {
  requestId: string
  startedAt: number
}

// why: A shared AsyncLocalStorage instance allows different
// parts of the application to access the current request context.
export const requestContext = new AsyncLocalStorage<RequestContext>()

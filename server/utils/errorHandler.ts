import { ERROR_CODES } from '@/types/api/error'
import type { ErrorResponse } from '@/types/api/error'

export class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 500,
    public details?: any
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export function createErrorResponse(
  error: Error | AppError,
  requestId?: string
): ErrorResponse {
  const isAppError = error instanceof AppError
  
  return {
    error: {
      code: isAppError ? error.code : 'INTERNAL_ERROR',
      message: error.message,
      details: isAppError ? error.details : undefined,
      timestamp: new Date().toISOString(),
      requestId,
    },
  }
}

export function handleAPIError(error: Error, requestId?: string) {
  console.error('API Error:', error)

  if (error instanceof AppError) {
    return createError({
      statusCode: error.statusCode,
      message: error.message,
      data: createErrorResponse(error, requestId),
    })
  }

  return createError({
    statusCode: 500,
    message: 'Internal server error',
    data: createErrorResponse(error, requestId),
  })
}

export function withErrorHandling<T extends (...args: any[]) => Promise<any>>(
  handler: T
): T {
  return (async (...args: any[]) => {
    try {
      return await handler(...args)
    } catch (error) {
      const event = args[0]
      const requestId = event?.node?.req?.headers?.['x-request-id']
      throw handleAPIError(error as Error, requestId as string)
    }
  }) as T
}

export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  errorMessage = 'Operation timed out'
): Promise<T> {
  const timeout = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new AppError(
        ERROR_CODES.PREVIEW_TIMEOUT,
        errorMessage,
        408
      ))
    }, timeoutMs)
  })

  return Promise.race([promise, timeout])
}

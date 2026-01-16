import { z, ZodSchema } from 'zod'
import { ERROR_CODES } from '@/types/api/error'

export class ValidationError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: any
  ) {
    super(message)
    this.name = 'ValidationError'
  }
}

export function validateRequest<T>(
  schema: ZodSchema<T>,
  data: unknown
): T {
  try {
    return schema.parse(data)
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new ValidationError(
        ERROR_CODES.VALIDATION_ERROR,
        'Request validation failed',
        error.errors
      )
    }
    throw error
  }
}

export function validateVueCode(code: string): boolean {
  if (!code.includes('<template>')) {
    throw new ValidationError(
      ERROR_CODES.PARSE_ERROR,
      'Component must have a <template> block'
    )
  }

  const lines = code.split('\n').length
  if (lines > 1000) {
    throw new ValidationError(
      ERROR_CODES.VALIDATION_ERROR,
      'Component exceeds 1000 line limit',
      { lines }
    )
  }

  return true
}

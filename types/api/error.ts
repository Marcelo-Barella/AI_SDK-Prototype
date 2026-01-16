import { z } from 'zod'

export const ErrorResponseSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.any().optional(),
    timestamp: z.string(),
    requestId: z.string().optional(),
  }),
})

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>

export const ERROR_CODES = [
  'PARSE_ERROR',
  'VALIDATION_ERROR',
  'AI_GENERATION_ERROR',
  'PREVIEW_TIMEOUT',
  'DATABASE_ERROR',
  'MCP_CONNECTION_ERROR',
  'RATE_LIMIT_EXCEEDED',
] as const

export type ErrorCode = typeof ERROR_CODES[number]

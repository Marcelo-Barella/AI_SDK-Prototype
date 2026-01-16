import { validateRequest } from '@/server/utils/validation'
import { PreviewRequestSchema } from '@/types/api/preview'
import { generatePreview } from '@/server/utils/previewGenerator'
import { withErrorHandling } from '@/server/utils/errorHandler'

export default defineEventHandler(withErrorHandling(async (event) => {
  const body = await readBody(event)
  const validatedRequest = validateRequest(PreviewRequestSchema, body)
  return generatePreview(validatedRequest)
}))

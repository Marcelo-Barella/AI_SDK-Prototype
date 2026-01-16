import { validateRequest } from '@/server/utils/validation'
import { ApplyRequestSchema } from '@/types/api/apply'
import { memoryStore } from '@/server/utils/memoryStore'
import { withErrorHandling } from '@/server/utils/errorHandler'

export default defineEventHandler(withErrorHandling(async (event) => {
  const body = await readBody(event)
  const request = validateRequest(ApplyRequestSchema, body)

  const enhancementId = await memoryStore.storeEnhancement({
    originalCode: request.originalCode,
    enhancedCode: request.enhancedCode,
    enhancementType: request.enhancementType,
    explanation: request.explanation,
    impact: request.impact,
    complexity: request.complexity,
    componentName: request.componentName,
    componentPath: request.componentPath,
  })

  return {
    enhancementId,
    appliedCode: request.enhancedCode,
  }
}))

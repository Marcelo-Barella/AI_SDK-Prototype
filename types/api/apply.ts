import { z } from 'zod'

export const ApplyRequestSchema = z.object({
  enhancementId: z.string(),
  originalCode: z.string(),
  enhancedCode: z.string(),
  enhancementType: z.enum(['performance', 'accessibility', 'quality']),
  explanation: z.string(),
  impact: z.enum(['high', 'medium', 'low']),
  complexity: z.enum(['simple', 'moderate', 'complex']),
  componentName: z.string().optional(),
  componentPath: z.string().optional(),
})

export type ApplyRequest = z.infer<typeof ApplyRequestSchema>

export const ApplyResponseSchema = z.object({
  success: z.boolean(),
  enhancementId: z.string(),
  message: z.string(),
  appliedCode: z.string().optional(),
})

export type ApplyResponse = z.infer<typeof ApplyResponseSchema>

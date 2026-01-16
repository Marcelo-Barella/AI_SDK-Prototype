import { z } from 'zod'

export const EnhanceRequestSchema = z.object({
  componentCode: z.string()
    .min(10, 'Component code too short')
    .max(100000, 'Component exceeds 1000 line limit'),
  componentName: z.string().optional(),
  componentPath: z.string().optional(),
  enhancementTypes: z.array(
    z.enum(['performance', 'accessibility', 'quality'])
  ).min(1).max(3).default(['performance', 'accessibility', 'quality']),
})

export type EnhanceRequest = z.infer<typeof EnhanceRequestSchema>

export interface Enhancement {
  id: string
  type: 'performance' | 'accessibility' | 'quality'
  originalCode: string
  enhancedCode: string
  explanation: string
  impact: 'high' | 'medium' | 'low'
  complexity: 'simple' | 'moderate' | 'complex'
  diffSummary: {
    additions: number
    deletions: number
    modifications: number
  }
}

export type EnhanceStreamMessage =
  | { type: 'analysis_start' }
  | { type: 'analysis_complete'; analysis: { enhancementTypes: string[] } }
  | { type: 'variation_start'; variationIndex: number }
  | { type: 'variation_chunk'; variationIndex: number; chunk: string }
  | { type: 'variation_complete'; variation: Enhancement }
  | { type: 'preview_start'; variationIndex: number }
  | { type: 'preview_complete'; variationIndex: number; screenshot: string }
  | { type: 'complete'; variations: Enhancement[]; previews: string[] }
  | { type: 'error'; message: string }

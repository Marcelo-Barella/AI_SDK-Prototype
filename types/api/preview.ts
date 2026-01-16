import { z } from 'zod'

const ViewportSchema = z.object({
  width: z.number().default(1280),
  height: z.number().default(800),
  deviceScaleFactor: z.number().default(2),
})

const DimensionsSchema = z.object({
  width: z.number(),
  height: z.number(),
})

const MetadataSchema = z.object({
  renderTime: z.number(),
  imageSize: z.number(),
  dimensions: DimensionsSchema,
})

export const PreviewRequestSchema = z.object({
  componentCode: z.string().min(10),
  componentName: z.string().default('PreviewComponent'),
  viewport: ViewportSchema.optional(),
  waitTime: z.number().min(0).max(5000).default(500),
})

export const PreviewResponseSchema = z.object({
  success: z.boolean(),
  screenshot: z.string().optional(),
  error: z.string().optional(),
  metadata: MetadataSchema.optional(),
})

export type PreviewRequest = z.infer<typeof PreviewRequestSchema>
export type PreviewResponse = z.infer<typeof PreviewResponseSchema>

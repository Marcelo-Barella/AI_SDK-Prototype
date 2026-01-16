import { streamText } from 'ai'
import { openai } from '@ai-sdk/openai'
import { validateRequest } from '@/server/utils/validation'
import { EnhanceRequestSchema } from '@/types/api/enhance'
import { parseVueComponent } from '@/server/utils/vueParser'
import { analyzeComponent } from '@/server/utils/componentAnalyzer'
import { buildAIContext } from '@/server/utils/aiContext'
import { buildPerformancePrompt, buildAccessibilityPrompt, buildQualityPrompt } from '@/server/utils/promptTemplates'
import { validateAIConfig } from '@/server/utils/aiConfig'
import { withErrorHandling } from '@/server/utils/errorHandler'

const GPT_MODEL = 'gpt-4-turbo'
const MAX_TOKENS = 4096
const TEMPERATURE = 0.7
const VARIATION_COUNT = 3
const DEFAULT_ENHANCEMENTS = ['performance', 'accessibility', 'quality']

export default defineEventHandler(withErrorHandling(async (event) => {
  validateAIConfig()

  const requestBody = await readBody(event)
  const request = validateRequest(EnhanceRequestSchema, requestBody)

  setResponseHeader(event, 'Content-Type', 'text/event-stream')
  setResponseHeader(event, 'Cache-Control', 'no-cache')
  setResponseHeader(event, 'Connection', 'keep-alive')

  const sendEvent = (payload: any) => {
    event.node.res.write(`data: ${JSON.stringify(payload)}\n\n`)
  }

  try {
    sendEvent({ type: 'analysis_start' })
    
    const parseResult = parseVueComponent(request.componentCode)
    if (!parseResult.success) {
      sendEvent({ 
        type: 'error', 
        error: { message: 'Failed to parse component', details: parseResult.errors }
      })
      event.node.res.end()
      return
    }

    const analysis = analyzeComponent(parseResult.descriptor!)
    const context = await buildAIContext(analysis, request.componentName)
    
    sendEvent({ type: 'analysis_complete', data: analysis })

    const variations: any[] = []
    const enhancementTypes = request.enhancementTypes || DEFAULT_ENHANCEMENTS

    for (let i = 0; i < VARIATION_COUNT; i++) {
      const enhancementType = enhancementTypes[i % enhancementTypes.length]
      
      sendEvent({ type: 'variation_start', variationIndex: i })

      const promptBuilders = {
        performance: buildPerformancePrompt,
        accessibility: buildAccessibilityPrompt,
        quality: buildQualityPrompt,
      }
      
      const prompt = promptBuilders[enhancementType as keyof typeof promptBuilders](
        request.componentCode,
        analysis,
        context
      )

      const aiStream = await streamText({
        model: openai(GPT_MODEL),
        prompt,
        maxTokens: MAX_TOKENS,
        temperature: TEMPERATURE,
      })

      let enhancedCode = ''
      for await (const chunk of aiStream.textStream) {
        enhancedCode += chunk
        sendEvent({ 
          type: 'variation_chunk', 
          variationIndex: i, 
          chunk 
        })
      }

      const codeMatch = enhancedCode.match(/```vue\n([\s\S]*?)\n```/)
      if (codeMatch) {
        enhancedCode = codeMatch[1]
      }

      variations.push({
        id: `enhancement-${Date.now()}-${i}`,
        type: enhancementType,
        originalCode: request.componentCode,
        enhancedCode,
        explanation: `${enhancementType.charAt(0).toUpperCase() + enhancementType.slice(1)} enhancement applied`,
        impact: 'medium',
        complexity: 'moderate',
        diffSummary: {
          additions: 0,
          deletions: 0,
          modifications: 0,
        },
      })

      sendEvent({ type: 'variation_complete', variation: variations[variations.length - 1] })
    }

    sendEvent({ 
      type: 'complete', 
      variations, 
      previews: [] 
    })

  } catch (error) {
    sendEvent({ 
      type: 'error', 
      error: { 
        message: error instanceof Error ? error.message : 'Enhancement failed' 
      }
    })
  }

  event.node.res.end()
}))

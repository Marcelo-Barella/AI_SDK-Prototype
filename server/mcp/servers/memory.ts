import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { memoryStore } from '~/server/utils/memoryStore'
import { retrieveRelevantMemories } from '~/server/utils/memoryRetrieval'

const TOOLS = [
  {
    name: 'store_enhancement',
    description: 'Stores an applied enhancement in the memory database',
    inputSchema: {
      type: 'object',
      properties: {
        originalCode: { type: 'string' },
        enhancedCode: { type: 'string' },
        enhancementType: { type: 'string', enum: ['performance', 'accessibility', 'quality'] },
        explanation: { type: 'string' },
        impact: { type: 'string', enum: ['high', 'medium', 'low'] },
        complexity: { type: 'string', enum: ['simple', 'moderate', 'complex'] },
      },
      required: ['originalCode', 'enhancedCode', 'enhancementType', 'explanation', 'impact', 'complexity'],
    },
  },
  {
    name: 'retrieve_memory',
    description: 'Retrieves relevant enhancements from memory',
    inputSchema: {
      type: 'object',
      properties: {
        componentName: { type: 'string' },
        enhancementType: { type: 'string' },
        limit: { type: 'number', default: 10 },
      },
    },
  },
  {
    name: 'update_preferences',
    description: 'Updates user preferences',
    inputSchema: {
      type: 'object',
      properties: {
        preferenceKey: { type: 'string' },
        preferenceValue: { type: 'object' },
      },
      required: ['preferenceKey', 'preferenceValue'],
    },
  },
]

const response = (content: unknown, isError = false) => ({
  content: [{ type: 'text', text: JSON.stringify(content, null, 2) }],
  ...(isError && { isError }),
})

async function handleStoreEnhancement(args: any) {
  const id = await memoryStore.storeEnhancement(args)
  return response({ success: true, id, message: 'Enhancement stored successfully' })
}

async function handleRetrieveMemory(args: any) {
  const memories = await retrieveRelevantMemories({
    componentName: args.componentName,
    enhancementType: args.enhancementType,
    limit: args.limit || 10,
  })

  return response({
    success: true,
    memories: memories.map(m => ({
      id: m.id,
      enhancementType: m.enhancementType,
      explanation: m.explanation,
      impact: m.impact,
      complexity: m.complexity,
      relevanceScore: m.relevanceScore,
      createdAt: m.createdAt,
      accessCount: m.accessCount,
    })),
    totalCount: memories.length,
  })
}

async function handleUpdatePreferences(args: any) {
  await memoryStore.updatePreference(args.preferenceKey, args.preferenceValue)
  return response({ success: true, message: 'Preferences updated successfully' })
}

const HANDLERS: Record<string, (args: any) => Promise<any>> = {
  store_enhancement: handleStoreEnhancement,
  retrieve_memory: handleRetrieveMemory,
  update_preferences: handleUpdatePreferences,
}

export function createMemoryPersistenceServer() {
  const server = new Server({ name: 'memory-persistence', version: '1.0.0' }, { capabilities: { tools: {} } })

  server.setRequestHandler('tools/list', async () => ({ tools: TOOLS }))

  server.setRequestHandler('tools/call', async (request) => {
    const { name, arguments: args } = request.params as { name: string; arguments: any }
    const handler = HANDLERS[name]

    if (!handler) return response({ error: 'Unknown tool' }, true)

    try {
      return await handler(args)
    } catch (err) {
      return response({ success: false, error: err instanceof Error ? err.message : 'Unknown error' }, true)
    }
  })

  return server
}

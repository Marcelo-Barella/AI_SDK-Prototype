import { createComponentAnalyzerServer } from '@/server/mcp/servers/component-analyzer'
import { createMemoryPersistenceServer } from '@/server/mcp/servers/memory'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { server: serverName, tool, arguments: args } = body

  try {
    let server
    if (serverName === 'component-analyzer') {
      server = createComponentAnalyzerServer()
    } else if (serverName === 'memory-persistence') {
      server = createMemoryPersistenceServer()
    } else {
      throw new Error(`Unknown MCP server: ${serverName}`)
    }

    const result = await server.request({
      method: 'tools/call',
      params: {
        name: tool,
        arguments: args,
      },
    } as any)

    return {
      success: true,
      result,
    }
  } catch (error) {
    return createError({
      statusCode: 400,
      message: error instanceof Error ? error.message : 'MCP tool execution failed',
    })
  }
})

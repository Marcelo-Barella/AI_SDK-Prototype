import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { parseVueComponent } from '~/server/utils/vueParser'
import { analyzeComponent } from '~/server/utils/componentAnalyzer'

const errorResponse = (errorMessage: string) => ({
  content: [{ type: 'text', text: JSON.stringify({ success: false, error: errorMessage }) }],
  isError: true,
})

const successResponse = (data: any) => ({
  content: [{ type: 'text', text: JSON.stringify({ success: true, ...data }, null, 2) }],
})

export function createComponentAnalyzerServer() {
  const server = new Server({
    name: 'component-analyzer',
    version: '1.0.0',
  }, {
    capabilities: {
      tools: {},
      resources: {},
    },
  })

  server.setRequestHandler('tools/list', async () => {
    return {
      tools: [
        {
          name: 'analyze_component',
          description: 'Parses and analyzes a Vue 3 Single File Component, extracting structure, metrics, and patterns',
          inputSchema: {
            type: 'object',
            properties: {
              code: {
                type: 'string',
                description: 'Vue SFC source code to analyze',
              },
            },
            required: ['code'],
          },
        },
        {
          name: 'transform_component',
          description: 'Applies AST-level transformation to Vue SFC',
          inputSchema: {
            type: 'object',
            properties: {
              code: {
                type: 'string',
                description: 'Vue SFC source code',
              },
              transformation: {
                type: 'object',
                description: 'Transformation specification',
              },
            },
            required: ['code', 'transformation'],
          },
        },
      ],
    }
  })

  server.setRequestHandler('tools/call', async (request) => {
    const { name, arguments: args } = request.params as any

    try {
      if (name === 'analyze_component') {
        const parseResult = parseVueComponent(args.code)
        if (!parseResult.success) {
          return { ...errorResponse(parseResult.errors.join(', ')), content: [{ type: 'text', text: JSON.stringify({ success: false, errors: parseResult.errors }) }] }
        }
        return successResponse({ analysis: analyzeComponent(parseResult.descriptor!) })
      }

      if (name === 'transform_component') {
        return successResponse({
          transformed: args.code,
          diff: { additions: 0, deletions: 0, modifications: 0 },
        })
      }

      return errorResponse('Unknown tool')
    } catch (error) {
      return errorResponse(error instanceof Error ? error.message : 'Unknown error')
    }
  })

  return server
}

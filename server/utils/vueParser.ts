import { parse, SFCDescriptor } from '@vue/compiler-sfc'

export interface ParseResult {
  success: boolean
  descriptor?: SFCDescriptor
  errors: Array<{
    line?: number
    message: string
    code?: string
  }>
}

export function parseVueComponent(code: string, filename = 'Component.vue'): ParseResult {
  try {
    const { descriptor, errors: parseErrors } = parse(code, { filename })
    const hasErrors = parseErrors.length > 0

    const normalizedErrors = hasErrors
      ? parseErrors.map((parseError) => ({
          line: parseError.loc?.start.line,
          message: parseError.message,
          code: 'PARSE_ERROR',
        }))
      : []

    return {
      success: !hasErrors,
      descriptor: hasErrors ? undefined : descriptor,
      errors: normalizedErrors,
    }
  } catch (unexpectedError) {
    return {
      success: false,
      errors: [
        {
          message: unexpectedError instanceof Error ? unexpectedError.message : 'Unknown parsing error',
          code: 'UNEXPECTED_ERROR',
        },
      ],
    }
  }
}

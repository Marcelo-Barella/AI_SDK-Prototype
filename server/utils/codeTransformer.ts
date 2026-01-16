import { parse } from '@vue/compiler-sfc'

export interface TransformOperation {
  type: 'replace' | 'insert' | 'delete'
  target: string
  replacement?: string
}

export interface TransformResult {
  success: boolean
  transformed?: string
  diff?: {
    additions: number
    deletions: number
    modifications: number
  }
  error?: string
}

export async function transformComponent(
  code: string,
  operations: TransformOperation[]
): Promise<TransformResult> {
  try {
    const { descriptor } = parse(code)
    
    if (!descriptor) {
      return {
        success: false,
        error: 'Failed to parse component',
      }
    }

    let transformed = code

    for (const operation of operations) {
      if (operation.type === 'replace') {
        transformed = applyReplacement(transformed, operation)
      } else if (operation.type === 'insert') {
        transformed = applyInsertion(transformed, operation)
      } else if (operation.type === 'delete') {
        transformed = applyDeletion(transformed, operation)
      }
    }

    const diff = calculateDiff(code, transformed)

    return {
      success: true,
      transformed,
      diff,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Transform failed',
    }
  }
}

function applyReplacement(code: string, operation: TransformOperation): string {
  if (operation.replacement === undefined) return code
  
  const lineRangeMatch = operation.target.match(/^(\d+)-(\d+)$/)
  if (lineRangeMatch) {
    const start = parseInt(lineRangeMatch[1], 10) - 1
    const end = parseInt(lineRangeMatch[2], 10)
    
    const lines = code.split('\n')
    lines.splice(start, end - start, ...operation.replacement.split('\n'))
    return lines.join('\n')
  }

  return code.replace(operation.target, operation.replacement)
}

function applyInsertion(code: string, operation: TransformOperation): string {
  if (!operation.replacement) return code
  return code + '\n' + operation.replacement
}

function applyDeletion(code: string, operation: TransformOperation): string {
  return code.replace(new RegExp(operation.target, 'g'), '')
}

function calculateDiff(original: string, modified: string): {
  additions: number
  deletions: number
  modifications: number
} {
  const originalLines = original.split('\n')
  const modifiedLines = modified.split('\n')

  let additions = 0
  let deletions = 0
  let modifications = 0

  const maxLen = Math.max(originalLines.length, modifiedLines.length)
  
  for (let i = 0; i < maxLen; i++) {
    const originalLine = originalLines[i]
    const modifiedLine = modifiedLines[i]

    if (originalLine === undefined) {
      additions++
    } else if (modifiedLine === undefined) {
      deletions++
    } else if (originalLine !== modifiedLine) {
      modifications++
    }
  }

  return { additions, deletions, modifications }
}

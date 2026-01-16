import type { SFCDescriptor } from '@vue/compiler-sfc'

export interface ComponentAnalysis {
  script: {
    type: 'setup' | 'standard' | null
    lang: 'ts' | 'js'
    content: string
    composables: string[]
    imports: Array<{ source: string; specifiers: string[] }>
  }
  template: {
    content: string
    directives: string[]
    components: string[]
  }
  styles: Array<{
    scoped: boolean
    lang: string
    content: string
  }>
  metrics: {
    linesOfCode: number
    cyclomaticComplexity: number
    dependencyCount: number
  }
}

export function analyzeComponent(descriptor: SFCDescriptor): ComponentAnalysis {
  const analysis: ComponentAnalysis = {
    script: {
      type: null,
      lang: 'js',
      content: '',
      composables: [],
      imports: [],
    },
    template: {
      content: '',
      directives: [],
      components: [],
    },
    styles: [],
    metrics: {
      linesOfCode: 0,
      cyclomaticComplexity: 0,
      dependencyCount: 0,
    },
  }

  const scriptBlock = descriptor.scriptSetup || descriptor.script
  if (scriptBlock) {
    analysis.script.type = descriptor.scriptSetup ? 'setup' : 'standard'
    analysis.script.lang = scriptBlock.lang || 'js'
    analysis.script.content = scriptBlock.content

    const composableRegex = /\buse[A-Z]\w+/g
    analysis.script.composables = [...new Set(scriptBlock.content.match(composableRegex) || [])]

    const importRegex = /import\s+{([^}]+)}\s+from\s+['"]([^'"]+)['"]/g
    let importMatch
    while ((importMatch = importRegex.exec(scriptBlock.content)) !== null) {
      const specifiers = importMatch[1].split(',').map((specifier) => specifier.trim())
      analysis.script.imports.push({ source: importMatch[2], specifiers })
    }

    analysis.metrics.dependencyCount = analysis.script.imports.length
    analysis.metrics.linesOfCode += scriptBlock.content.split('\n').length
  }

  if (descriptor.template) {
    analysis.template.content = descriptor.template.content

    const directiveRegex = /v-[\w-]+/g
    analysis.template.directives = [...new Set(descriptor.template.content.match(directiveRegex) || [])]

    const componentRegex = /<([A-Z][a-zA-Z0-9]*)/g
    let componentMatch
    while ((componentMatch = componentRegex.exec(descriptor.template.content)) !== null) {
      analysis.template.components.push(componentMatch[1])
    }
    analysis.template.components = [...new Set(analysis.template.components)]

    analysis.metrics.linesOfCode += descriptor.template.content.split('\n').length
  }

  descriptor.styles.forEach((style) => {
    analysis.styles.push({
      scoped: style.scoped,
      lang: style.lang || 'css',
      content: style.content,
    })
    analysis.metrics.linesOfCode += style.content.split('\n').length
  })

  const complexityRegex = /(if|else|for|while|switch|case|\?\s*:|v-if|v-else|v-for)/g
  const fullContent = `${analysis.script.content} ${analysis.template.content}`
  analysis.metrics.cyclomaticComplexity = (fullContent.match(complexityRegex) || []).length + 1

  return analysis
}

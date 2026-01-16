import type { ComponentAnalysis } from './componentAnalyzer'
import type { AIContext } from './aiContext'

export function buildPerformancePrompt(
  code: string,
  analysis: ComponentAnalysis,
  context: AIContext
): string {
  return `You are a Vue 3 performance optimization expert. Analyze this component and provide a performance-enhanced version.

Component Analysis:
- Lines of Code: ${analysis.metrics.linesOfCode}
- Complexity: ${analysis.metrics.cyclomaticComplexity}
- Composables Used: ${analysis.script.composables.join(', ') || 'none'}
- Directives: ${analysis.template.directives.join(', ') || 'none'}

Enhancement Focus:
${context.enhancementFocus.join('\n')}

Original Component:
\`\`\`vue
${code}
\`\`\`

Provide an enhanced version that:
1. Uses computed properties for expensive calculations
2. Implements proper memoization with useMemo if needed
3. Uses v-once or v-memo for static content
4. Optimizes v-for with proper :key bindings
5. Implements lazy loading where appropriate

Return ONLY the enhanced Vue component code, nothing else.`
}

export function buildAccessibilityPrompt(
  code: string,
  analysis: ComponentAnalysis,
  context: AIContext
): string {
  return `You are a Vue 3 accessibility (a11y) expert. Analyze this component and provide an accessibility-enhanced version.

Component Analysis:
- Template Components: ${analysis.template.components.join(', ') || 'none'}
- Current Directives: ${analysis.template.directives.join(', ') || 'none'}

Enhancement Focus:
${context.enhancementFocus.join('\n')}

Original Component:
\`\`\`vue
${code}
\`\`\`

Provide an enhanced version that:
1. Adds proper ARIA labels and roles
2. Implements keyboard navigation support
3. Uses semantic HTML elements
4. Adds focus management
5. Includes screen reader friendly text

Return ONLY the enhanced Vue component code, nothing else.`
}

export function buildQualityPrompt(
  code: string,
  analysis: ComponentAnalysis,
  context: AIContext
): string {
  return `You are a Vue 3 code quality expert. Analyze this component and provide a refactored version following best practices.

Component Analysis:
- Lines of Code: ${analysis.metrics.linesOfCode}
- Complexity: ${analysis.metrics.cyclomaticComplexity}
- Composables: ${analysis.script.composables.join(', ') || 'none'}
- Dependencies: ${analysis.metrics.dependencyCount}

Enhancement Focus:
${context.enhancementFocus.join('\n')}

Original Component:
\`\`\`vue
${code}
\`\`\`

Provide an enhanced version that:
1. Extracts reusable logic into composables
2. Improves naming conventions
3. Reduces code duplication
4. Simplifies complex conditionals
5. Adds proper TypeScript types if using TS

Return ONLY the enhanced Vue component code, nothing else.`
}

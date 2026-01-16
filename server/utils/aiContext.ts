import { retrieveRelevantMemories } from './memoryRetrieval'
import type { ComponentAnalysis } from './componentAnalyzer'
import type { ScoredMemory } from './memoryRetrieval'

export interface AIContext {
  componentAnalysis: ComponentAnalysis
  relevantMemories: ScoredMemory[]
  userPreferences: {
    preferredTypes: Record<string, number>
    recentPatterns: string[]
  }
  enhancementFocus: string[]
}

export async function buildAIContext(
  componentAnalysis: ComponentAnalysis,
  componentName?: string
): Promise<AIContext> {
  const memories = await retrieveRelevantMemories({
    componentName,
    limit: 10,
  })

  const userPreferences = {
    preferredTypes: {
      performance: 0.33,
      accessibility: 0.33,
      quality: 0.34,
    },
    recentPatterns: memories
      .slice(0, 5)
      .map(m => m.enhancementType),
  }

  const enhancementFocus: string[] = []
  
  if (componentAnalysis.metrics.cyclomaticComplexity > 10) {
    enhancementFocus.push('Reduce complexity')
  }
  
  if (componentAnalysis.template.directives.includes('v-for') && 
      !componentAnalysis.script.composables.includes('useVirtualList')) {
    enhancementFocus.push('Add virtualization for performance')
  }
  
  if (componentAnalysis.template.components.length > 0 && 
      componentAnalysis.template.directives.filter(d => d.startsWith('aria-')).length === 0) {
    enhancementFocus.push('Add accessibility attributes')
  }

  return {
    componentAnalysis,
    relevantMemories: memories,
    userPreferences,
    enhancementFocus,
  }
}

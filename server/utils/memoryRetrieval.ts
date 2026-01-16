import { memoryStore } from './memoryStore'
import type { EnhancementRecord } from './memoryStore'

export interface MemoryFilters {
  componentName?: string
  enhancementType?: 'performance' | 'accessibility' | 'quality'
  limit?: number
}

export interface ScoredMemory extends EnhancementRecord {
  relevanceScore: number
}

export async function retrieveRelevantMemories(
  filters: MemoryFilters
): Promise<ScoredMemory[]> {
  const memories = await memoryStore.getEnhancements({
    componentName: filters.componentName,
    enhancementType: filters.enhancementType,
    limit: 50,
  })

  const now = Math.floor(Date.now() / 1000)
  const sevenDaysAgo = now - 7 * 24 * 60 * 60

  const scoredMemories: ScoredMemory[] = memories.map((memory) => {
    let relevanceScore = 0

    if (filters.enhancementType && memory.enhancementType === filters.enhancementType) {
      relevanceScore += 10
    }

    relevanceScore += memory.accessCount * 2

    if (memory.lastAccessed > sevenDaysAgo) {
      relevanceScore += 5
    }

    return {
      ...memory,
      relevanceScore,
    }
  })

  return scoredMemories
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, filters.limit || 10)
}

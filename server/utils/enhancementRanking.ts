import type { Enhancement } from '@/types/api/enhance'
import type { AIContext } from './aiContext'

export interface RankedEnhancement extends Enhancement {
  rankingScore: number
  rankingFactors: {
    userPreferenceScore: number
    complexityScore: number
    impactScore: number
    memoryScore: number
  }
}

export function rankEnhancements(
  enhancements: Enhancement[],
  context: AIContext
): RankedEnhancement[] {
  const enhancementsWithScores: RankedEnhancement[] = enhancements.map((enhancement) => {
    const factors = {
      userPreferenceScore: calculateUserPreferenceScore(enhancement, context),
      complexityScore: calculateComplexityScore(enhancement),
      impactScore: calculateImpactScore(enhancement),
      memoryScore: calculateMemoryScore(enhancement, context),
    }

    const rankingScore = 
      factors.userPreferenceScore * 0.4 +
      factors.complexityScore * 0.2 +
      factors.impactScore * 0.3 +
      factors.memoryScore * 0.1

    return {
      ...enhancement,
      rankingScore,
      rankingFactors: factors,
    }
  })

  return enhancementsWithScores.sort((a, b) => b.rankingScore - a.rankingScore)
}

function calculateUserPreferenceScore(
  enhancement: Enhancement,
  context: AIContext
): number {
  const preference = context.userPreferences.preferredTypes[enhancement.type] || 0
  return preference * 100
}

function calculateComplexityScore(enhancement: Enhancement): number {
  const complexityMap = {
    simple: 100,
    moderate: 70,
    complex: 40,
  }
  return complexityMap[enhancement.complexity]
}

function calculateImpactScore(enhancement: Enhancement): number {
  const impactMap = {
    high: 100,
    medium: 70,
    low: 40,
  }
  return impactMap[enhancement.impact]
}

function calculateMemoryScore(
  enhancement: Enhancement,
  context: AIContext
): number {
  const recentlySeen = context.userPreferences.recentPatterns
    .slice(0, 3)
    .includes(enhancement.type)
  
  return recentlySeen ? 100 : 50
}

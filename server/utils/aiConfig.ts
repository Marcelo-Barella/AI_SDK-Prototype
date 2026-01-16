import { openai } from '@ai-sdk/openai'

export const AI_CONFIG = {
  model: 'gpt-4-turbo',
  maxTokens: 4096,
  temperature: 0.7,
  topP: 1,
  frequencyPenalty: 0,
  presencePenalty: 0,
}

export const aiModel = openai(AI_CONFIG.model)

export function validateAIConfig(): void {
  const apiKey = process.env.OPENAI_API_KEY
  
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY environment variable is not set')
  }
  
  if (!apiKey.startsWith('sk-')) {
    throw new Error('OPENAI_API_KEY appears to be invalid')
  }
}

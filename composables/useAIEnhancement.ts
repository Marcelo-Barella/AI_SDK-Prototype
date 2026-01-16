import { ref, computed } from 'vue'
import type { Enhancement, EnhanceRequest } from '~/types/api/enhance'

export function useAIEnhancement() {
  const isLoading = ref(false)
  const isAnalyzing = ref(false)
  const isGenerating = ref(false)
  const variations = ref<Enhancement[]>([])
  const previews = ref<string[]>([])
  const error = ref<string | null>(null)
  const progress = ref(0)

  async function enhance(request: EnhanceRequest) {
    isLoading.value = true
    isAnalyzing.value = true
    error.value = null
    variations.value = []
    previews.value = []
    progress.value = 0

    await $fetch('/api/ai/enhance', {
      method: 'POST',
      body: request,
      onRequestError() {
        error.value = 'Failed to start enhancement'
        isLoading.value = false
      },
      onResponseError({ response }) {
        error.value = response._data?.message || 'Enhancement failed'
        isLoading.value = false
      },
    })

    const eventSource = new EventSource(`/api/ai/enhance`)
    
    eventSource.onmessage = (event) => {
      const message = JSON.parse(event.data)
      
      switch (message.type) {
        case 'analysis_complete':
          isAnalyzing.value = false
          isGenerating.value = true
          progress.value = 20
          break
        case 'variation_complete':
          variations.value.push(message.variation)
          progress.value = 20 + (variations.value.length * 20)
          break
        case 'preview_complete':
          previews.value[message.variationIndex] = message.screenshot
          progress.value = 60 + ((previews.value.filter(p => p).length) * 13)
          break
        case 'complete':
          variations.value = message.variations
          previews.value = message.previews
          progress.value = 100
          isLoading.value = false
          isGenerating.value = false
          eventSource.close()
          break
        case 'error':
          error.value = message.error.message
          isLoading.value = false
          isAnalyzing.value = false
          isGenerating.value = false
          eventSource.close()
          break
      }
    }

    eventSource.onerror = () => {
      error.value = 'Connection lost. Please try again.'
      isLoading.value = false
      eventSource.close()
    }
  }

  const hasVariations = computed(() => variations.value.length > 0)

  return {
    isLoading,
    isAnalyzing,
    isGenerating,
    variations,
    previews,
    error,
    progress,
    hasVariations,
    enhance,
  }
}

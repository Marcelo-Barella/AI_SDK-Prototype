import { ref } from 'vue'
import type { PreviewRequest, PreviewResponse } from '~/types/api/preview'

export function useComponentPreview() {
  const isGenerating = ref(false)
  const error = ref<string | null>(null)

  async function generatePreview(request: PreviewRequest): Promise<string | null> {
    const response = await $fetch<PreviewResponse>('/api/ai/preview', {
      method: 'POST',
      body: request,
      onRequest() {
        isGenerating.value = true
        error.value = null
      },
      onResponse() {
        isGenerating.value = false
      },
      onRequestError() {
        error.value = 'Failed to generate preview'
        isGenerating.value = false
      },
      onResponseError({ response }) {
        error.value = response._data?.error || 'Preview generation failed'
        isGenerating.value = false
      },
    })

    return response.success ? response.screenshot || null : null
  }

  return {
    isGenerating,
    error,
    generatePreview,
  }
}

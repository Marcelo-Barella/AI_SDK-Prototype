import { ref } from 'vue'
import type { ApplyRequest } from '~/types/api/apply'

interface MemoryFilters {
  componentType?: string
  tags?: string[]
  limit?: number
}

export function useMemory() {
  const isLoading = ref(false)
  const errorMessage = ref<string | null>(null)

  async function storeEnhancement(enhancement: ApplyRequest) {
    await $fetch('/api/ai/apply', {
      method: 'POST',
      body: enhancement,
      onRequest() {
        isLoading.value = true
        errorMessage.value = null
      },
      onResponse() {
        isLoading.value = false
      },
      onRequestError() {
        errorMessage.value = 'Failed to store enhancement'
        isLoading.value = false
      },
      onResponseError({ response }) {
        errorMessage.value = response._data?.message || 'Storage failed'
        isLoading.value = false
      },
    })
  }

  async function retrieveMemories(filters: MemoryFilters) {
    return await $fetch('/api/memory/retrieve', {
      method: 'POST',
      body: filters,
      onRequest() {
        isLoading.value = true
        errorMessage.value = null
      },
      onResponse() {
        isLoading.value = false
      },
      onRequestError() {
        errorMessage.value = 'Memory retrieval failed'
        isLoading.value = false
      },
      onResponseError({ response }) {
        errorMessage.value = response._data?.message || 'Retrieval failed'
        isLoading.value = false
      },
    })
  }

  return {
    isLoading,
    errorMessage,
    storeEnhancement,
    retrieveMemories,
  }
}

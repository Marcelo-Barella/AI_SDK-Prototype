import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Enhancement } from '~/types/api/enhance'

export const useEnhancementStore = defineStore('enhancement', () => {
  const currentCode = ref<string>('')
  const variations = ref<Enhancement[]>([])
  const selectedVariation = ref<Enhancement | null>(null)
  const isProcessing = ref(false)

  function reset() {
    currentCode.value = ''
    variations.value = []
    selectedVariation.value = null
    isProcessing.value = false
  }

  return {
    currentCode,
    variations,
    selectedVariation,
    isProcessing,
    reset,
  }
})

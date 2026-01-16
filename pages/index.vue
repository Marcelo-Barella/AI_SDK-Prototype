<template>
  <div class="container mx-auto px-4 py-8 max-w-7xl">
    <header class="mb-8">
      <h1 class="text-4xl font-bold text-gray-900">AI Component Enhancer</h1>
      <p class="text-gray-600 mt-2">
        Enhance your Vue 3 components with AI-powered suggestions
      </p>
    </header>

    <section v-if="!hasVariations" class="mb-8">
      <EnhancementInput
        v-model="componentCode"
        @submit="handleEnhance"
      />
    </section>

    <section v-if="isLoading" class="mb-8">
      <LoadingIndicator
        :progress="progress"
        :status="loadingStatus"
      />
    </section>

    <section v-if="error" class="mb-8">
      <ErrorDisplay
        :error="error"
        :actions="[{ id: 'retry', label: 'Try Again' }]"
        @action="handleRetry"
      />
    </section>

    <section v-if="hasVariations && !isLoading" class="mb-8">
      <VariationSelector
        :variations="variations"
        :previews="previews"
        @select="(v) => store.selectedVariation = v"
      />
    </section>

    <section v-if="hasVariations" class="flex gap-4">
      <button class="btn-primary" @click="applySelected" :disabled="!selectedVariation">
        Apply Enhancement
      </button>
      <button class="btn-secondary" @click="store.reset">
        Start Over
      </button>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAIEnhancement } from '~/composables/useAIEnhancement'
import { useMemory } from '~/composables/useMemory'
import { useEnhancementStore } from '~/stores/enhancement'

const store = useEnhancementStore()
const { 
  isLoading, 
  isAnalyzing, 
  isGenerating, 
  variations, 
  previews, 
  error, 
  progress, 
  hasVariations,
  enhance 
} = useAIEnhancement()

const { storeEnhancement } = useMemory()

const componentCode = computed({
  get: () => store.currentCode,
  set: (value: string) => store.currentCode = value,
})

const selectedVariation = computed(() => store.selectedVariation)

const loadingStatus = computed(() => {
  if (isAnalyzing.value) return 'Analyzing component...'
  if (isGenerating.value) return 'Generating enhancements...'
  return 'Processing...'
})

async function handleEnhance(code: string) {
  await enhance({
    componentCode: code,
    enhancementTypes: ['performance', 'accessibility', 'quality'],
  })
  
  if (variations.value.length > 0) {
    store.variations = variations.value
  }
}

async function applySelected() {
  if (!selectedVariation.value) return

  await storeEnhancement({
    enhancementId: selectedVariation.value.id,
    originalCode: selectedVariation.value.originalCode,
    enhancedCode: selectedVariation.value.enhancedCode,
    enhancementType: selectedVariation.value.type,
    explanation: selectedVariation.value.explanation,
    impact: selectedVariation.value.impact,
    complexity: selectedVariation.value.complexity,
  })

  alert('Enhancement applied successfully!')
}

function handleRetry() {
  error.value = null
  handleEnhance(componentCode.value)
}
</script>

<style scoped>
.container {
  min-height: 100vh;
}
</style>

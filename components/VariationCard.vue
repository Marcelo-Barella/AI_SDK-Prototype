<template>
  <div
    class="variation-card"
    :class="{ 'selected': isSelected, 'expanded': isExpanded }"
    role="button"
    tabindex="0"
    :aria-label="`Enhancement option ${index + 1}: ${variation.type}`"
    @click="emit('select')"
    @keydown.enter="emit('select')"
    @keydown.space.prevent="emit('select')"
  >
    <div class="preview-container">
      <PreviewFrame
        :screenshot="preview"
        :alt="`Preview of ${variation.type} enhancement`"
      />
    </div>

    <div class="details">
      <h3 class="title">
        {{ formatTitle(variation.type) }}
      </h3>
      <p class="explanation">
        {{ variation.explanation }}
      </p>

      <div class="metrics">
        <span :class="`badge badge-${variation.impact}`">
          Impact: {{ variation.impact }}
        </span>
        <span :class="`badge-${variation.complexity}`">
          Complexity: {{ variation.complexity }}
        </span>
      </div>

      <button
        class="expand-btn"
        @click.stop="toggleExpand"
        :aria-expanded="isExpanded"
      >
        {{ isExpanded ? 'Hide' : 'Show' }} Code Changes
      </button>
    </div>

    <div v-if="isExpanded" class="diff-container">
      <DiffViewer
        :original="variation.originalCode"
        :modified="variation.enhancedCode"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { Enhancement } from '~/types/api/enhance'

const props = defineProps<{
  variation: Enhancement
  preview: string
  index: number
  isSelected?: boolean
}>()

const emit = defineEmits<{
  select: []
  expand: [expanded: boolean]
}>()

const isExpanded = ref(false)

function toggleExpand() {
  isExpanded.value = !isExpanded.value
  emit('expand', isExpanded.value)
}

function formatTitle(type: string): string {
  return type.charAt(0).toUpperCase() + type.slice(1) + ' Enhancement'
}
</script>

<style scoped>
.variation-card {
  @apply border-2 border-gray-300 rounded-lg p-4 cursor-pointer transition-all;
  @apply hover:border-primary-500 hover:shadow-lg;
}

.variation-card.selected {
  @apply border-primary-600 bg-primary-50;
}

.preview-container {
  @apply w-full mb-4;
}

.details {
  @apply space-y-2;
}

.title {
  @apply text-xl font-semibold text-gray-900;
}

.explanation {
  @apply text-sm text-gray-700;
}

.metrics {
  @apply flex gap-2 flex-wrap;
}

.badge {
  @apply px-2 py-1 text-xs font-medium rounded;
}

.expand-btn {
  @apply mt-2 text-sm text-primary-600 hover:underline;
}

.diff-container {
  @apply mt-4 border-t pt-4;
}
</style>

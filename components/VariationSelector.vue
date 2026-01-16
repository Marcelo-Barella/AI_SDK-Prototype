<template>
  <div class="w-full">
    <h2 class="text-2xl font-bold mb-6">Select an Enhancement</h2>
    
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <VariationCard
        v-for="(variation, index) in variations"
        :key="variation.id"
        :variation="variation"
        :preview="previews[index] || ''"
        :index="index"
        :is-selected="selectedIndex === index"
        @select="handleSelect(index)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Enhancement } from '~/types/api/enhance'

const props = defineProps<{
  variations: Enhancement[]
  previews: string[]
}>()

const emit = defineEmits<{
  select: [enhancement: Enhancement]
}>()

const selectedIndex = ref<number | null>(null)

function handleSelect(index: number) {
  selectedIndex.value = index
  emit('select', props.variations[index])
}
</script>

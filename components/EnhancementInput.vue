<template>
  <div class="card">
    <h2 class="text-2xl font-bold mb-4">Paste Your Component</h2>
    
    <textarea
      :value="modelValue"
      class="input font-mono text-sm min-h-[300px]"
      placeholder="Paste your Vue 3 component code here..."
      @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    />
    
    <div class="mt-4 flex gap-2">
      <button
        class="btn-primary"
        :disabled="!modelValue || modelValue.length < 10"
        @click="emit('submit', modelValue)"
      >
        Enhance Component
      </button>
      
      <button class="btn-secondary" @click="emit('update:modelValue', '')">
        Clear
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  modelValue?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  submit: [code: string]
}>()
</script>

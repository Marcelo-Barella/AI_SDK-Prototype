<template>
  <div class="card border-danger-500 bg-danger-50">
    <div class="flex items-start gap-3">
      <svg class="w-6 h-6 text-danger-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div class="flex-1">
        <h3 class="font-semibold text-danger-800">Error</h3>
        <p class="text-danger-700 mt-1">{{ error }}</p>
        <div v-if="actions?.length" class="mt-3 flex gap-2">
          <button
            v-for="action in actions"
            :key="action.label"
            class="btn-secondary text-sm"
            @click="emit('action', action.id)"
          >
            {{ action.label }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  error: string
  actions?: Array<{ id: string; label: string }>
}>()

const emit = defineEmits<{
  action: [id: string]
}>()
</script>

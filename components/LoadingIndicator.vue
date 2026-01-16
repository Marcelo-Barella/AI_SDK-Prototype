<template>
  <div class="card flex items-center gap-4">
    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
    <div class="flex-1">
      <p class="font-medium">{{ status }}</p>
      <div class="w-full bg-gray-200 rounded-full h-2 mt-2 relative overflow-hidden">
        <div class="absolute inset-0 bg-primary-600 transition-all duration-300" :style="{ width: `${progress}%` }" />
      </div>
      <p class="text-sm text-gray-600 mt-1">{{ progress }}%</p>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  progress: number
  status: string
}>()
</script>

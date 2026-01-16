<template>
  <div class="w-full grid grid-cols-2 gap-4">
    <div>
      <h4 class="font-semibold text-sm mb-2">Original</h4>
      <pre class="code-block"><code>{{ original }}</code></pre>
    </div>
    <div>
      <h4 class="font-semibold text-sm mb-2">Enhanced</h4>
      <pre class="code-block"><code>{{ modified }}</code></pre>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  original: string
  modified: string
}>()
</script>

<style scoped>
.code-block {
  @apply bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm font-mono;
  max-height: 400px;
}
</style>

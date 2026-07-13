<script setup lang="ts">
defineProps<{
  error: string | null;
}>();

defineEmits<{
  (e: 'retry'): void;
}>();
</script>

<template>
  <div v-if="error" class="error-container">
    <p class="error-text">{{ error }}</p>
    <button class="retry-button" @click="$emit('retry')">
      Повторить
    </button>
  </div>
</template>

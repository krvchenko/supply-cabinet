<template>
  <div v-if="loading" class="loading-container">
    <div class="spinner"></div>
    <p v-if="text" class="loading-text">{{ text }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  loading?: boolean
  text?: string
}>()
</script>

<style scoped>
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
}
.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #eef0f3;
  border-top: 4px solid #2f7fd6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
.loading-text {
  margin-top: 16px;
  color: var(--text-2);
  font-size: 14px;
}
</style>
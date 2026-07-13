<template>
  <div class="app">
    <AppHeader />
    <div class="main">
      <div class="content">
        <router-view />
        <AppFooter />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
</script>
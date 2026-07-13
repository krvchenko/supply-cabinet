<script setup lang="ts">

import { computed } from 'vue'

const props = defineProps<{
  segments: Array<{
    label: string
    count: number
    color: string
  }>
}>()

const total = computed(() => props.segments.reduce((sum, s) => sum + s.count, 0))

const items = computed(() =>
  props.segments.map(s => ({
    label: s.label,
    count: s.count,
    color: s.color,
    pct: total.value > 0 ? (s.count / total.value) * 100 : 0,
  })),
)
</script>

<template>
  <div class="stage-bar">
    <span
      v-for="seg in items"
      :key="seg.label"
      :style="{ width: seg.pct + '%', background: seg.color }"
      :title="`${seg.label} — ${seg.count}`"
    />
  </div>
</template>

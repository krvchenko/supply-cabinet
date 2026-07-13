<template>
  <span class="st" :class="colorClass">
    <span v-html="iconHtml"></span>
    {{ status }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import iconSent from '@/assets/icons/sent.svg?raw'
import iconPayment from '@/assets/icons/payment.svg?raw'
import iconTransit from '@/assets/icons/transit.svg?raw'
import iconDelivered from '@/assets/icons/delivered.svg?raw'
import iconCancelled from '@/assets/icons/cancelled.svg?raw'
import iconProcessing from '@/assets/icons/processing.svg?raw'
import iconClarification from '@/assets/icons/clarification.svg?raw'

const props = defineProps<{
  status: string
}>()

const statusMap: Record<string, { color: string; icon: string }> = {
  'отправлено КП': { color: 'blue', icon: iconSent },
  'к оплате': { color: 'sand', icon: iconPayment },
  'в пути': { color: 'blue', icon: iconTransit },
  'отгружено': { color: 'green', icon: iconDelivered },
  'отмена': { color: 'pink', icon: iconCancelled },
  'обработка': { color: 'slate', icon: iconProcessing },
  'уточнение': { color: 'orange', icon: iconClarification },
}

const colorClass = computed(() => statusMap[props.status]?.color || 'blue')
const iconHtml = computed(() => statusMap[props.status]?.icon || '')
</script>
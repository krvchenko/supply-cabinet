<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  currentPage: number
  totalCount: number
  limit: number
}>()

const emit = defineEmits<{
  (e: 'page-change', page: number): void
}>()

const totalPages = computed(() => Math.max(1, Math.ceil(props.totalCount / props.limit)))

const visible = computed(() => props.totalCount > props.limit)

const from = computed(() => (props.currentPage - 1) * props.limit + 1)
const to = computed(() => Math.min(props.currentPage * props.limit, props.totalCount))


const pageNumbers = computed(() => {
  const pages: (number | 'ellipsis')[] = []
  const total = totalPages.value
  const cur = props.currentPage

  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i)
    return pages
  }

  pages.push(1)

  if (cur > 3) pages.push('ellipsis')

  const start = Math.max(2, cur - 1)
  const end = Math.min(total - 1, cur + 1)
  for (let i = start; i <= end; i++) pages.push(i)

  if (cur < total - 2) pages.push('ellipsis')

  pages.push(total)
  return pages
})

const prev = () => { if (props.currentPage > 1) emit('page-change', props.currentPage - 1) }
const next = () => { if (props.currentPage < totalPages.value) emit('page-change', props.currentPage + 1) }
const go = (page: number) => { if (page !== props.currentPage) emit('page-change', page) }
</script>

<template>
  <div v-if="visible" class="pag-wrap">
    <div class="pag-bar">
      <button
        class="pag-btn pag-nav"
        :disabled="currentPage <= 1"
        @click="prev"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M15 6l-6 6 6 6" />
        </svg>
        Назад
      </button>

      <template v-for="(p, idx) in pageNumbers" :key="idx">
        <span v-if="p === 'ellipsis'" class="pag-ell">…</span>
        <button
          v-else
          class="pag-btn pag-num"
          :class="{ active: p === currentPage }"
          @click="go(p)"
        >
          {{ p }}
        </button>
      </template>

      <button
        class="pag-btn pag-nav"
        :disabled="currentPage >= totalPages"
        @click="next"
      >
        Вперёд
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </button>
    </div>
    <div class="pag-info">
      Показано {{ from }}–{{ to }} из {{ totalCount }}
    </div>
  </div>
</template>

<style scoped>
.pag-wrap {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 24px;
  border-top: 1px solid var(--border-soft);
}

.pag-bar {
  display: flex;
  align-items: center;
  gap: 4px;
}

.pag-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 7px 12px;
  border-radius: 20px;
  border: 1px solid var(--border);
  background: #fff;
  color: var(--text-2);
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s ease;
  line-height: 1;
  white-space: nowrap;
}

.pag-btn:hover:not(:disabled) {
  background: #f5f7fa;
}

.pag-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.pag-btn.pag-num {
  min-width: 36px;
  justify-content: center;
  padding: 7px 6px;
}

.pag-btn.pag-num.active {
  background: var(--active-bg);
  border-color: transparent;
  color: var(--blue-strong);
}

.pag-nav svg {
  width: 14px;
  height: 14px;
}

.pag-ell {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  color: var(--text-3);
  font-weight: 600;
  font-size: 14px;
}

.pag-info {
  font-size: 13px;
  color: var(--text-3);
  font-weight: 500;
}
</style>

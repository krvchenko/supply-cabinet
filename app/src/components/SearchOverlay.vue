<template>
  <div
    v-if="searchStore.open"
    class="search-backdrop"
    @click="searchStore.close()"
    @keydown.escape="searchStore.close()"
  />

  <transition name="search-drop">
    <div
      v-if="searchStore.open"
      class="search-overlay"
      @click.stop
    >
      
      <div v-if="searchStore.loading" class="so-loading">
        <div class="so-spinner" />
        <span>Поиск…</span>
      </div>

      
      <div v-else-if="searchStore.error" class="so-error">
        {{ searchStore.error }}
      </div>

      
      <template v-else-if="searchStore.hasResults">
        
        <div v-if="searchStore.results.requests.length" class="so-group">
          <div class="so-group-title">Заявки</div>
          <div
            v-for="(item, idx) in searchStore.results.requests.slice(0, 5)"
            :key="'req-' + item.id"
            class="so-item"
            :class="{ highlighted: isHighlighted('req', idx) }"
            @click="navigate('/request/' + item.id, item.n)"
          >
            <div class="so-item-main">
              <span class="so-item-name">{{ item.n }}</span>
              <span class="so-item-desc">{{ item.item }}</span>
            </div>
            <span class="so-item-meta">{{ item.sum }}</span>
          </div>
          <div
            v-if="searchStore.results.requests.length > 5"
            class="so-more"
            @click="navigate('/')"
          >
            Все заявки — {{ searchStore.results.requests.length }}
          </div>
        </div>

        
        <div v-if="searchStore.results.coItems.length" class="so-group">
          <div class="so-group-title">Коммерческие предложения</div>
          <div
            v-for="(item, idx) in searchStore.results.coItems.slice(0, 5)"
            :key="'kp-' + item.id"
            class="so-item"
            :class="{ highlighted: isHighlighted('kp', idx) }"
            @click="navigate('/cp/' + item.id, item.request)"
          >
            <div class="so-item-main">
              <span class="so-item-name">{{ item.request }}</span>
              <span class="so-item-desc">{{ item.item }} · {{ item.brand }}</span>
            </div>
            <span class="so-item-meta">{{ item.sum }}</span>
          </div>
          <div
            v-if="searchStore.results.coItems.length > 5"
            class="so-more"
            @click="navigate('/cp')"
          >
            Все КП — {{ searchStore.results.coItems.length }}
          </div>
        </div>

        
        <div v-if="searchStore.results.docs.length" class="so-group">
          <div class="so-group-title">Документы</div>
          <div
            v-for="(doc, idx) in searchStore.results.docs.slice(0, 5)"
            :key="'doc-' + doc.id"
            class="so-item"
            :class="{ highlighted: isHighlighted('doc', idx) }"
            @click="navigate('/docs')"
          >
            <div class="so-item-main">
              <span class="so-item-name">{{ doc.name }}</span>
              <span class="so-item-desc">{{ doc.request }} · {{ doc.item }}</span>
            </div>
            <span class="so-item-meta">{{ doc.typeLabel }}</span>
          </div>
          <div
            v-if="searchStore.results.docs.length > 5"
            class="so-more"
            @click="navigate('/docs')"
          >
            Все документы — {{ searchStore.results.docs.length }}
          </div>
        </div>
      </template>

      
      <div v-else-if="searchStore.query && !searchStore.loading" class="so-empty">
        Ничего не найдено по запросу «{{ searchStore.query }}»
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useSearchStore } from '@/store/search'

const props = defineProps<{
  highlightIndex: number
}>()

const router = useRouter()
const searchStore = useSearchStore()

const reqStart = 0
const coStart = computed(() => Math.min(searchStore.results.requests.length, 5))
const docStart = computed(() => coStart.value + Math.min(searchStore.results.coItems.length, 5))

function isHighlighted(section: 'req' | 'kp' | 'doc', idx: number): boolean {
  const base = section === 'req' ? reqStart
    : section === 'kp' ? coStart.value
    : docStart.value
  return props.highlightIndex === base + idx
}

function navigate(path: string, _label?: string) {
  searchStore.close()
  searchStore.clearSearch()
  router.push(path)
}
</script>

<style scoped>
.search-backdrop {
  position: fixed;
  inset: 0;
  z-index: 99;
}

.search-overlay {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  z-index: 100;
  background: #fff;
  border: 1px solid #e2e7f0;
  border-radius: 14px;
  box-shadow: 0 8px 30px rgba(20, 30, 50, 0.12);
  max-height: 480px;
  overflow-y: auto;
  padding: 8px 0;
}


.search-drop-enter-active,
.search-drop-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.search-drop-enter-from,
.search-drop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}


.so-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 32px 20px;
  color: var(--text-2);
  font-size: 13.5px;
}

.so-spinner {
  width: 20px;
  height: 20px;
  border: 2.5px solid #eef0f3;
  border-top-color: #2f7fd6;
  border-radius: 50%;
  animation: so-spin 0.7s linear infinite;
}

@keyframes so-spin {
  to { transform: rotate(360deg); }
}


.so-error {
  text-align: center;
  padding: 24px 20px;
  color: #c0563a;
  font-size: 13.5px;
}


.so-empty {
  text-align: center;
  padding: 32px 20px;
  color: var(--text-3);
  font-size: 13.5px;
}


.so-group {
  padding: 6px 0;
}

.so-group + .so-group {
  border-top: 1px solid #f0f2f5;
}

.so-group-title {
  padding: 8px 18px 4px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--text-3);
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.so-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 18px;
  cursor: pointer;
  transition: background 0.1s;
}

.so-item:hover {
  background: #f5f8fc;
}

.so-item.highlighted {
  background: #e8eef7;
}

.so-item-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.so-item-name {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.so-item-desc {
  font-size: 12px;
  color: var(--text-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.so-item-meta {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-2);
  white-space: nowrap;
  flex-shrink: 0;
}

.so-more {
  padding: 8px 18px;
  font-size: 12.5px;
  font-weight: 600;
  color: #4a72b0;
  cursor: pointer;
  transition: background 0.1s;
}

.so-more:hover {
  background: #f5f8fc;
}
</style>

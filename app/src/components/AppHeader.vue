<template>
  <header class="header">
    <div class="h-left">
      <div class="brand">
        <div class="brand-logo">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M15.5 7.5c-.6-1.3-1.9-2-3.6-2-2.2 0-3.7 1.1-3.7 2.8 0 1.6 1.2 2.3 3.3 2.8 2.4.5 3 .9 3 1.8 0 1-.9 1.6-2.3 1.6-1.5 0-2.5-.7-2.9-1.9" stroke="#fff" stroke-width="1.8" stroke-linecap="round" />
          </svg>
        </div>
        <div class="brand-name">Система Снабжения</div>
      </div>
      <div class="h-search-wrap">
        <div class="h-search" @click.stop>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4-4" />
          </svg>
          <input
            ref="searchInput"
            v-model="searchStore.query"
            placeholder="Поиск по кабинету: заявки, КП, документы..."
            @input="searchStore.debouncedSearch(searchStore.query)"
            @focus="searchStore.openPanel()"
            @keydown.escape="searchStore.close()"
            @keydown.down.prevent="highlightNext()"
            @keydown.up.prevent="highlightPrev()"
            @keydown.enter.prevent="activateHighlighted()"
          />
          <button
            v-if="searchStore.query"
            class="h-search-clear"
            @click="searchStore.clearSearch(); searchInput?.focus()"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 6l12 12M18 6l-12 12" />
            </svg>
          </button>
        </div>
        <SearchOverlay :highlightIndex="highlightIndex" />
      </div>
    </div>

    <div class="h-center">
      <nav class="hnav">
        <router-link to="/" class="hnav-item" active-class="active">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
          <span class="lbl">Главная</span>
          <span class="nav-count">
            <span class="nc-total">42</span>
            <span class="nc-sep">/</span>
            <span class="nc-unread">12</span>
          </span>
        </router-link>
        <router-link to="/cp" class="hnav-item" active-class="active">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M7 3h7l4 4v14H7z" />
            <path d="M14 3v4h4" />
          </svg>
          <span class="lbl">КП</span>
          <span class="nav-count">
            <span class="nc-total">16</span>
            <span class="nc-sep">/</span>
            <span class="nc-unread">9</span>
          </span>
        </router-link>
        <router-link to="/orders" class="hnav-item" active-class="active">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
            <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
          </svg>
          <span class="lbl">Заказы</span>
          <span class="nav-count">
            <span class="nc-total">14</span>
            <span class="nc-sep">/</span>
            <span class="nc-unread">1</span>
          </span>
        </router-link>
        <router-link to="/docs" class="hnav-item" active-class="active">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <rect x="8" y="4" width="12" height="15" rx="2" />
            <path d="M4 8v11a2 2 0 002 2h9" />
          </svg>
          <span class="lbl">Документы</span>
          <span class="nav-count">
            <span class="nc-total">27</span>
          </span>
        </router-link>
      </nav>
    </div>

    <div class="h-right">
      <div class="h-comm">
        <router-link to="/chat" class="hnav-item" active-class="active">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
            <path d="M4 5h16v11H8l-4 4z" />
          </svg>
          <span class="lbl">Чат</span>
          <span class="nav-count">
            <span class="nc-unread">9</span>
          </span>
        </router-link>
        <div class="dd" :class="{ open: dropdowns['comm'] }">
          <button class="btn-link-comm" @click="toggleDropdown('comm')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
              <path d="M3 11a9 9 0 0118 0M3 11v3a2 2 0 002 2h1v-5H5a2 2 0 00-2 2zM21 11v3a2 2 0 01-2 2h-1v-5h1a2 2 0 012 2zM12 20h3" />
            </svg>
            <span class="lbl">Связь</span>
          </button>
          <div class="dd-menu">
            <button class="dd-item" @click="callManager">Вызвать менеджера</button>
            <button class="dd-item" @click="$router.push('/chat')">Написать в чат</button>
            <div class="dd-sep"></div>
            <button class="dd-item danger">Пожаловаться</button>
          </div>
        </div>
      </div>

      <div class="dd" :class="{ open: dropdowns['user'] }">
        <div class="user" @click="toggleDropdown('user')">
          <div class="user-txt">
            <div class="user-name">{{ user.name }}</div>
            <div class="user-company">{{ user.company }}</div>
          </div>
          <div class="avatar-logo">
            <img :src="'/logo.png'" alt="Company logo" />
          </div>
          <div class="chev">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </div>
        </div>
        <div class="dd-menu">
          <button class="dd-item">Профиль</button>
          <button class="dd-item" @click="$router.push('/docs')">Документы</button>
          <button class="dd-item">Поддержка</button>
          <div class="dd-sep"></div>
          <button class="dd-item danger">Выйти</button>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/store/app'
import { useUIStore } from '@/store/ui'
import { useSearchStore } from '@/store/search'
import SearchOverlay from './SearchOverlay.vue'

const router = useRouter()
const appStore = useAppStore()
const uiStore = useUIStore()
const searchStore = useSearchStore()

const user = computed(() => appStore.user)
const dropdowns = computed(() => uiStore.dropdowns)
const searchInput = ref<HTMLInputElement | null>(null)

function handleKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault()
    searchInput.value?.focus()
  }
}
onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))

const highlightIndex = ref(-1)

watch(() => searchStore.totalResults, () => {
  highlightIndex.value = -1
})

const flatResults = computed(() => {
  const items: { path: string; label: string }[] = []
  for (const req of searchStore.results.requests.slice(0, 5)) {
    items.push({ path: `/request/${req.id}`, label: req.n })
  }
  for (const co of searchStore.results.coItems.slice(0, 5)) {
    items.push({ path: `/cp/${co.id}`, label: co.request })
  }
  for (const doc of searchStore.results.docs.slice(0, 5)) {
    items.push({ path: '/docs', label: doc.name })
  }
  return items
})

function highlightNext() {
  if (!flatResults.value.length) return
  highlightIndex.value = (highlightIndex.value + 1) % flatResults.value.length
}

function highlightPrev() {
  if (!flatResults.value.length) return
  highlightIndex.value = highlightIndex.value <= 0
    ? flatResults.value.length - 1
    : highlightIndex.value - 1
}

function activateHighlighted() {
  if (highlightIndex.value >= 0 && highlightIndex.value < flatResults.value.length) {
    const item = flatResults.value[highlightIndex.value]
    searchStore.clearSearch()
    router.push(item.path)
    highlightIndex.value = -1
  }
}

const toggleDropdown = (id: string) => {
  uiStore.toggleDropdown(id)
}

const callManager = () => {
  alert('Менеджер получит уведомление и свяжется с вами.')
  uiStore.closeDropdowns()
}
</script>

<style scoped>
.h-search-wrap {
  position: relative;
  width: 280px;
  flex-shrink: 0;
}

.h-search-wrap .h-search {
  width: 100%;
}

.h-search-clear {
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-3);
  padding: 4px;
  border-radius: 6px;
  flex-shrink: 0;
}

.h-search-clear:hover {
  color: var(--text);
  background: #eef0f3;
}

.h-search-clear svg {
  width: 16px;
  height: 16px;
}
</style>
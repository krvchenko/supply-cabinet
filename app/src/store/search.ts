import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { endpoints } from '@/api/endpoints'
import type { RequestRow, COItem, Doc } from '@/types'

export interface SearchResults {
  requests: RequestRow[]
  coItems: COItem[]
  docs: Doc[]
}

export const useSearchStore = defineStore('search', () => {
  const query = ref('')
  const results = ref<SearchResults>({ requests: [], coItems: [], docs: [] })
  const loading = ref(false)
  const error = ref<string | null>(null)
  const open = ref(false)

  let abortController: AbortController | null = null
  let debounceTimer: ReturnType<typeof setTimeout> | null = null

  const totalResults = computed(() =>
    results.value.requests.length +
    results.value.coItems.length +
    results.value.docs.length
  )

  const hasResults = computed(() => totalResults.value > 0)

  function debouncedSearch(q: string) {

    if (debounceTimer) clearTimeout(debounceTimer)

    query.value = q

    if (!q.trim()) {
      results.value = { requests: [], coItems: [], docs: [] }
      loading.value = false
      error.value = null
      open.value = false
      return
    }

    if (abortController) abortController.abort()

    loading.value = true
    error.value = null
    open.value = true

    debounceTimer = setTimeout(async () => {
      const controller = new AbortController()
      abortController = controller

      try {
        const data = await endpoints.searchAll(q.trim(), controller.signal)

        if (!controller.signal.aborted) {
          results.value = data
          loading.value = false
        }
      } catch (err: any) {
        if (err?.name !== 'CanceledError' && err?.code !== 'ERR_CANCELED') {
          error.value = 'Ошибка поиска'
          loading.value = false
        }
      }
    }, 300)
  }

  function clearSearch() {
    if (debounceTimer) clearTimeout(debounceTimer)
    if (abortController) abortController?.abort()
    query.value = ''
    results.value = { requests: [], coItems: [], docs: [] }
    loading.value = false
    error.value = null
    open.value = false
  }

  function close() {
    open.value = false
  }

  function openPanel() {
    if (query.value.trim()) {
      open.value = true
    }
  }

  return {
    query,
    results,
    loading,
    error,
    open,
    totalResults,
    hasResults,
    debouncedSearch,
    clearSearch,
    close,
    openPanel,
  }
})

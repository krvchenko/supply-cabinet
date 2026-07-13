import { computed } from 'vue'
import { useDataStore } from '@/store/data'

export function useData() {
  const store = useDataStore()

  const isLoading = computed(() => store.loading)
  const error = computed(() => store.error)

  const fetchAllData = async () => {
    await store.fetchAllData()
  }

  return {
    coItems: computed(() => store.coItems),
    isLoading,
    error,
    fetchAllData,
  }
}
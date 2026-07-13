import { defineStore } from 'pinia'

export const useUIStore = defineStore('ui', {
  state: () => ({
    homeFilter: 'all' as string,
    coFilter: 'all' as string,
    dropdowns: {} as Record<string, boolean>,
  }),

  actions: {
    toggleDropdown(id: string) {
      this.dropdowns = { ...this.dropdowns, [id]: !this.dropdowns[id] }
    },
    closeDropdowns() {
      this.dropdowns = {}
    },
    setFilter(section: 'home' | 'co', value: string) {
      if (section === 'home') this.homeFilter = value
      else if (section === 'co') this.coFilter = value
    },
  },
})
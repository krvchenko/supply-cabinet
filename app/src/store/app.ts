import { defineStore } from 'pinia'

interface User {
  name: string
  company: string
}

export const useAppStore = defineStore('app', {
  state: (): { user: User } => ({
    user: {
      name: 'Малых Кирилл Александрович',
      company: 'АО «АЭРОПОРТ КОЛЬЦОВО»',
    },
  }),
})
import { defineStore } from 'pinia'
import { endpoints } from '@/api/endpoints'
import type { RequestRow, COItem, Order, Doc, Chat, Message } from '@/types'

interface DataState {
  requests: RequestRow[]
  coItems: COItem[]
  orders: Order[]
  docs: Doc[]
  chats: Chat[]
  messages: Message[]
  coCardItems: [string, number][]
  loading: boolean
  error: string | null

  limit: number
  coPage: number
  coTotalCount: number
  coTotalSum: number
  coLoading: boolean
  ordersPage: number
  ordersTotalCount: number
  ordersLoading: boolean
  ordersTotalSum: number
  docsPage: number
  docsTotalCount: number
  docsLoading: boolean
  docsTotalSum: number
  coStatusCounts: Record<string, number>
  coUnreadCounts: Record<string, number>
  ordersStatusCounts: Record<string, number>
  docsTypeCounts: Record<string, number>
}

export const useDataStore = defineStore('data', {
  state: (): DataState => ({
    requests: [],
    coItems: [],
    orders: [],
    docs: [],
    chats: [],
    messages: [],
    coCardItems: [],
    loading: false,
    error: null,

    limit: 10,
    coPage: 1,
    coTotalCount: 0,
    coTotalSum: 0,
    coLoading: false,
    ordersPage: 1,
    ordersTotalCount: 0,
    ordersLoading: false,
    ordersTotalSum: 0,
    docsPage: 1,
    docsTotalCount: 0,
    docsLoading: false,
    docsTotalSum: 0,
    coStatusCounts: {},
    coUnreadCounts: {},
    ordersStatusCounts: {},
    docsTypeCounts: {},
  }),

  getters: {
    getRequestById: (state) => (id: number) => {
      return state.requests.find(r => r.id === id)
    },
  },

  actions: {
    async fetchAllData() {
      this.loading = true
      this.error = null
      try {
        await Promise.all([
          this.fetchRequests(),
          this.fetchCOItems(),
          this.fetchOrders(),
          this.fetchDocs(),
          this.fetchChats(),
          this.fetchMessages(),
          this.fetchCOCardItems(),
        ])
      } catch (error) {
        this.error = 'Ошибка загрузки данных'
        console.error('Failed to fetch data:', error)
      } finally {
        this.loading = false
      }
    },

    async fetchRequests() {
      try {
        const response = await endpoints.getRequests()
        this.requests = response.data
      } catch (error) {
        console.error('Failed to fetch requests:', error)
        throw error
      }
    },

    async fetchCOItems() {
      try {
        const response = await endpoints.getCOItems()
        this.coItems = response.data
      } catch (error) {
        console.error('Failed to fetch KP items:', error)
        throw error
      }
    },

    async fetchOrders() {
      try {
        const response = await endpoints.getOrders()
        this.orders = response.data
      } catch (error) {
        console.error('Failed to fetch orders:', error)
        throw error
      }
    },

    async fetchDocs() {
      try {
        const response = await endpoints.getDocs()
        this.docs = response.data
      } catch (error) {
        console.error('Failed to fetch docs:', error)
        throw error
      }
    },

    async fetchChats() {
      try {
        const response = await endpoints.getChats()
        this.chats = response.data
      } catch (error) {
        console.error('Failed to fetch chats:', error)
        throw error
      }
    },

    async fetchMessages() {
      try {
        const response = await endpoints.getMessages()
        this.messages = response.data
      } catch (error) {
        console.error('Failed to fetch messages:', error)
        throw error
      }
    },

    async fetchCOCardItems() {
      try {
        const response = await endpoints.getCOCardItems()
        this.coCardItems = response.data
      } catch (error) {
        console.error('Failed to fetch KP card items:', error)
        throw error
      }
    },

    async fetchRequestById(id: string) {
      try {
        const response = await endpoints.getRequestById(id)
        return response.data
      } catch (error) {
        console.error(`Failed to fetch request ${id}:`, error)
        throw error
      }
    },

    async fetchCOItemById(id: string) {
      try {
        const response = await endpoints.getCOItemById(id)
        return response.data
      } catch (error) {
        console.error(`Failed to fetch KP item ${id}:`, error)
        throw error
      }
    },


    async fetchCOPage(page: number, status?: string) {
      this.coLoading = true
      this.error = null
      try {
        const params: Record<string, string | number> = { _page: page, _limit: this.limit }
        if (status && status !== 'all') params.status = status
        const [response, totals] = await Promise.all([
          endpoints.getCOItemsPaginated(params),
          endpoints.getCOItemsTotals().catch(() => ({ data: { sum: 0, statusCounts: {}, unreadCounts: {} } })),
        ])
        this.coItems = response.data
        this.coTotalCount = parseInt(response.headers['x-total-count'] as string || '0', 10)
        this.coTotalSum = totals.data.sum
        this.coStatusCounts = totals.data.statusCounts || {}
        this.coUnreadCounts = totals.data.unreadCounts || {}
        this.coPage = page
      } catch (error) {
        this.error = 'Ошибка загрузки КП'
        console.error('Failed to fetch KP page:', error)
      } finally {
        this.coLoading = false
      }
    },

    async fetchOrdersPage(page: number, filters?: Record<string, string>) {
      this.ordersLoading = true
      this.error = null
      try {
        const params: Record<string, string | number> = { _page: page, _limit: this.limit }
        if (filters) {
          Object.entries(filters).forEach(([k, v]) => { params[k] = v })
        }
        const [response, totals] = await Promise.all([
          endpoints.getOrdersPaginated(params),
          endpoints.getOrdersTotals().catch(() => ({ data: { sum: 0, statusCounts: {} } })),
        ])
        this.orders = response.data
        this.ordersTotalCount = parseInt(response.headers['x-total-count'] as string || '0', 10)
        this.ordersTotalSum = totals.data.sum
        this.ordersStatusCounts = totals.data.statusCounts || {}
        this.ordersPage = page
      } catch (error) {
        this.error = 'Ошибка загрузки заказов'
        console.error('Failed to fetch orders page:', error)
      } finally {
        this.ordersLoading = false
      }
    },

    async fetchDocsPage(page: number, type?: string) {
      this.docsLoading = true
      this.error = null
      try {
        const params: Record<string, string | number> = { _page: page, _limit: this.limit }
        if (type && type !== 'all') params.type = type
        const [response, totals] = await Promise.all([
          endpoints.getDocsPaginated(params),
          endpoints.getDocsTotals().catch(() => ({ data: { sum: 0, typeCounts: {} } })),
        ])
        this.docs = response.data
        this.docsTotalCount = parseInt(response.headers['x-total-count'] as string || '0', 10)
        this.docsTotalSum = totals.data.sum
        this.docsTypeCounts = totals.data.typeCounts || {}
        this.docsPage = page
      } catch (error) {
        this.error = 'Ошибка загрузки документов'
        console.error('Failed to fetch docs page:', error)
      } finally {
        this.docsLoading = false
      }
    },

    clearData() {
      this.requests = []
      this.coItems = []
      this.orders = []
      this.docs = []
      this.chats = []
      this.messages = []
      this.coCardItems = []
      this.error = null
    },
  },
})
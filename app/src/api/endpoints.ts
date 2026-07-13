import api from './index'
import type { RequestRow, COItem, Order, Doc, Chat, Message } from '@/types'

export interface SearchResults {
  requests: RequestRow[]
  coItems: COItem[]
  docs: Doc[]
}

export interface ListParams {
  _page?: number
  _limit?: number
  status?: string
  type?: string
}

export interface COTotals {
  count: number
  sum: number
  statusCounts: Record<string, number>
  unreadCounts: Record<string, number>
}

export interface OrdersTotals {
  count: number
  sum: number
  statusCounts: Record<string, number>
}

export interface DocsTotals {
  count: number
  sum: number
  typeCounts: Record<string, number>
}

export const endpoints = {
  getRequests: () => api.get<RequestRow[]>('/requests'),
  getRequestById: (id: string) => api.get<RequestRow>(`/requests/${id}`),
  getCOItems: () => api.get<COItem[]>('/coItems'),
  getCOItemById: (id: string) => api.get<COItem>(`/coItems/${id}`),
  getCOItemsPaginated: (params: ListParams) => api.get<COItem[]>('/coItems', { params }),
  getOrders: () => api.get<Order[]>('/orders'),
  getOrdersPaginated: (params: ListParams) => api.get<Order[]>('/orders', { params }),
  getDocs: () => api.get<Doc[]>('/docs'),
  getDocsPaginated: (params: ListParams) => api.get<Doc[]>('/docs', { params }),
  getCOItemsTotals: () => api.get<COTotals>('/coItems/_totals'),
  getOrdersTotals: () => api.get<OrdersTotals>('/orders/_totals'),
  getDocsTotals: () => api.get<DocsTotals>('/docs/_totals'),
  getChats: () => api.get<Chat[]>('/chats'),
  getMessages: () => api.get<Message[]>('/messages'),
  getCOCardItems: () => api.get<[string, number][]>('/coCardItems'),

  
  searchAll: async (q: string, signal?: AbortSignal): Promise<SearchResults> => {
    const params = { params: { q }, signal }
    const [requests, coItems, docs] = await Promise.all([
      api.get<RequestRow[]>('/requests', params),
      api.get<COItem[]>('/coItems', params),
      api.get<Doc[]>('/docs', params),
    ])
    return {
      requests: requests.data,
      coItems: coItems.data,
      docs: docs.data,
    }
  },
}
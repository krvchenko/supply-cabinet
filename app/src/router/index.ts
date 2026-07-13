import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import COView from '@/views/COView.vue'
import OrdersView from '@/views/OrdersView.vue'
import OrderDetailView from '@/views/OrderDetailView.vue'
import DocsView from '@/views/DocsView.vue'
import RequestDetailView from '@/views/RequestDetailView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/cp', name: 'co', component: COView },
  { path: '/cp/:id', name: 'co-detail', component: () => import('@/views/CODetailView.vue') },
  { path: '/orders', name: 'orders', component: OrdersView },
  { path: '/orders/:id', name: 'order-detail', component: OrderDetailView },
  { path: '/docs', name: 'docs', component: DocsView },
  { path: '/request/:id', name: 'request-detail', component: RequestDetailView },
  { path: '/chat', name: 'chat', component: () => import('@/views/ChatView.vue') },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue') },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
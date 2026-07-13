<template>
  <div class="page">
    <div class="toolbar-row">
      <button class="back-btn" @click="goBack">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M15 6l-6 6 6 6" />
        </svg>
        Назад
      </button>
      <div class="crumbs">
        <router-link to="/" class="link">Главная</router-link>
        <span class="sep">›</span>
        <router-link to="/orders" class="link">Заказы</router-link>
        <span class="sep">›</span>
        <span class="cur">{{ order?.request || 'Заказ' }}</span>
      </div>
    </div>

    <LoadingSpinner :loading="isLoading" text="Загрузка данных..." />

    <template v-if="order && !isLoading">
      
      <div class="detail-header card card-pad">
        <div class="detail-head">
          <div>
            <h1>{{ order.request }}</h1>
            <div class="order-meta">
              <span class="meta-item">
                <span class="meta-label">Счёт:</span>
                {{ order.inv }}
              </span>
              <span class="meta-item">
                <span class="meta-label">Дата:</span>
                {{ order.invDate }}
              </span>
              <span class="meta-item">
                <StatusBadge :status="order.status" />
              </span>
            </div>
          </div>
          <div class="detail-actions">
            <button class="btn-pdf" @click="openPDF">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M7 3h7l4 4v14H7z" />
                <path d="M14 3v4h4" />
              </svg>
              Скачать PDF
            </button>
          </div>
        </div>
      </div>

      
      <div class="detail-metrics card card-pad">
        <div class="metrics-grid">
          <div class="metric">
            <div class="metric-label">Сумма заказа</div>
            <div class="metric-value">{{ order.sum }}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Статус</div>
            <div class="metric-value"><StatusBadge :status="order.status" /></div>
          </div>
          <div class="metric">
            <div class="metric-label">Срок поставки</div>
            <div class="metric-value">{{ order.delivery }}</div>
          </div>
        </div>
      </div>

      
      <div class="card">
        <div class="card-header">
          <h3>Состав заказа</h3>
        </div>
        <table class="tbl order-items">
          <thead>
            <tr>
              <th>Товар</th>
              <th>Бренд</th>
              <th class="num">Кол-во</th>
              <th class="num">Цена</th>
              <th class="num">Сумма</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in orderItems" :key="idx">
              <td class="item-name">{{ item.name }}</td>
              <td class="item-brand">{{ item.brand }}</td>
              <td class="num">{{ item.qty }} шт.</td>
              <td class="num money">{{ item.price }}</td>
              <td class="num money">{{ item.sum ?? item.price }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="4" class="total-label">Итого</td>
              <td class="num money total-value">{{ order.expand?.total || order.sum }}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </template>

    <ErrorBlock :error="error" @retry="loadOrder" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDataStore } from '@/store/data'
import type { Order } from '@/types'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import ErrorBlock from '@/components/ErrorBlock.vue'

const route = useRoute()
const router = useRouter()
const dataStore = useDataStore()

const order = ref<Order | null>(null)
const isLoading = ref(false)
const error = ref<string | null>(null)

const orderItems = computed(() => {
  if (!order.value) return []
  return order.value.expand?.items || [
    { name: order.value.item, brand: order.value.brand, qty: order.value.qty, price: order.value.sum }
  ]
})

const loadOrder = async () => {
  isLoading.value = true
  error.value = null
  try {
    const id = route.params.id as string
    const numId = Number(id)
    if (isNaN(numId)) {
      error.value = 'Неверный идентификатор заказа'
      return
    }

    let found = dataStore.orders.find(o => o.id === numId)
    if (found) {
      order.value = found
    } else {

      await dataStore.fetchAllData()
      found = dataStore.orders.find(o => o.id === numId)
      if (found) {
        order.value = found
      } else {
        error.value = 'Заказ не найден'
      }
    }
  } catch (e) {
    console.error('Error loading order:', e)
    error.value = 'Ошибка загрузки заказа'
  } finally {
    isLoading.value = false
  }
}

const goBack = () => {
  router.push('/orders')
}

const openPDF = () => {
  window.open('#', '_blank')
}

onMounted(() => {
  loadOrder()
})
</script>

<style scoped>
.detail-header {
  margin-bottom: 20px;
}

.detail-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 16px;
}

.detail-head h1 {
  font-size: 24px;
  font-weight: 700;
}

.order-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-top: 8px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--text-2);
}

.meta-label {
  color: var(--text-3);
}

.detail-actions {
  display: flex;
  gap: 10px;
}

.btn-pdf {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #fbecea;
  color: #c0483a;
  border: 1px solid #f2d5d0;
  border-radius: 8px;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
}

.btn-pdf:hover {
  background: #f7ded9;
}

.detail-metrics {
  margin-bottom: 20px;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 24px;
}

.metric-label {
  font-size: 13px;
  color: var(--text-2);
  margin-bottom: 4px;
}

.metric-value {
  font-size: 18px;
  font-weight: 700;
}

.card-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
}

.card-header h3 {
  font-size: 16px;
  font-weight: 600;
}

.order-items {
  table-layout: fixed;
}

.order-items .item-name {
  font-weight: 500;
}

.order-items .item-brand {
  color: var(--text-2);
}

.order-items .total-label {
  font-weight: 600;
  color: var(--text-2);
  text-align: right;
}

.order-items .total-value {
  font-weight: 700;
  font-size: 16px;
}
@media (max-width: 768px) {
  .detail-head {
    flex-direction: column;
  }
  .metrics-grid {
    grid-template-columns: 1fr;
  }
}
</style>
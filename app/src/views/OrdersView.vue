<template>
  <div class="page">
    <LoadingSpinner :loading="isLoading" text="Загрузка данных..." />

    <template v-if="!isLoading && !error">
      <div class="section-head">
        <h2>Заказы</h2>
      </div>

      <div class="card">
        <div class="stages">
          <div class="stage-chips">
            <button
              v-for="filter in filters"
              :key="filter.value"
              class="chip"
              :class="[filter.class, { active: orderFilter === filter.value }]"
              @click="setFilter(filter.value)"
            >
              {{ filter.label }}
              <span class="chip-n">{{ filter.count }}</span>
            </button>
            <span class="chip-spacer"></span>
            <span class="chip-sep"></span>
            <button class="chip fin" @click="setFilter('fin:issued')">
              <span class="fdot" style="background:#8a94a3"></span>
              Выставлено <b>{{ finIssued }}</b>
            </button>
            <button class="chip fin" @click="setFilter('fin:paid')">
              <span class="fdot" style="background:#7fc9a0"></span>
              Оплачено <b>{{ finPaid }}</b>
            </button>
            <button class="chip fin" @click="setFilter('fin:due')">
              <span class="fdot" style="background:#e6b58a"></span>
              К оплате <b>{{ finDue }}</b>
            </button>
          </div>
          <StageBar :segments="barSegments" />
        </div>

        <table class="tbl tbl-orders">
          <thead>
            <tr>
              <th>Заявка</th>
              <th>Счёт / дата</th>
              <th>Счёт</th>
              <th>Товар</th>
              <th>Бренд</th>
              <th class="num">Кол-во</th>
              <th class="num">Сумма</th>
              <th>Срок поставки</th>
              <th>Дата заказа</th>
              <th>Дата поставки</th>
              <th>УПД</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>
            <OrderRow
              v-for="order in orders"
              :key="order.id"
              :order="order"
            />
          </tbody>
          <tfoot>
            <tr class="totrow">
              <td colspan="11">Итого: {{ ordersGlobalCount }} заказов</td>
              <td class="num money">{{ totalSum }}</td>
            </tr>
          </tfoot>
        </table>

        <PaginationBar
          :currentPage="ordersPage"
          :totalCount="ordersTotalCount"
          :limit="limit"
          @page-change="goToPage"
        />
      </div>
    </template>

    <ErrorBlock :error="error" @retry="retryLoad" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useDataStore } from '@/store/data'
import { parseMoney, formatMoney } from '@/utils/helpers'
import OrderRow from '@/components/OrderRow.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import StageBar from '@/components/StageBar.vue'
import ErrorBlock from '@/components/ErrorBlock.vue'
import PaginationBar from '@/components/PaginationBar.vue'

const dataStore = useDataStore()

const isLoading = computed(() => dataStore.ordersLoading)
const error = computed(() => dataStore.error)
const orders = computed(() => dataStore.orders)

const ordersPage = computed(() => dataStore.ordersPage)
const ordersTotalCount = computed(() => dataStore.ordersTotalCount)
const ordersGlobalCount = computed(() => Object.values(dataStore.ordersStatusCounts).reduce((s, v) => s + v, 0))
const limit = computed(() => dataStore.limit)

const orderFilter = ref('all')

const ORDER_STATUSES = ['к оплате', 'в пути', 'отгружено'] as const

const ORDER_STATUS_CONFIG: Record<string, { label: string; class: string }> = {
  'к оплате': { label: 'К оплате', class: 'sc-pay' },
  'в пути': { label: 'В пути', class: 'sc-transit' },
  'отгружено': { label: 'Отгружено', class: 'sc-ship' },
}

const filters = computed(() => {
  const total = Object.values(dataStore.ordersStatusCounts).reduce((s, v) => s + v, 0)
  return [
    { value: 'all', label: 'Все', class: '', count: total },
    ...ORDER_STATUSES.map(st => ({
      value: `st:${st}`,
      label: ORDER_STATUS_CONFIG[st].label,
      class: ORDER_STATUS_CONFIG[st].class,
      count: dataStore.ordersStatusCounts[st] || 0,
    })),
  ]
})

const totalSum = computed(() => formatMoney(dataStore.ordersTotalSum))

const finIssued = computed(() => formatMoney(orders.value.reduce((s, o) => s + parseMoney(o.sum), 0)))
const finPaid = computed(() => formatMoney(orders.value.filter(o => o.status === 'отгружено').reduce((s, o) => s + parseMoney(o.sum), 0)))
const finDue = computed(() => formatMoney(orders.value.filter(o => o.status === 'к оплате').reduce((s, o) => s + parseMoney(o.sum), 0)))

const STAGE_COLORS: Record<string, string> = {
  'sc-pay': '#ecd98f',
  'sc-transit': '#aed7e4',
  'sc-ship': '#a9d8bd',
}

const barSegments = computed(() =>
  filters.value
    .filter(f => f.value !== 'all' && f.class && f.class.startsWith('sc-'))
    .map(f => ({
      label: f.label,
      count: f.count,
      color: STAGE_COLORS[f.class] || '#e9edf2',
    })),
)

function mapFilterToParams(value: string): Record<string, string> | undefined {
  if (value === 'all') return undefined
  if (value === 'fin:issued') return { status_ne: 'отгружено' }
  if (value === 'fin:paid') return { status: 'отгружено' }
  if (value === 'fin:due') return { status: 'к оплате' }
  const status = value.replace('st:', '')
  return { status }
}

const setFilter = (value: string) => {
  orderFilter.value = value
  dataStore.fetchOrdersPage(1, mapFilterToParams(value))
}

const goToPage = (page: number) => {
  dataStore.fetchOrdersPage(page, mapFilterToParams(orderFilter.value))
}

const retryLoad = () => {
  dataStore.fetchOrdersPage(1, mapFilterToParams(orderFilter.value))
}

onMounted(() => {
  if (dataStore.orders.length === 0 && !dataStore.ordersLoading) {
    dataStore.fetchOrdersPage(1)
  }
})
</script>
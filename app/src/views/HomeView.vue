<template>
  <div class="page">
    <LoadingSpinner :loading="isLoading" text="Загрузка данных..." />

    <template v-if="!isLoading && !error">
      <div class="section-head">
        <h2>Требует внимания</h2>
      </div>

      <div class="card">
        <div class="stages">
          <div class="stage-chips">
            <button
              v-for="filter in filters"
              :key="filter.value"
              class="chip"
              :class="[filter.class, { active: homeFilter === filter.value }]"
              @click="setFilter(filter.value)"
            >
              {{ filter.label }}
              <span class="chip-count">
                <span class="c-total">{{ filter.total }}</span>
                <span class="c-sep">/</span>
                <span class="c-unread">{{ filter.unread }}</span>
              </span>
            </button>
          </div>
          <StageBar :segments="barSegments" />
        </div>

        <table class="tbl tbl-co">
          <thead>
            <tr>
              <th>Заявка</th>
              <th>КП</th>
              <th>КП/PDF</th>
              <th>Товар</th>
              <th>Бренд</th>
              <th class="num">Кол-во</th>
              <th class="num">Сумма</th>
              <th>Срок поставки</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>
            <CORow
              v-for="item in coItems"
              :key="item.id"
              :item="item"
            />
          </tbody>
          <tfoot>
            <tr class="totrow">
              <td colspan="8">Итого: {{ coGlobalCount }} заявок</td>
              <td class="num money">{{ totalSum }}</td>
            </tr>
          </tfoot>
        </table>

        <PaginationBar
          :currentPage="coPage"
          :totalCount="coTotalCount"
          :limit="limit"
          @page-change="goToPage"
        />
      </div>
    </template>

    <ErrorBlock :error="error" @retry="retryLoad" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useDataStore } from '@/store/data'
import { useUIStore } from '@/store/ui'
import { formatMoney } from '@/utils/helpers'
import CORow from '@/components/CORow.vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import StageBar from '@/components/StageBar.vue'
import ErrorBlock from '@/components/ErrorBlock.vue'
import PaginationBar from '@/components/PaginationBar.vue'

const dataStore = useDataStore()
const uiStore = useUIStore()

const homeFilter = computed(() => uiStore.homeFilter)

const isLoading = computed(() => dataStore.coLoading)
const error = computed(() => dataStore.error)
const coItems = computed(() => dataStore.coItems)

const coPage = computed(() => dataStore.coPage)
const coTotalCount = computed(() => dataStore.coTotalCount)
const coGlobalCount = computed(() => Object.values(dataStore.coStatusCounts).reduce((s, v) => s + v, 0))
const limit = computed(() => dataStore.limit)

const STATUS_CONFIG: Record<string, { label: string; class: string }> = {
  'обработка': { label: 'Обработка', class: 'sc-proc' },
  'уточнение': { label: 'Уточнение', class: 'sc-clar' },
  'отправлено КП': { label: 'Отправлено КП', class: 'sc-co' },
  'к оплате': { label: 'К оплате', class: 'sc-pay' },
  'в пути': { label: 'В пути', class: 'sc-transit' },
  'отгружено': { label: 'Отгружено', class: 'sc-ship' },
  'отмена': { label: 'Отмена', class: 'sc-cancel' },
}

const filters = computed(() => {
  const total = Object.values(dataStore.coStatusCounts).reduce((s, v) => s + v, 0)
  const unread = Object.values(dataStore.coUnreadCounts).reduce((s, v) => s + v, 0)

  return [
    { value: 'all', label: 'Все заявки', class: '', total, unread },
    ...Object.entries(STATUS_CONFIG).map(([status, cfg]) => ({
      value: `st:${status}`,
      label: cfg.label,
      class: cfg.class,
      total: dataStore.coStatusCounts[status] || 0,
      unread: dataStore.coUnreadCounts[status] || 0,
    })),
  ]
})

const totalSum = computed(() => formatMoney(dataStore.coTotalSum))

const STAGE_COLORS: Record<string, string> = {
  'sc-proc': '#bcd4ee',
  'sc-clar': '#f0cba6',
  'sc-co': '#aec6ec',
  'sc-pay': '#ecd98f',
  'sc-transit': '#aed7e4',
  'sc-ship': '#a9d8bd',
  'sc-cancel': '#e6bccb',
}

const barSegments = computed(() =>
  filters.value
    .filter(f => f.value !== 'all')
    .map(f => ({
      label: f.label,
      count: f.total,
      color: STAGE_COLORS[f.class] || '#e9edf2',
    })),
)

const setFilter = (value: string) => {
  uiStore.setFilter('home', value)
  const status = value === 'all' ? undefined : value.replace('st:', '')
  dataStore.fetchCOPage(1, status)
}

const goToPage = (page: number) => {
  const filter = homeFilter.value
  const status = filter === 'all' ? undefined : filter.replace('st:', '')
  dataStore.fetchCOPage(page, status)
}

const retryLoad = () => {
  const filter = homeFilter.value
  const status = filter === 'all' ? undefined : filter.replace('st:', '')
  dataStore.fetchCOPage(1, status)
}

onMounted(() => {
  if (dataStore.coItems.length === 0 && !dataStore.coLoading) {
    dataStore.fetchCOPage(1)
  }
})
</script>

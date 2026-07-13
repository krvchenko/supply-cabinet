<template>
  <div class="page">
    <LoadingSpinner :loading="isLoading" text="Загрузка данных..." />

    <template v-if="!isLoading && !error">
      <div class="section-head">
        <h2>Документы</h2>
      </div>

      <div class="card">
        <div class="stages">
          <div class="stage-chips">
            <button
              v-for="filter in filters"
              :key="filter.value"
              class="chip"
              :class="[filter.class, { active: docFilter === filter.value }]"
              @click="setFilter(filter.value)"
            >
              {{ filter.label }}
              <span class="chip-n">{{ filter.count }}</span>
            </button>
          </div>
          <StageBar :segments="barSegments" />
        </div>

        <table class="tbl tbl-kp">
          <thead>
            <tr>
              <th>Документ</th>
              <th>PDF</th>
              <th>Дата</th>
              <th>Заявка</th>
              <th>Товар</th>
              <th>Бренд</th>
              <th class="num">Кол-во</th>
              <th class="num">Сумма</th>
              <th>Тип</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="doc in docs" :key="doc.id">
              <td class="row-main">{{ doc.name }}</td>
              <td>
                <button class="pdf-btn" @click="openPDF">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                    <path d="M7 3h7l4 4v14H7z" />
                    <path d="M14 3v4h4" />
                  </svg>
                  PDF
                </button>
              </td>
              <td class="upd">{{ doc.date }}</td>
              <td>
                <span v-if="doc.request === '—'" class="cell-dash">—</span>
                <router-link v-else :to="`/orders/${getOrderIdByRequest(doc.request) ?? doc.request}`" class="link">
                  {{ doc.request }}
                </router-link>
              </td>
              <td class="kp-item">{{ doc.item }}</td>
              <td class="kp-brand">{{ doc.brand }}</td>
              <td class="num">{{ doc.qty }} шт</td>
              <td class="num money">{{ doc.sum }}</td>
              <td>
                <span class="st" :class="doc.cls">{{ doc.typeLabel }}</span>
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr class="totrow">
              <td colspan="8">Итого: {{ docsGlobalCount }} документов</td>
              <td class="num money">{{ totalSum }}</td>
            </tr>
          </tfoot>
        </table>

        <PaginationBar
          :currentPage="docsPage"
          :totalCount="docsTotalCount"
          :limit="limit"
          @page-change="goToPage"
        />
      </div>
    </template>

    <ErrorBlock :error="error" @retry="retryLoad" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useDataStore } from '@/store/data'
import { formatMoney } from '@/utils/helpers'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import StageBar from '@/components/StageBar.vue'
import ErrorBlock from '@/components/ErrorBlock.vue'
import PaginationBar from '@/components/PaginationBar.vue'

const dataStore = useDataStore()


function getOrderIdByRequest(requestNo: string): number | null {
  const order = dataStore.orders.find(o => o.request === requestNo)
  return order?.id ?? null
}

const isLoading = computed(() => dataStore.docsLoading)
const error = computed(() => dataStore.error)
const docs = computed(() => dataStore.docs)

const docsPage = computed(() => dataStore.docsPage)
const docsTotalCount = computed(() => dataStore.docsTotalCount)
const docsGlobalCount = computed(() => Object.values(dataStore.docsTypeCounts).reduce((s, v) => s + v, 0))
const limit = computed(() => dataStore.limit)

const docFilter = ref('all')

const DOC_TYPE_CONFIG: Record<string, { label: string; class: string }> = {
  'договор': { label: 'Договор', class: 'sc-slate' },
  'спецификация': { label: 'Спецификации', class: 'sc-clar' },
  'упд': { label: 'УПД', class: 'sc-ship' },
  'счета': { label: 'Счета', class: 'sc-pay' },
  'кп': { label: 'КП', class: 'sc-co' },
}

const filters = computed(() => {
  const total = Object.values(dataStore.docsTypeCounts).reduce((s, v) => s + v, 0)
  return [
    { value: 'all', label: 'Все документы', class: '', count: total },
    ...Object.entries(DOC_TYPE_CONFIG).map(([type, cfg]) => ({
      value: `st:${type}`,
      label: cfg.label,
      class: cfg.class,
      count: dataStore.docsTypeCounts[type] || 0,
    })),
  ]
})

const STAGE_COLORS: Record<string, string> = {
  'sc-slate': '#c3ccd8',
  'sc-clar': '#f0cba6',
  'sc-ship': '#a9d8bd',
  'sc-pay': '#ecd98f',
  'sc-co': '#aec6ec',
}

const barSegments = computed(() =>
  filters.value
    .filter(f => f.value !== 'all')
    .map(f => ({
      label: f.label,
      count: f.count,
      color: STAGE_COLORS[f.class] || '#e9edf2',
    })),
)

const totalSum = computed(() => formatMoney(dataStore.docsTotalSum))

const setFilter = (value: string) => {
  docFilter.value = value
  const type = value === 'all' ? undefined : value.replace('st:', '')
  dataStore.fetchDocsPage(1, type)
}

const goToPage = (page: number) => {
  const filter = docFilter.value
  const type = filter === 'all' ? undefined : filter.replace('st:', '')
  dataStore.fetchDocsPage(page, type)
}

const openPDF = () => {
  window.open('#', '_blank')
}

const retryLoad = () => {
  const filter = docFilter.value
  const type = filter === 'all' ? undefined : filter.replace('st:', '')
  dataStore.fetchDocsPage(1, type)
}

onMounted(() => {
  if (dataStore.docs.length === 0 && !dataStore.docsLoading) {
    dataStore.fetchDocsPage(1)
  }
})
</script>

<style scoped>
.row-main {
  font-weight: 600;
}
</style>
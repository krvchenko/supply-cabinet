<template>
  <div class="page">
    <LoadingSpinner :loading="isLoading" text="Загрузка КП..." />

    <template v-if="item && !isLoading">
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
          <router-link to="/cp" class="link">КП</router-link>
          <span class="sep">›</span>
          <span class="cur">{{ item.offerNo }}</span>
        </div>
      </div>

      <div class="detail-header card card-pad">
        <div class="detail-head">
          <div>
            <h1>{{ item.offerNo }}</h1>
            <div class="meta-row">
              <span class="meta-item">Заявка: <strong>{{ item.request }}</strong></span>
              <span class="meta-item">Дата КП: <strong>{{ item.offerDate || '—' }}</strong></span>
              <StatusBadge :status="item.status" />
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

      <div class="card card-pad detail-metrics">
        <div class="metrics-grid">
          <div class="metric">
            <div class="metric-label">Товар</div>
            <div class="metric-value" style="font-size:18px;">{{ item.item }}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Бренд</div>
            <div class="metric-value" style="font-size:18px;">{{ item.brand }}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Количество</div>
            <div class="metric-value">{{ item.qty }} шт</div>
          </div>
          <div class="metric">
            <div class="metric-label">Сумма</div>
            <div class="metric-value">{{ item.sum }}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Срок поставки</div>
            <div class="metric-value">{{ item.delivery }}</div>
          </div>
        </div>
      </div>

      <div v-if="item.expand" class="card">
        <div class="card-header">
          <h3>Состав КП · €</h3>
        </div>
        <table class="tbl detail-items">
          <thead>
            <tr>
              <th>Товар</th>
              <th>Бренд</th>
              <th>Артикул</th>
              <th class="num">Кол-во</th>
              <th class="num">Цена за шт., €</th>
              <th class="num">Сумма, €</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(it, idx) in item.expand.items" :key="idx">
              <td class="item-name">{{ it.t }}</td>
              <td class="item-brand">{{ it.b }}</td>
              <td class="item-art">{{ it.art }}</td>
              <td class="num">{{ it.qty }} шт.</td>
              <td class="num">€{{ it.price }}</td>
              <td class="num money">€{{ it.sum }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr class="totrow">
              <td colspan="5" class="total-label">Итого, €</td>
              <td class="num money total-value">€{{ item.expand.total }}</td>
            </tr>
          </tfoot>
        </table>
        <div class="co-summary">
          <div class="kv-row"><span>Сумма в рублях</span><strong>{{ item.expand.rub }}</strong></div>
          <div class="kv-row"><span>Срок поставки</span><strong>{{ item.expand.srok }}</strong></div>
        </div>
      </div>

      <div v-if="!item.expand" class="card card-pad">
        <p style="color:var(--text-2);">Детальная информация по КП отсутствует.</p>
      </div>
    </template>

    <ErrorBlock :error="error" @retry="loadCOItem" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDataStore } from '@/store/data'
import type { COItem } from '@/types'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import ErrorBlock from '@/components/ErrorBlock.vue'

const route = useRoute()
const router = useRouter()
const dataStore = useDataStore()

const item = ref<COItem | null>(null)
const isLoading = ref(false)
const error = ref<string | null>(null)

const loadCOItem = async () => {
  isLoading.value = true
  error.value = null
  try {
    const id = route.params.id as string
    const numId = Number(id)
    if (isNaN(numId)) {
      error.value = 'Неверный идентификатор КП'
      return
    }

    let found = dataStore.coItems.find(k => k.id === numId)
    if (found) {
      item.value = found
    } else {

      const data = await dataStore.fetchCOItemById(id)
      if (data) {
        item.value = data
      } else {
        error.value = 'КП не найдено'
      }
    }
  } catch (e) {
    console.error('Error loading KP item:', e)
    error.value = 'Ошибка загрузки КП'
  } finally {
    isLoading.value = false
  }
}

const goBack = () => {
  router.push('/cp')
}

const openPDF = () => {
  window.open('#', '_blank')
}

onMounted(() => {
  loadCOItem()
})
</script>

<style scoped>
.detail-header { margin-bottom: 20px; }
.detail-head { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 16px; }
.detail-head h1 { font-size: 24px; font-weight: 700; }
.meta-row { display: flex; flex-wrap: wrap; gap: 20px; margin-top: 8px; align-items: center; }
.meta-item { display: flex; align-items: center; gap: 6px; font-size: 14px; color: var(--text-2); }
.detail-actions { display: flex; gap: 10px; }
.btn-pdf { display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px; background: #fbecea; color: #c0483a; border: 1px solid #f2d5d0; border-radius: 8px; font-weight: 600; font-size: 13px; cursor: pointer; }
.btn-pdf:hover { background: #f7ded9; }
.detail-metrics { margin-bottom: 20px; }
.metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 24px; }
.metric-label { font-size: 13px; color: var(--text-2); margin-bottom: 4px; }
.metric-value { font-size: 22px; font-weight: 700; }
.card-header { padding: 16px 20px; border-bottom: 1px solid var(--border); }
.card-header h3 { font-size: 16px; font-weight: 600; }
.detail-items { width: 100%; border-collapse: collapse; }
.detail-items thead th { text-align: left; font-size: 12px; font-weight: 600; color: var(--text-2); padding: 14px 18px; border-bottom: 1px solid var(--border); white-space: nowrap; }
.detail-items thead th.num { text-align: right; }
.detail-items tbody td { padding: 14px 18px; border-bottom: 1px solid var(--border-soft); vertical-align: middle; }
.detail-items td.num { text-align: right; white-space: nowrap; }
.item-name { font-weight: 500; }
.item-brand { color: var(--text-2); }
.item-art { color: var(--text-3); font-size: 12px; }
.detail-items .total-label { font-weight: 600; color: var(--text-2); text-align: right; }
.detail-items .total-value { font-weight: 700; font-size: 16px; }
.co-summary { display: flex; gap: 30px; padding: 16px 20px; border-top: 1px solid var(--border); }
.kv-row { display: flex; gap: 8px; align-items: center; font-size: 14px; color: var(--text-2); }
.kv-row strong { color: var(--text); }
</style>

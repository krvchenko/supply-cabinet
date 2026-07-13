<template>
  <div class="page">
    <LoadingSpinner :loading="isLoading" text="Загрузка данных..." />

    <template v-if="request && !isLoading">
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
          <router-link to="/" class="link">Заявки</router-link>
          <span class="sep">›</span>
          <span class="cur">{{ request.n }}</span>
        </div>
        <span class="status-badge" :class="statusClass">{{ request.st }}</span>
      </div>

      <div class="card card-pad detail-metrics">
        <div class="metrics-grid">
          <div class="metric">
            <div class="metric-label">Выставлено</div>
            <div class="metric-value">{{ request.bill }}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Оплачено</div>
            <div class="metric-value">{{ request.paid }}</div>
          </div>
          <div class="metric right">
            <div class="metric-label">Оплачено %</div>
            <div class="metric-value" :class="{ zero: request.pct === 0 }">{{ request.pct }} %</div>
          </div>
          <div class="metric"><div class="metric-label">Остаток</div></div>
          <div class="metric"></div>
          <div class="metric right">
            <div class="metric-value" style="font-size:18px;">{{ remainingAmount }}</div>
          </div>
        </div>
        <div class="err-note">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
          не удалось обновить · обновлено только что
        </div>
      </div>

      <div class="accordion" :class="{ open: accordions.kp }">
        <div class="acc-head" @click="toggleAccordion('kp')">
          <span class="ic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" />
            </svg>
          </span>
          <span class="h-title">Коммерческое предложение</span>
          <span class="acc-chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6" /></svg></span>
        </div>
        <div class="acc-body">
          <div class="exp-kp-num">{{ request.kp || 'КП не создано' }}</div>
          <div class="kv"><span>Срок действия</span><span class="v">{{ request.valid || '—' }}</span></div>
          <div class="kv"><span>Срок поставки</span><span class="v">{{ request.delivery || '—' }}</span></div>
          <div class="kv"><span>{{ request.item || 'Товар' }} <span style="color:var(--text-3)">× {{ request.qty || 0 }}</span></span><span class="v">{{ request.sum || '0 ₽' }}</span></div>
          <div class="kv total"><span>Итого</span><span class="v">{{ request.sum || '0 ₽' }}</span></div>
        </div>
      </div>

      <div class="accordion" :class="{ open: accordions.pay }">
        <div class="acc-head" @click="toggleAccordion('pay')">
          <span class="ic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18" />
            </svg>
          </span>
          <span class="h-title">Счёт и платежи</span>
          <span class="h-aside pill">оплачено {{ request.pct }} %</span>
          <span class="acc-chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6" /></svg></span>
        </div>
        <div class="acc-body">
          <div class="kv"><span>Счёт</span><span class="v">{{ request.acc || '—' }}</span></div>
          <div class="kv"><span>Выставлено</span><span class="v">{{ request.bill || '0 ₽' }}</span></div>
          <div class="kv"><span>Оплачено</span><span class="v">{{ request.paid || '0 ₽' }}</span></div>
          <div class="kv"><span>Остаток</span><span class="v">{{ remainingAmount }}</span></div>
        </div>
      </div>

      <div class="accordion" :class="{ open: accordions.req }">
        <div class="acc-head" @click="toggleAccordion('req')">
          <span class="ic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M4 21h16M4 10h16M6 10V7l6-4 6 4v3M8 10v11M16 10v11" />
            </svg>
          </span>
          <span class="h-title">Реквизиты</span>
          <span class="h-aside">{{ user.name }}</span>
          <span class="acc-chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6" /></svg></span>
        </div>
        <div class="acc-body">
          <div class="kv"><span>Компания</span><span class="v">{{ user.company }}</span></div>
          <div class="kv"><span>ИНН</span><span class="v">7701234567</span></div>
          <div class="kv"><span>Контакт</span><span class="v">{{ user.name }}</span></div>
          <div class="kv"><span>Адрес</span><span class="v">Россия, г. Екатеринбург, аэропорт Кольцово</span></div>
        </div>
      </div>

      <div class="accordion" :class="{ open: accordions.mgr }">
        <div class="acc-head" @click="toggleAccordion('mgr')">
          <span class="ic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
            </svg>
          </span>
          <span class="h-title">Менеджер</span>
          <span class="acc-chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6" /></svg></span>
        </div>
        <div class="acc-body">
          <div class="kv"><span>Менеджер</span><span class="v">{{ request.mgr || 'Не назначен' }}</span></div>
          <div class="kv"><span>Роль</span><span class="v">Менеджер по снабжению</span></div>
          <div class="kv"><span>Телефон</span><span class="v">8 800 500-21-04</span></div>
          <div class="kv"><span>E-mail</span><span class="v">info@snabsystem.ru</span></div>
        </div>
      </div>
    </template>

    <ErrorBlock :error="error" @retry="loadRequest" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/store/app'
import { useDataStore } from '@/store/data'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import ErrorBlock from '@/components/ErrorBlock.vue'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const dataStore = useDataStore()

const user = computed(() => appStore.user)
const request = ref<any>(null)
const isLoading = ref(false)
const error = ref<string | null>(null)

const accordions = ref({ kp: true, pay: false, req: false, mgr: false })

const statusClasses: Record<string, string> = {
  'частично в пути': 'purple',
  'заказан': 'blue',
  'подготовка КП': 'blue',
  'уточнения клиенту': 'orange',
  'отгружен': 'green',
  'в пути': 'blue',
  'отправлено КП': 'blue',
  'частично отгружен': 'purple',
  'формируется': 'orange',
  'отправлен счёт': 'blue',
  'отменена': 'pink'
}

const statusClass = computed(() => {
  const cls = statusClasses[request.value?.st] || 'slate'
  return `st ${cls}`
})

const remainingAmount = computed(() => {
  if (!request.value) return '0 ₽'
  const bill = parseFloat(request.value.bill.replace(/[^\d.]/g, ''))
  const paid = parseFloat(request.value.paid.replace(/[^\d.]/g, ''))
  if (isNaN(bill) || isNaN(paid)) return '0 ₽'
  return (bill - paid).toLocaleString('ru-RU') + ' ₽'
})

const toggleAccordion = (key: string) => {
  accordions.value[key as keyof typeof accordions.value] = !accordions.value[key as keyof typeof accordions.value]
}

const loadRequest = async () => {
  isLoading.value = true
  error.value = null
  try {
    const id = route.params.id as string

    const numId = Number(id)
    if (isNaN(numId)) {
      error.value = 'Неверный идентификатор заявки'
      return
    }

    let found = dataStore.requests.find(r => r.id === numId)
    if (found) {
      request.value = found
    } else {

      const data = await dataStore.fetchRequestById(id)
      if (data) {
        request.value = data
      } else {
        error.value = 'Заявка не найдена'
      }
    }
  } catch (e) {
    console.error('Error loading request:', e)
    error.value = 'Ошибка загрузки заявки'
  } finally {
    isLoading.value = false
  }
}

const goBack = () => {
  router.push('/')
}

onMounted(() => {
  loadRequest()
})
</script>

<style scoped>
.status-badge { margin-left: auto; }
.detail-metrics { margin-bottom: 20px; }
.metrics-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 24px; margin: 6px 0; }
.metric.right { text-align: right; }
.metric-label { font-size: 13px; color: var(--text-2); margin-bottom: 8px; }
.metric-value { font-size: 24px; font-weight: 700; }
.metric-value.zero { color: var(--text); }
.err-note { display: flex; align-items: center; gap: 8px; color: #c0563a; font-size: 13px; margin-top: 8px; }
.err-note svg { width: 15px; height: 15px; }
.accordion { border: 1px solid var(--border); border-radius: 14px; margin-top: 16px; overflow: hidden; background: #fff; }
.acc-head { display: flex; align-items: center; gap: 12px; padding: 18px 20px; cursor: pointer; user-select: none; }
.acc-head:hover { background: #f7f9fb; }
.acc-head .ic { width: 34px; height: 34px; border-radius: 9px; background: #eef4fb; color: #2f7fd6; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.acc-head .ic svg { width: 18px; height: 18px; }
.acc-head .h-title { font-weight: 600; flex: 1; }
.acc-head .h-aside { color: var(--text-2); font-size: 13px; margin-right: 8px; }
.acc-head .h-aside.pill { background: #eef0f3; padding: 5px 11px; border-radius: 20px; font-weight: 600; }
.acc-chev svg { width: 18px; height: 18px; color: var(--text-3); transition: transform 0.2s; }
.accordion.open .acc-chev svg { transform: rotate(180deg); }
.acc-body { display: none; padding: 0 20px 20px; }
.accordion.open .acc-body { display: block; }
.exp-kp-num { font-weight: 600; margin-bottom: 14px; margin-top: 6px; }
.kv { display: flex; justify-content: space-between; padding: 9px 0; border-top: 1px solid var(--border-soft); color: var(--text-2); }
.kv .v { color: var(--text); font-weight: 500; }
.kv.total { border-top: 1px solid var(--border); margin-top: 6px; padding-top: 14px; font-weight: 700; color: var(--text); }
.kv.total .v { font-weight: 700; }
@media (max-width: 768px) {
  .metrics-grid { grid-template-columns: 1fr 1fr; }
  .metric.right { text-align: left; }
  .toolbar-row { flex-direction: column; align-items: stretch; }
  .status-badge { margin-left: 0; align-self: flex-start; }
}
</style>
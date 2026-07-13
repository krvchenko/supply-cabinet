<template>
  <template v-if="order">
    
    <tr
      class="order-row"
      :class="{ 'expanded': isExpanded }"
      @click="toggleExpand"
    >
      <td>
        <span class="link" @click.stop="openOrderDetail">
          {{ order.request }}
        </span>
      </td>
      <td class="row-main">
        {{ order.inv }}
        <div class="cell-date">{{ order.invDate }}</div>
      </td>
      <td>
        <button class="pdf-btn" @click.stop="openPDF">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
            <path d="M7 3h7l4 4v14H7z" />
            <path d="M14 3v4h4" />
          </svg>
          PDF
        </button>
      </td>
      <td class="co-item">{{ order.item }}</td>
      <td class="co-brand">{{ order.brand }}</td>
      <td class="num">{{ order.qty }} шт</td>
      <td class="num money">{{ order.sum }}</td>
      <td class="upd">{{ order.delivery }}</td>
      <td class="upd">{{ order.dateOrder }}</td>
      <td>
        <template v-if="order.plan">
          {{ order.plan }}
          <div v-if="order.remain === 'доставлено'" class="cell-remain done">доставлено</div>
          <div v-else-if="order.overdue" class="cell-remain">
            <span class="od-badge">{{ order.remain }}</span>
          </div>
          <div v-else class="cell-remain">{{ order.remain }}</div>
        </template>
        <span v-else class="cell-dash">—</span>
      </td>
      <td>
        <button v-if="order.upd" class="upd-link" @click.stop="openPDF">
          УПД PDF
        </button>
        <span v-else class="cell-dash">—</span>
      </td>
      <td>
        <StatusBadge :status="order.status" />
      </td>
    </tr>

    
    <tr v-if="hasExpand" class="order-expand" :class="{ show: isExpanded }">
      <td colspan="12">
        <div class="order-detail">
          <div class="order-detail-title">Состав заказа</div>
          <table class="order-inner">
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
              <tr v-for="(item, idx) in order.expand?.items ?? []" :key="idx">
                <td class="od-item">{{ item.name }}</td>
                <td class="od-brand">{{ item.brand }}</td>
                <td class="num">{{ item.qty }} шт.</td>
                <td class="num money">{{ item.price }}</td>
                <td class="num money">{{ item.sum ?? item.price }}</td>
              </tr>
            </tbody>
          </table>
          <div class="order-totals">
            <span class="order-totals-label">Итого</span>
            <b class="order-totals-value">{{ order.expand?.total ?? '—' }}</b>
          </div>
        </div>
      </td>
    </tr>
  </template>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import type { Order } from '@/types'
import StatusBadge from './StatusBadge.vue'

const props = defineProps<{
  order: Order
}>()

const router = useRouter()

const isExpanded = ref(false)
const hasExpand = computed(() => !!props.order?.expand)

const toggleExpand = () => {
  if (hasExpand.value) {
    isExpanded.value = !isExpanded.value
  }
}

const openOrderDetail = () => {
  router.push(`/orders/${props.order.id}`)
}

const openPDF = () => {
  window.open(`/api/orders/${props.order.id}/pdf`, '_blank')
}
</script>

<style scoped>
.order-row {
  cursor: pointer;
  transition: background 0.15s ease;
}

.order-row:hover {
  background: #f7f9fb;
}

.order-row.expanded > td {
  background: #e2eefc;
}

.order-expand {
  display: none;
}

.order-expand.show {
  display: table-row;
}

.order-expand > td {
  padding: 0 !important;
  background: #f7fafd;
  border-bottom: 1px solid var(--border);
}

.order-detail {
  padding: 16px 18px 18px;
  border-left: 3px solid #bcd4ee;
}

.order-detail-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-2);
  margin-bottom: 4px;
}

.order-inner {
  width: 100%;
  border-collapse: collapse;
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 10px;
  overflow: hidden;
  margin-top: 6px;
}

.order-inner thead th {
  text-align: left;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-3);
  padding: 9px 12px;
  border-bottom: 1px solid var(--border);
  background: #fafbfd;
}

.order-inner thead th.num {
  text-align: right;
}

.order-inner tbody td {
  padding: 10px 12px;
  border-bottom: 1px solid var(--border-soft);
  font-size: 13px;
  vertical-align: middle;
}

.order-inner tbody td.num {
  text-align: right;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.order-inner tbody tr:last-child td {
  border-bottom: 1px solid var(--border);
}

.order-totals {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-top: 8px;
  font-size: 13px;
}

.order-totals-label {
  color: var(--text-2);
}

.order-totals-value {
  font-weight: 700;
  color: var(--text);
}

.od-item {
  font-weight: 600;
  color: var(--text);
}

.od-brand {
  color: var(--text-2);
}
</style>

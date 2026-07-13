<template>
  <template v-if="item">
    
    <tr
      class="co-row"
      :class="{
        'unread-row': item.unread,
        'co-sel': hasExpand,
        'open': isExpanded
      }"
      @click="toggleExpand"
    >
      <td>
        <span class="link" @click.stop="openRequestDetail">
          <span v-if="item.unread" class="unread-dot"></span>
          {{ item.request }}
        </span>
        <div class="cell-date">{{ item.requestDate }}</div>
      </td>
      <td class="row-main">
        <span
          v-if="item.card"
          class="link co-cardlink"
          @click.stop="openKPCard"
        >
          {{ item.offerNo }}
        </span>
        <span v-else>{{ item.offerNo || '—' }}</span>
        <div v-if="item.offerDate" class="cell-date">{{ item.offerDate }}</div>
      </td>
      <td>
        <button v-if="item.pdf" class="pdf-btn" @click.stop="openPDF">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
            <path d="M7 3h7l4 4v14H7z" />
            <path d="M14 3v4h4" />
          </svg>
          PDF
        </button>
        <span v-else class="cell-dash">—</span>
      </td>
      <td class="co-item">{{ item.item }}</td>
      <td class="co-brand">{{ item.brand }}</td>
      <td class="num">{{ item.qty }} шт</td>
      <td class="num money">{{ item.sum }}</td>
      <td class="upd">{{ item.delivery }}</td>
      <td>
        <span class="co-stwrap">
          <StatusBadge :status="item.status" />
          <span v-if="hasExpand" class="co-chev">›</span>
        </span>
      </td>
    </tr>

    
    <tr v-if="hasExpand" class="co-exp" :class="{ show: isExpanded }">
      <td colspan="9">
        <div class="co-detail">
          <div class="co-detail-title">Состав КП по PDF · €</div>
          <table class="co-inner">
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
              <tr v-for="(it, idx) in item.expand?.items ?? []" :key="idx">
                <td class="ke-item">{{ it.t }}</td>
                <td class="ke-brand">{{ it.b }}</td>
                <td class="ke-art">{{ it.art }}</td>
                <td class="num">{{ it.qty }} шт.</td>
                <td class="num">€{{ it.price }}</td>
                <td class="num money">€{{ it.sum }}</td>
              </tr>
            </tbody>
          </table>
          <div class="co-bottom">
            <div class="co-bottom-left">
              <div class="co-tot">
                <div>
                  <span>Итого, €</span>
                  <b>€{{ item.expand?.total ?? '—' }}</b>
                </div>
                <div>
                  <span>Сумма в рублях</span>
                  <b>{{ item.expand?.rub ?? '—' }}</b>
                </div>
                <div>
                  <span>Срок поставки</span>
                  <b>{{ item.expand?.srok ?? '—' }}</b>
                </div>
              </div>
              <button class="co-showall" @click.stop="openPDF">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" width="15" height="15">
                  <path d="M7 3h7l4 4v14H7z" />
                  <path d="M14 3v4h4" />
                </svg>
                Открыть PDF · все {{ item.expand?.totalCount ?? 0 }} позиций
              </button>
            </div>
            <div class="co-note" @click.stop>
              <div class="co-note-title">Комментарий по КП</div>
              <textarea
                class="co-note-field"
                rows="2"
                placeholder="Напишите вопрос или комментарий по КП..."
                v-model="commentText"
                @keydown.ctrl.enter="sendComment"
              />
              <div class="co-note-actions">
                <button class="co-note-send" @click="sendComment">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M4 12l16-8-6 16-3-6-7-2z" />
                  </svg>
                  Отправить
                </button>
                <button class="co-note-link" @click="goToChat">Перейти в чат</button>
              </div>
              <div class="co-note-status">{{ commentStatus }}</div>
            </div>
          </div>
        </div>
      </td>
    </tr>
  </template>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import type { COItem } from '@/types'
import StatusBadge from './StatusBadge.vue'

const props = defineProps<{
  item: COItem
}>()

const router = useRouter()

const isExpanded = ref(false)
const commentText = ref('')
const commentStatus = ref('')

const hasExpand = computed(() => !!props.item?.expand)

const toggleExpand = () => {
  if (hasExpand.value) {
    isExpanded.value = !isExpanded.value
  }
}

const openRequestDetail = () => {
  router.push(`/request/${props.item.id}`)
}

const openKPCard = () => {
  router.push(`/cp/${props.item.id}`)
}

const openPDF = () => {


  if (props.item.pdf) {
    window.open(`/api/co/${props.item.id}/pdf`, '_blank')
  }
}

const goToChat = () => {
  router.push('/chat')
}

const sendComment = () => {
  if (!commentText.value.trim()) {
    commentStatus.value = 'Введите текст комментария'
    return
  }
  commentStatus.value = 'Комментарий отправлен · добавлено в чат'
  commentText.value = ''
  setTimeout(() => {
    commentStatus.value = ''
  }, 4000)
}


defineExpose({
  isExpanded,
  toggleExpand
})
</script>

<style scoped>

.co-row {
  cursor: pointer;
  transition: background 0.15s ease;
}

.co-row td {
  padding: 16px 18px;
  vertical-align: middle;
  border-bottom: 1px solid var(--border-soft);
  background: #fff;
}

.co-row.unread-row td {
  background: #e2eefc;
}

.co-row.unread-row:hover td {
  background: #d4e4f5;
}

.co-row:hover {
  background: #f7f9fb;
}

.co-row.co-sel.open {
  background: #e2eefc;
}
</style>

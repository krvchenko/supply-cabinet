<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useDataStore } from '@/store/data'
import type { Chat } from '@/types'

const dataStore = useDataStore()

const chats = computed(() => dataStore.chats)
const messages = computed(() => dataStore.messages)

const selectedChat = ref<Chat | null>(null)
const newMessage = ref('')
const searchQuery = ref('')
const messagesRef = ref<HTMLElement | null>(null)

const filteredChats = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return chats.value
  return chats.value.filter(
    chat =>
      chat.name.toLowerCase().includes(q) ||
      chat.info.toLowerCase().includes(q),
  )
})

const selectChat = (chat: Chat) => {
  selectedChat.value = chat
}

const sendMessage = () => {
  if (!newMessage.value.trim() || !selectedChat.value) return

  newMessage.value = ''
}

const clearSearch = () => {
  searchQuery.value = ''
}

const hasSearch = computed(() => searchQuery.value.trim().length > 0)

onMounted(() => {
  if (chats.value.length === 0) {
    dataStore.fetchChats()
    dataStore.fetchMessages()
  }
})
</script>

<template>
  <div class="page">
    <div class="chat-wrap">
      <div class="chat-list">
        <div class="chat-list-head">
          <div class="t">Чаты по заявкам</div>
          <div class="chat-search" :class="{ filled: hasSearch }">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></svg>
            <input
              v-model="searchQuery"
              placeholder="Поиск по номеру заявки"
            />
            <button v-if="hasSearch" class="search-clear" @click="clearSearch" title="Очистить">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          </div>
        </div>
        <div class="chat-items">
          <div
            v-for="chat in filteredChats"
            :key="String(chat.id)"
            class="chat-item"
            :class="{ active: selectedChat?.id === chat.id }"
            @click="selectChat(chat)"
          >
            <div class="ci-ava">О</div>
            <div class="ci-body">
              <div class="ci-top">
                <span class="ci-name">{{ chat.name }}</span>
                <span v-if="chat.unread > 0" class="ci-un">{{ chat.unread }}</span>
              </div>
              <div class="ci-prev ci-info">{{ chat.info }}</div>
            </div>
          </div>
          <div v-if="chats.length === 0" class="chat-empty">Нет чатов</div>
          <div v-else-if="filteredChats.length === 0" class="chat-empty">Ничего не найдено</div>
        </div>
      </div>

      <div class="chat-main">
        <template v-if="selectedChat">
          <div class="chat-head">
            <div class="h-ava">О</div>
            <div>
              <div class="h-title">{{ selectedChat.name }}</div>
              <div class="h-sub">Менеджер по снабжению</div>
            </div>
            <div class="chat-head-search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></svg>
              <input placeholder="Поиск по сообщениям" />
            </div>
          </div>
          <div class="chat-body" ref="messagesRef">
            <template v-for="(msg, idx) in messages" :key="idx">
              <div v-if="msg.type === 'sep'" class="day-sep">{{ msg.sep }}</div>
              <div v-else class="msg" :class="msg.type">
                <div class="bubble">{{ msg.text }}</div>
                <div class="time">{{ msg.time }}</div>
              </div>
            </template>
            <div v-if="messages.length === 0" class="msg-empty">Нет сообщений</div>
          </div>
          <div class="chat-input">
            <div class="composer">
              <button class="ic-btn" title="Прикрепить файл">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 12l-8.5 8.5a5 5 0 01-7-7L14 5a3 3 0 014 4l-9 9a1 1 0 01-2-2l8-8" /></svg>
              </button>
              <textarea
                class="msg-field"
                rows="1"
                placeholder="Напишите сообщение... (Shift+Enter — новая строка)"
                v-model="newMessage"
              />
              <button class="ic-btn" title="Голосовое сообщение">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0014 0M12 18v3" /></svg>
              </button>
              <button class="send-btn" title="Отправить" @click="sendMessage">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12l16-8-6 16-3-6-7-2z" /></svg>
              </button>
            </div>
          </div>
        </template>
        <div v-else class="chat-placeholder">Выберите чат слева</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.chat-wrap {
  display: grid;
  grid-template-columns: 340px 1fr;
  height: calc(100vh - 130px);
  background: #fff;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
}

.chat-list {
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.chat-list-head {
  padding: 18px 18px 12px;
}

.chat-list-head .t {
  font-weight: 700;
  font-size: 15px;
  margin-bottom: 12px;
}

.chat-search {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f5f6f8;
  border-radius: 11px;
  padding: 10px 12px;
  color: var(--text-3);
}

.chat-search svg {
  width: 16px;
  height: 16px;
}

.chat-search input {
  border: none;
  background: transparent;
  outline: none;
  flex: 1;
  font-size: 13px;
}

.chat-items {
  flex: 1;
  overflow-y: auto;
}

.chat-item {
  display: flex;
  gap: 12px;
  padding: 13px 18px;
  cursor: pointer;
  border-left: 3px solid transparent;
}

.chat-item:hover {
  background: #f7f9fb;
}

.chat-item.active {
  background: var(--active-bg);
  border-left-color: var(--blue);
}

.ci-ava {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #e7f0fb;
  color: #2f7fd6;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 13px;
}

.ci-body {
  flex: 1;
  min-width: 0;
}

.ci-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ci-name {
  font-weight: 600;
  font-size: 13.5px;
}

.ci-un {
  background: #1e4e86;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  min-width: 20px;
  height: 20px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
}

.ci-prev {
  font-size: 12.5px;
  color: var(--text-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 3px;
}

.ci-info {
  color: var(--text-2);
  font-weight: 500;
}

.chat-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.chat-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 22px;
  border-bottom: 1px solid var(--border);
}

.chat-head .h-ava {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e7f0fb;
  color: #2f7fd6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  flex-shrink: 0;
}

.chat-head .h-title {
  font-weight: 700;
}

.chat-head .h-sub {
  font-size: 12.5px;
  color: var(--text-2);
  margin-top: 2px;
}

.chat-head-search {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f5f6f8;
  border-radius: 11px;
  padding: 9px 12px;
  color: var(--text-3);
  min-width: 230px;
}

.chat-head-search svg {
  width: 15px;
  height: 15px;
}

.chat-head-search input {
  border: none;
  background: transparent;
  outline: none;
  flex: 1;
  font-size: 13px;
}

.chat-body {
  flex: 1;
  overflow-y: auto;
  padding: 22px 26px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  background: #fbfcfd;
}

.day-sep {
  align-self: center;
  background: #eef0f3;
  color: var(--text-2);
  font-size: 12px;
  font-weight: 600;
  padding: 5px 14px;
  border-radius: 20px;
  margin: 10px 0;
}

.msg {
  max-width: 66%;
  display: flex;
  flex-direction: column;
}

.msg.in {
  align-self: flex-start;
  align-items: flex-start;
}

.msg.out {
  align-self: flex-end;
  align-items: flex-end;
}

.bubble {
  padding: 12px 16px;
  border-radius: 16px;
  font-size: 13.5px;
  line-height: 1.4;
}

.msg.in .bubble {
  background: #eef1f5;
  color: var(--text);
  border-bottom-left-radius: 5px;
}

.msg.out .bubble {
  background: linear-gradient(180deg, #2f84dc, #1e6fce);
  color: #fff;
  border-bottom-right-radius: 5px;
}

.msg .time {
  font-size: 11px;
  color: var(--text-3);
  margin-top: 4px;
}

.chat-input {
  padding: 14px 20px;
  border-top: 1px solid var(--border);
  background: #fff;
}

.composer {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #fff;
  border: 1px solid #e3e7ee;
  border-radius: 16px;
  padding: 6px 8px 6px 10px;
  box-shadow: 0 1px 3px rgba(20, 30, 50, .04);
}

.composer .ic-btn {
  color: #9aa4b2;
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 7px;
  border-radius: 9px;
  flex-shrink: 0;
}

.composer .ic-btn:hover {
  background: #f2f4f8;
  color: #5b6472;
}

.composer .ic-btn svg {
  width: 19px;
  height: 19px;
}

.msg-field {
  flex: 1;
  border: none;
  outline: none;
  resize: none;
  background: transparent;
  font-family: inherit;
  font-size: 14px;
  color: var(--text);
  line-height: 1.45;
  padding: 9px 4px;
  max-height: 120px;
}

.msg-field::placeholder {
  color: #8aa3cf;
}

.send-btn {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  background: #7fb0e6;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background .15s;
}

.send-btn:hover {
  background: #6aa2e0;
}

.send-btn svg {
  width: 18px;
  height: 18px;
}

.chat-empty {
  padding: 24px 16px;
  color: var(--text-3);
  font-size: 13px;
  text-align: center;
}

.chat-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  color: var(--text-3);
  font-size: 16px;
}

.msg-empty {
  text-align: center;
  color: var(--text-3);
  font-size: 13px;
  padding: 40px 0;
}

@media (max-width: 1080px) {
  .chat-wrap {
    grid-template-columns: 1fr;
  }
  .chat-list {
    display: none;
  }
}
</style>

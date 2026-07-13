<template>
  <div class="not-found">
    <h1>404</h1>
    <p>Страница не найдена</p>
    <router-link to="/" class="link">Вернуться на главную</router-link>
  </div>
</template>

<style scoped>
.not-found {
  text-align: center;
  padding: 80px 20px;
}

.not-found h1 {
  font-size: 72px;
  color: var(--text-3);
  margin-bottom: 16px;
}

.not-found p {
  font-size: 20px;
  color: var(--text-2);
  margin-bottom: 24px;
}
</style>
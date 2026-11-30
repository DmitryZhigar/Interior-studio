<script setup lang="ts">
definePageMeta({
  middleware: 'admin'
})
</script>
<template>
  <section class="admin-shell">
    <div class="admin-stagger">
      <p class="eyebrow eyebrow--line mb-5" style="--i: 0">
        Администрирование
      </p>
      <h1 class="heading-2 mb-12 text-ivory" style="--i: 1">
        Панель управления
      </h1>

      <div class="grid grid-cols-1 gap-6 md:grid-cols-2" style="--i: 2">
        <NuxtLink
          to="/admin/projects"
          class="admin-card admin-card--link group block p-8 sm:p-10"
        >
          <p class="eyebrow mb-6">
            Портфолио
          </p>
          <h2 class="heading-3 text-ivory transition-colors duration-500 group-hover:text-brass-light">
            Проекты
          </h2>
          <p class="mt-3 text-body text-ivory-muted">
            Добавление, редактирование и удаление проектов
          </p>
          <span class="mt-8 inline-flex items-center gap-3 text-caption font-semibold uppercase tracking-[0.18em] text-brass-light">
            Открыть
            <span class="transition-transform duration-500 ease-out-expo group-hover:translate-x-1" aria-hidden="true">→</span>
          </span>
        </NuxtLink>

        <NuxtLink
          to="/admin/categories"
          class="admin-card admin-card--link group block p-8 sm:p-10"
        >
          <p class="eyebrow mb-6">
            Структура
          </p>
          <h2 class="heading-3 text-ivory transition-colors duration-500 group-hover:text-brass-light">
            Категории
          </h2>
          <p class="mt-3 text-body text-ivory-muted">
            Категории для фильтра на странице проектов
          </p>
          <span class="mt-8 inline-flex items-center gap-3 text-caption font-semibold uppercase tracking-[0.18em] text-brass-light">
            Открыть
            <span class="transition-transform duration-500 ease-out-expo group-hover:translate-x-1" aria-hidden="true">→</span>
          </span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

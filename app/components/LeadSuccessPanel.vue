<script setup lang="ts">
const emit = defineEmits<{ close: [] }>()

const { t } = useLocale()

const titleId = useId()
const textId = useId()
const closeBtn = ref<HTMLButtonElement | null>(null)

onMounted(() => {
  closeBtn.value?.focus()
})
</script>

<template>
  <div
    class="lead-success relative w-full max-w-xl overflow-hidden border border-[var(--border-color)] bg-ink-800 px-6 pb-11 pt-20 text-center shadow-2xl sm:px-14 sm:pb-14 sm:pt-20"
    role="dialog"
    aria-modal="true"
    :aria-labelledby="titleId"
    :aria-describedby="textId"
  >
    <div
      class="card-glow"
      aria-hidden="true"
    />

    <button
      type="button"
      class="absolute end-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-[var(--border-strong)] text-lg leading-none text-ivory-muted transition hover:rotate-90 hover:border-brass hover:text-brass-light sm:end-5 sm:top-5"
      :aria-label="t('leadSuccess.close')"
      @click="emit('close')"
    >
      &times;
    </button>

    <div class="relative z-10">
      <div
        class="lead-success__mark mx-auto text-brass"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 72 72"
          fill="none"
        >
          <circle
            cx="36"
            cy="36"
            r="34.5"
            stroke="currentColor"
            stroke-width="1"
          />
          <path
            d="M23 37.5 32.2 46.6 50 26.5"
            stroke="var(--accent-light)"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>

      <h2
        :id="titleId"
        class="mx-auto mt-8 max-w-md font-display text-[clamp(2.125rem,1.45rem+1.7vw,3.15rem)] font-normal leading-[1.05] tracking-[-0.02em] text-ivory"
      >
        {{ t('leadSuccess.title') }}
      </h2>

      <p
        :id="textId"
        class="mx-auto mt-4 max-w-md text-body text-ivory-muted"
      >
        {{ t('leadSuccess.text') }}
      </p>

      <div class="mt-10 flex justify-center">
        <button
          ref="closeBtn"
          type="button"
          class="btn-primary w-full sm:w-auto sm:min-w-[14rem]"
          @click="emit('close')"
        >
          {{ t('leadSuccess.close') }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.lead-success__mark {
  width: 4.75rem;
  height: 4.75rem;
}

.lead-success__mark svg {
  display: block;
  width: 100%;
  height: 100%;
}

@media (prefers-reduced-motion: reduce) {
  .lead-success__mark,
  .lead-success button {
    transition: none;
  }
}
</style>

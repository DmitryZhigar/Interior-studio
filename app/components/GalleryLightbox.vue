<script setup lang="ts">
const props = defineProps<{
  images: string[]
  title: string
}>()

const index = defineModel<number | null>({ default: null })

const { t } = useLocale()

const total = computed(() => props.images.length)
const image = computed(() =>
  index.value === null ? '' : props.images[index.value] || ''
)
const displayIndex = computed(() => (index.value ?? 0) + 1)

let locked = false

const lockScroll = (on: boolean) => {
  if (!import.meta.client || locked === on) return
  locked = on
  document.documentElement.classList.toggle('is-scroll-locked', on)
}

const close = () => {
  index.value = null
}

const step = (delta: number) => {
  if (index.value === null || total.value < 2) return
  index.value = (index.value + delta + total.value) % total.value
}

const isRtl = () => import.meta.client && document.documentElement.dir === 'rtl'

const onKeydown = (event: KeyboardEvent) => {
  if (index.value === null) return
  const target = event.target as HTMLElement | null
  if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return

  if (event.key === 'Escape') {
    event.preventDefault()
    close()
    return
  }

  const forward = isRtl() ? 'ArrowLeft' : 'ArrowRight'
  const back = isRtl() ? 'ArrowRight' : 'ArrowLeft'
  if (event.key === forward) {
    event.preventDefault()
    step(1)
  } else if (event.key === back) {
    event.preventDefault()
    step(-1)
  }
}

let touchX = 0
let touchY = 0

const onTouchStart = (event: TouchEvent) => {
  const touch = event.touches[0]
  touchX = touch?.clientX ?? 0
  touchY = touch?.clientY ?? 0
}

const onTouchEnd = (event: TouchEvent) => {
  const touch = event.changedTouches[0]
  const raw = (touch?.clientX ?? 0) - touchX
  const dx = raw * (isRtl() ? -1 : 1)
  const dy = (touch?.clientY ?? 0) - touchY
  if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy)) return
  step(dx < 0 ? 1 : -1)
}

const closeBtn = ref<HTMLButtonElement | null>(null)

watch(index, async (value) => {
  lockScroll(value !== null)
  if (value !== null) {
    await nextTick()
    closeBtn.value?.focus()
  }
})

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  if (index.value !== null) lockScroll(true)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  lockScroll(false)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="lightbox">
      <div
        v-if="index !== null"
        class="gallery-lightbox"
        role="dialog"
        aria-modal="true"
        :aria-label="t('ui.gallery')"
        @click.self="close"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <div
          class="gallery-lightbox__stage"
          @click.self="close"
        >
          <Transition name="lb-img" mode="out-in">
            <div
              :key="index ?? 0"
              class="gallery-lightbox__frame"
            >
              <img
                :src="image"
                :alt="`${title} ${displayIndex}`"
                class="gallery-lightbox__img"
                draggable="false"
              >
            </div>
          </Transition>
        </div>

        <p class="gallery-lightbox__count" aria-live="polite">
          {{ displayIndex }} / {{ total }}
        </p>

        <button
          ref="closeBtn"
          type="button"
          class="gallery-lightbox__btn gallery-lightbox__close"
          :aria-label="t('estimate.close')"
          @click="close"
        >
          ✕
        </button>

        <button
          v-if="total > 1"
          type="button"
          class="gallery-lightbox__btn gallery-lightbox__prev"
          :aria-label="t('ui.slider.prev')"
          @click="step(-1)"
        >
          <span class="rtl-mirror inline-block">←</span>
        </button>

        <button
          v-if="total > 1"
          type="button"
          class="gallery-lightbox__btn gallery-lightbox__next"
          :aria-label="t('ui.slider.next')"
          @click="step(1)"
        >
          <span class="rtl-mirror inline-block">→</span>
        </button>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.gallery-lightbox {
  position: fixed;
  inset: 0;
  z-index: 160;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0d0b0a;
  touch-action: none;
  overscroll-behavior: none;
}

.gallery-lightbox__stage {
  display: grid;
  width: min(92vw, 1440px);
  height: 86svh;
  place-items: center;
}

.gallery-lightbox__frame {
  grid-area: 1 / 1;
  display: grid;
  place-items: center;
}

.gallery-lightbox__img {
  max-width: min(92vw, 1440px);
  max-height: 86svh;
  width: auto;
  height: auto;
  object-fit: contain;
  user-select: none;
  -webkit-user-drag: none;
}

.gallery-lightbox__count {
  position: absolute;
  z-index: 2;
  top: 1.35rem;
  left: 50%;
  transform: translateX(-50%);
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: clamp(1.35rem, 1rem + 1vw, 1.75rem);
  font-style: italic;
  color: rgba(237, 230, 219, 0.82);
  direction: ltr;
  unicode-bidi: isolate;
}

.gallery-lightbox__btn {
  position: absolute;
  z-index: 2;
  display: grid;
  height: 3rem;
  width: 3rem;
  place-items: center;
  border-radius: 999px;
  border: 1px solid rgba(198, 164, 122, 0.5);
  color: #dcc3a1;
  background: rgba(18, 16, 14, 0.55);
  transition: background-color 0.4s ease, color 0.4s ease, border-color 0.4s ease;
}

.gallery-lightbox__btn:hover {
  background: #c6a47a;
  color: #12100e;
  border-color: #c6a47a;
}

.gallery-lightbox__close { top: 1.15rem; inset-inline-end: 1.15rem; }
.gallery-lightbox__prev { top: 50%; inset-inline-start: 1.15rem; transform: translateY(-50%); }
.gallery-lightbox__next { top: 50%; inset-inline-end: 1.15rem; transform: translateY(-50%); }

.lightbox-enter-active,
.lightbox-leave-active {
  transition: opacity 0.4s var(--ease-out-expo);
}

.lightbox-enter-from,
.lightbox-leave-to {
  opacity: 0;
}

.lb-img-enter-active,
.lb-img-leave-active {
  transition: opacity 0.38s var(--ease-out-expo), transform 0.45s var(--ease-out-expo);
}

.lb-img-enter-from {
  opacity: 0;
  transform: scale(0.985);
}

.lb-img-leave-to {
  opacity: 0;
  transform: scale(1.015);
}
</style>

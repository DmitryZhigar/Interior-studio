<script setup lang="ts">
const route = useRoute()
const { t } = useLocale()

const root = ref<HTMLElement | null>(null)
const enabled = ref(false)
const visible = ref(false)
const hot = ref(false)
const overField = ref(false)

const label = computed(() => t('ui.cursorView'))

const FIELD = 'input, textarea, select, option, label, .field, [contenteditable="true"]'

let raf = 0
let mx = 0
let my = 0
let cx = 0
let cy = 0
let hasPointer = false
let listening = false
let fineMq: MediaQueryList | null = null
let reduceMq: MediaQueryList | null = null

const paint = () => {
  cx += (mx - cx) * 0.16
  cy += (my - cy) * 0.16
  const el = root.value
  if (el) el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`

  if (Math.abs(mx - cx) > 0.2 || Math.abs(my - cy) > 0.2) {
    raf = requestAnimationFrame(paint)
  } else {
    raf = 0
    if (el) el.style.transform = `translate3d(${mx.toFixed(2)}px, ${my.toFixed(2)}px, 0)`
  }
}

const kick = () => {
  if (!raf) raf = requestAnimationFrame(paint)
}

const syncHot = (target: EventTarget | null) => {
  const node = target instanceof Element ? target : null
  if (!node) {
    hot.value = false
    overField.value = false
    return
  }
  overField.value = !!node.closest(FIELD)
  hot.value = !overField.value && !!node.closest('[data-cursor]')
}

const onMove = (event: PointerEvent) => {
  if (event.pointerType === 'touch') return
  mx = event.clientX
  my = event.clientY
  if (!hasPointer) {
    hasPointer = true
    cx = mx
    cy = my
    visible.value = true
  }
  syncHot(event.target)
  kick()
}

const onLeaveWindow = (event: MouseEvent) => {
  if (!event.relatedTarget) visible.value = false
}

const stop = () => {
  if (listening) {
    listening = false
    window.removeEventListener('pointermove', onMove)
    document.removeEventListener('mouseout', onLeaveWindow)
  }
  if (raf) cancelAnimationFrame(raf)
  raf = 0
  visible.value = false
  hot.value = false
  document.documentElement.classList.remove('editorial-cursor')
}

const start = () => {
  if (listening) return
  listening = true
  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('mouseout', onLeaveWindow)
}

const allowed = () =>
  !!fineMq?.matches &&
  !reduceMq?.matches &&
  !route.path.startsWith('/admin')

const apply = () => {
  if (!fineMq) return
  if (allowed()) {
    enabled.value = true
    document.documentElement.classList.add('editorial-cursor')
    start()
    return
  }
  enabled.value = false
  stop()
}

onMounted(() => {
  fineMq = window.matchMedia('(hover: hover) and (pointer: fine)')
  reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)')
  fineMq.addEventListener('change', apply)
  reduceMq.addEventListener('change', apply)
  apply()
})

watch(() => route.path, () => apply())

onBeforeUnmount(() => {
  fineMq?.removeEventListener('change', apply)
  reduceMq?.removeEventListener('change', apply)
  stop()
})
</script>

<template>
  <div
    v-show="enabled && visible && !overField"
    ref="root"
    class="editorial-cursor"
    :class="{ 'is-hot': hot }"
    aria-hidden="true"
  >
    <div class="editorial-cursor__ring">
      <span class="editorial-cursor__label">{{ label }}</span>
    </div>
  </div>
</template>

<style scoped>
.editorial-cursor {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 220;
  pointer-events: none;
  will-change: transform;
}

.editorial-cursor__ring {
  display: grid;
  place-items: center;
  width: 14px;
  height: 14px;
  margin: -7px 0 0 -7px;
  border-radius: 999px;
  border: 1px solid rgba(198, 164, 122, 0.9);
  background: transparent;
  transition:
    width 0.6s var(--ease-out-expo),
    height 0.6s var(--ease-out-expo),
    margin 0.6s var(--ease-out-expo),
    background-color 0.5s ease,
    border-color 0.5s ease;
}

.editorial-cursor.is-hot .editorial-cursor__ring {
  width: 6.75rem;
  height: 6.75rem;
  margin: -3.375rem 0 0 -3.375rem;
  background: rgba(18, 16, 14, 0.78);
  border-color: rgba(220, 195, 161, 0.95);
}

.editorial-cursor__label {
  max-width: 5.5rem;
  padding-inline: 0.4rem;
  opacity: 0;
  transform: translate3d(0, 5px, 0);
  font-family: "Cormorant Garamond", Georgia, serif;
  font-size: 1.15rem;
  font-style: italic;
  font-weight: 500;
  line-height: 1;
  letter-spacing: 0.01em;
  text-align: center;
  color: var(--text-primary);
  transition: opacity 0.45s ease, transform 0.55s var(--ease-out-expo);
}

.editorial-cursor.is-hot .editorial-cursor__label {
  opacity: 1;
  transform: translate3d(0, 0, 0);
}
</style>

<style>
@media (hover: hover) and (pointer: fine) {
  html.editorial-cursor,
  html.editorial-cursor * {
    cursor: none !important;
  }

  html.editorial-cursor input,
  html.editorial-cursor textarea,
  html.editorial-cursor select,
  html.editorial-cursor option,
  html.editorial-cursor label,
  html.editorial-cursor .field,
  html.editorial-cursor .field *,
  html.editorial-cursor [contenteditable='true'] {
    cursor: auto !important;
  }

  html.editorial-cursor input:not([type='checkbox']):not([type='radio']):not([type='range']):not([type='file']),
  html.editorial-cursor textarea {
    cursor: text !important;
  }
}
</style>

<script setup lang="ts">
const route = useRoute()
const nuxtApp = useNuxtApp()

const root = ref<HTMLElement | null>(null)
const enabled = ref(false)
const visible = ref(false)
const interactive = ref(false)
const overField = ref(false)

const FIELD = 'input, textarea, select, option, label, .field, [contenteditable="true"]'
const INTERACTIVE = 'a, button, [role="button"], summary'

// Steady-state lag is roughly pointer velocity / FOLLOW. 420/s stays inside
// the ring on a normal move and leaves only a short glide on a fast flick.
const FOLLOW = 420

// Survives a remount during a page transition, so the ring can reappear at
// the last pointer position instead of waiting for the next move.
const pointer = useState('editorial-cursor-point', () => ({ x: 0, y: 0, has: false }))

let raf = 0
let mx = 0
let my = 0
let cx = 0
let cy = 0
let hasPointer = false
// True only while the pointer is over the page. A viewport exit clears it
// without forgetting `hasPointer`, so the ring can reappear on the way back.
let pointerInside = false
let listening = false
let lastTime = 0
let fineMq: MediaQueryList | null = null
let reduceMq: MediaQueryList | null = null

const writeTransform = (x: number, y: number) => {
  const el = root.value
  if (!el) return
  el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`
}

const paint = (now: number) => {
  const dt = lastTime ? Math.min((now - lastTime) / 1000, 1 / 30) : 1 / 60
  lastTime = now
  const k = 1 - Math.exp(-FOLLOW * dt)
  cx += (mx - cx) * k
  cy += (my - cy) * k

  const dx = mx - cx
  const dy = my - cy
  if (dx * dx + dy * dy < 0.09) {
    cx = mx
    cy = my
    writeTransform(cx, cy)
    raf = 0
    lastTime = 0
    return
  }

  writeTransform(cx, cy)
  raf = requestAnimationFrame(paint)
}

const kick = () => {
  if (!raf) raf = requestAnimationFrame(paint)
}

const placeAtPointer = () => {
  cx = mx
  cy = my
  writeTransform(cx, cy)
}

const syncTarget = (target: EventTarget | null) => {
  const node = target instanceof Element ? target : null
  if (!node) {
    interactive.value = false
    overField.value = false
    return
  }
  overField.value = !!node.closest(FIELD)
  interactive.value = !overField.value && !!node.closest(INTERACTIVE)
}

const remember = (x: number, y: number) => {
  pointer.value.x = x
  pointer.value.y = y
  pointer.value.has = true
}

const restoreMemory = () => {
  if (!pointer.value.has || !allowed()) return
  mx = pointer.value.x
  my = pointer.value.y
  cx = mx
  cy = my
  hasPointer = true
  pointerInside = true
  visible.value = true
  const hit = document.elementFromPoint(mx, my)
  if (hit) syncTarget(hit)
  placeAtPointer()
}

const pointInsideViewport = (x: number, y: number) =>
  x >= 0 && y >= 0 && x < window.innerWidth && y < window.innerHeight

const revealAt = (x: number, y: number) => {
  hasPointer = true
  pointerInside = true
  cx = x
  cy = y
  visible.value = true
  writeTransform(x, y)
}

const onMove = (event: PointerEvent) => {
  if (event.pointerType === 'touch') return
  mx = event.clientX
  my = event.clientY
  remember(mx, my)
  // Leaving the window hides the ring but keeps `hasPointer`, so the first
  // move back in must reveal it too — not only the very first move.
  if (!hasPointer || !visible.value) {
    hasPointer = true
    cx = mx
    cy = my
    visible.value = true
    writeTransform(mx, my)
  }
  pointerInside = true
  syncTarget(event.target)
  kick()
}

// Re-entry is not always paired with a pointermove (the pointer can already
// be resting inside when the window is shown again).
const onEnterWindow = (event: PointerEvent) => {
  if (event.pointerType === 'touch') return
  const x = event.clientX
  const y = event.clientY
  if (!pointInsideViewport(x, y)) return
  mx = x
  my = y
  remember(mx, my)
  revealAt(x, y)
  syncTarget(event.target)
}

// `mouseout` bubbles, and route transitions remove the element under the
// pointer, so relatedTarget is null even though the pointer never left the
// window. Only a real viewport exit should hide the ring.
const onLeaveWindow = (event: MouseEvent) => {
  const next = event.relatedTarget
  if (next instanceof Node && document.documentElement.contains(next)) return
  const x = event.clientX
  const y = event.clientY
  if (pointInsideViewport(x, y)) return
  pointerInside = false
  visible.value = false
}

// Focus and tab visibility are not viewport exits. Hiding on `blur` or
// `visibilitychange` sticks the ring at opacity 0 when the pointer is still
// over the page and the browser does not emit a later pointermove.
const revealIfPointerInside = () => {
  if (!listening || !allowed() || !hasPointer) return
  // After alt-tab the browser often skips pointermove. `:hover` on the
  // document is the signal that the pointer is already over the page.
  const hovering = document.documentElement.matches(':hover')
  if (!pointerInside && !hovering) return
  pointerInside = true
  visible.value = true
  placeAtPointer()
}

const onVisibility = () => {
  if (document.hidden) return
  revealIfPointerInside()
}

const onBlur = () => {
  if (pointerInside) return
  visible.value = false
}

const onFocus = () => {
  revealIfPointerInside()
}

const clearHover = () => {
  interactive.value = false
  overField.value = false
}

const stop = () => {
  if (listening) {
    listening = false
    window.removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('pointerleave', onLeaveWindow)
    document.documentElement.removeEventListener('pointerenter', onEnterWindow)
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('blur', onBlur)
    window.removeEventListener('focus', onFocus)
  }
  if (raf) cancelAnimationFrame(raf)
  raf = 0
  lastTime = 0
  hasPointer = false
  pointerInside = false
  visible.value = false
  clearHover()
  document.documentElement.classList.remove('editorial-cursor')
}

const start = () => {
  if (listening) return
  listening = true
  window.addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeaveWindow)
  document.documentElement.addEventListener('pointerenter', onEnterWindow)
  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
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

const restoreAfterNavigation = () => {
  if (!listening || !hasPointer || !allowed()) return
  // Clicking a link means the pointer is on the page. Put the ring back
  // even if a transition briefly fired a leave on the outgoing tree.
  pointerInside = true
  visible.value = true
  clearHover()
  const hit = document.elementFromPoint(mx, my)
  if (hit) syncTarget(hit)
  placeAtPointer()
}

const removePageFinish = nuxtApp.hook('page:finish', () => {
  nextTick(() => {
    requestAnimationFrame(() => restoreAfterNavigation())
  })
})
const removeTransitionFinish = nuxtApp.hook('page:transition:finish', restoreAfterNavigation)

onMounted(() => {
  fineMq = window.matchMedia('(hover: hover) and (pointer: fine)')
  reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)')
  fineMq.addEventListener('change', apply)
  reduceMq.addEventListener('change', apply)
  apply()
  restoreMemory()
})

watch(() => route.fullPath, async () => {
  const keep = listening && hasPointer
  clearHover()
  apply()
  if (!keep || !allowed()) return
  pointerInside = true
  visible.value = true
  placeAtPointer()
  await nextTick()
  placeAtPointer()
})

onBeforeUnmount(() => {
  removePageFinish()
  removeTransitionFinish()
  fineMq?.removeEventListener('change', apply)
  reduceMq?.removeEventListener('change', apply)
  stop()
})
</script>

<template>
  <div
    v-show="enabled"
    ref="root"
    class="editorial-cursor"
    :class="{
      'is-interactive': interactive && !overField,
      'is-hidden': !visible || overField
    }"
    aria-hidden="true"
  >
    <div class="editorial-cursor__ring" />
  </div>
</template>

<style scoped>
.editorial-cursor {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 220;
  opacity: 1;
  pointer-events: none;
  will-change: transform;
}

.editorial-cursor.is-hidden {
  opacity: 0;
}

.editorial-cursor__ring {
  width: 14px;
  height: 14px;
  margin: -7px 0 0 -7px;
  border-radius: 999px;
  border: 1px solid rgba(198, 164, 122, 0.9);
  background: transparent;
  transform: scale(1);
  transition:
    transform 0.16s var(--ease-out-expo),
    border-color 0.16s ease;
}

.editorial-cursor.is-interactive .editorial-cursor__ring {
  transform: scale(1.35);
  border-color: rgba(220, 195, 161, 1);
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

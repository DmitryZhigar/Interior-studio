<script setup lang="ts">
const bar = ref<HTMLElement | null>(null)
const route = useRoute()
let raf = 0

const paint = () => {
  raf = 0
  const el = bar.value
  if (!el) return
  const max = document.documentElement.scrollHeight - window.innerHeight
  const progress = max > 1 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
  el.style.transform = `scaleX(${progress.toFixed(4)})`
}

const request = () => {
  if (!raf) raf = requestAnimationFrame(paint)
}

onMounted(() => {
  paint()
  window.addEventListener('scroll', request, { passive: true })
  window.addEventListener('resize', request, { passive: true })
})

watch(() => route.fullPath, async () => {
  await nextTick()
  request()
})

onBeforeUnmount(() => {
  if (raf) cancelAnimationFrame(raf)
  window.removeEventListener('scroll', request)
  window.removeEventListener('resize', request)
})
</script>

<template>
  <div class="scroll-progress" aria-hidden="true">
    <div ref="bar" class="scroll-progress__bar" />
  </div>
</template>

import type { Ref } from 'vue'

/**
 * Subtle scroll parallax. The layer is translated with `translate3d` from a
 * requestAnimationFrame callback and never moves farther than the overflow
 * clipped by its parent, so the frame never shows a gap.
 * Disabled while `prefers-reduced-motion: reduce` matches.
 *
 * `frame` is the element whose scroll progress drives the drift (defaults to
 * the layer's parent, which is also the clip box).
 */
export function useHeroParallax(
  layer: Ref<HTMLElement | null>,
  frame?: Ref<HTMLElement | null>
) {
  let raf = 0
  let reduced = false
  let bleed = 0
  let mq: MediaQueryList | null = null

  const measure = () => {
    const layerEl = layer.value
    const clip = layerEl?.parentElement
    if (!layerEl || !clip) {
      bleed = 0
      return
    }
    bleed = Math.max(0, (layerEl.offsetHeight - clip.clientHeight) / 2)
  }

  const paint = () => {
    raf = 0
    const layerEl = layer.value
    if (!layerEl) return

    if (reduced) {
      if (layerEl.style.transform) layerEl.style.transform = ''
      return
    }

    const track = frame?.value ?? layerEl.parentElement
    if (!track) return

    if (bleed <= 0) measure()

    const rect = track.getBoundingClientRect()
    const progress = Math.min(1, Math.max(0, -rect.top / Math.max(rect.height, 1)))
    // Leave a hair of the bleed unused so sub-pixel rounding cannot open a gap.
    const y = bleed * progress * 0.92
    layerEl.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`
  }

  const request = () => {
    if (!raf) raf = requestAnimationFrame(paint)
  }

  const onResize = () => {
    measure()
    request()
  }

  const onMotion = () => {
    reduced = mq?.matches ?? false
    if (reduced && layer.value) layer.value.style.transform = ''
    else request()
  }

  onMounted(() => {
    mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduced = mq.matches
    mq.addEventListener('change', onMotion)
    measure()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    request()
  })

  onBeforeUnmount(() => {
    if (raf) cancelAnimationFrame(raf)
    mq?.removeEventListener('change', onMotion)
    window.removeEventListener('scroll', request)
    window.removeEventListener('resize', onResize)
    if (layer.value) layer.value.style.transform = ''
  })
}

import type { Directive } from 'vue'
import { bindReveal, refreshReveals, unbindReveal, type RevealOptions } from '~/composables/useReveal'

/**
 * v-reveal — IntersectionObserver reveal.
 *
 *   <section v-reveal>                       soft translate + fade
 *   <div v-reveal="{ stagger: true }">       children marked [data-reveal]
 *   <div v-reveal="{ y: 36, delay: 0.12 }">  custom travel / delay
 *
 * SSR, no-JS and prefers-reduced-motion all render the content visible.
 * Nodes already in or above the viewport are revealed immediately.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const directive: Directive<HTMLElement, RevealOptions | undefined> = {
    getSSRProps: () => ({}),
    mounted(el, binding) {
      bindReveal(el, binding.value || {})
    },
    updated(el, binding) {
      bindReveal(el, binding.value || {})
    },
    unmounted(el) {
      unbindReveal(el)
    }
  }

  nuxtApp.vueApp.directive('reveal', directive)

  if (import.meta.client) {
    nuxtApp.hook('page:finish', () => {
      requestAnimationFrame(() => refreshReveals())
    })
  }
})

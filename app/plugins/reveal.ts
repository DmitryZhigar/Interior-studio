import type { Directive } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/**
 * v-reveal — reveal-on-scroll powered by GSAP ScrollTrigger.
 *
 *   <section v-reveal>                       fades/slides the element itself
 *   <div v-reveal="{ stagger: true }">       animates children marked [data-reveal]
 *   <div v-reveal="{ y: 60, delay: .2 }">    custom offset / delay
 *
 * Respects prefers-reduced-motion (content is simply shown).
 * Registered universally so SSR renders the markup untouched.
 */
type RevealOptions = {
  stagger?: boolean
  y?: number
  delay?: number
  duration?: number
}

type RevealEl = HTMLElement & { __reveal?: { kill: () => void } }

export default defineNuxtPlugin((nuxtApp) => {
  if (import.meta.client) {
    gsap.registerPlugin(ScrollTrigger)
  }

  const directive: Directive<RevealEl, RevealOptions | undefined> = {
    getSSRProps: () => ({}),
    mounted(el, binding) {
      if (!import.meta.client) return

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduce) return

      const opts = binding.value || {}
      const targets = opts.stagger
        ? Array.from(el.querySelectorAll<HTMLElement>('[data-reveal]'))
        : [el]

      if (!targets.length) return

      const tween = gsap.fromTo(
        targets,
        { autoAlpha: 0, y: opts.y ?? 48 },
        {
          autoAlpha: 1,
          y: 0,
          duration: opts.duration ?? 1.1,
          delay: opts.delay ?? 0,
          ease: 'expo.out',
          stagger: opts.stagger ? 0.12 : 0,
          clearProps: 'transform,visibility',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true
          }
        }
      )

      el.__reveal = {
        kill: () => {
          tween.scrollTrigger?.kill()
          tween.kill()
        }
      }
    },
    unmounted(el) {
      el.__reveal?.kill()
    }
  }

  nuxtApp.vueApp.directive('reveal', directive)

  if (import.meta.client) {
    // refresh trigger positions once a new page has finished transitioning in
    nuxtApp.hook('page:transition:finish', () => {
      ScrollTrigger.refresh()
    })
  }
})

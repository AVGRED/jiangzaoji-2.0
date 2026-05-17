import { useIntersectionObserver } from '@vueuse/core'
import { ref, type Ref } from 'vue'

export function useReveal(target: Ref<HTMLElement | null>, options?: {
  threshold?: number
  rootMargin?: string
}) {
  const isInView = ref(false)

  const { stop } = useIntersectionObserver(
    target,
    ([{ isIntersecting }]) => {
      if (isIntersecting) {
        isInView.value = true
        stop()
      }
    },
    {
      threshold: options?.threshold ?? 0.12,
      rootMargin: options?.rootMargin ?? '0px 0px -60px 0px',
    },
  )

  return { isInView }
}

// v-reveal 指令 — 全局注册后在模板中使用 v-reveal
export const vReveal = {
  mounted(el: HTMLElement) {
    el.classList.add('reveal-target')
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('in-view')
          observer.unobserve(el)
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' },
    )
    observer.observe(el)
    ;(el as any).__revealObserver = observer
  },
  unmounted(el: HTMLElement) {
    ;(el as any).__revealObserver?.unobserve(el)
  },
}

// 检测 WebP 支持
const supportsWebP = (() => {
  let cached: boolean | null = null
  return () => {
    if (cached !== null) return cached
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    const dataUrl = canvas.toDataURL('image/webp')
    cached = dataUrl.startsWith('data:image/webp')
    return cached
  }
})()

// 占位图 SVG
const placeholderSvg =
  'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Crect fill=%22%23f0ebe0%22 width=%22100%22 height=%22100%22/%3E%3C/svg%3E'

// 全局懒加载指令 v-lazy
export const vLazy = {
  mounted(el: HTMLImageElement) {
    const src = el.getAttribute('data-src') || el.src
    if (!src || src === placeholderSvg) return

    // 立即使用原生 loading=lazy
    el.loading = 'lazy'

    // IntersectionObserver 接近时加载
    el.setAttribute('data-src', src)
    el.src = placeholderSvg

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const realSrc = el.getAttribute('data-src') || src
          el.src = realSrc
          el.classList.add('lazy-loaded')
          observer.unobserve(el)
        }
      },
      { rootMargin: '200px 0px' },
    )
    observer.observe(el)
    ;(el as any).__lazyObserver = observer
  },
  unmounted(el: HTMLImageElement) {
    ;(el as any).__lazyObserver?.unobserve(el)
  },
}

export function useLazyImage() {
  return { supportsWebP, placeholderSvg }
}

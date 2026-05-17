<script setup lang="ts">
import { ref, onMounted, onUnmounted, shallowRef } from 'vue'
import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  DirectionalLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  WebGLRenderer,
} from 'three'

const props = defineProps<{
  artifact: 'vase' | 'cube' | 'sphere' | 'torus' | 'teapot'
  color?: string
  metalness?: number
}>()

const containerRef = ref<HTMLDivElement | null>(null)
const renderer = shallowRef<WebGLRenderer | null>(null)
const scene = shallowRef<Scene | null>(null)
const mesh = shallowRef<Mesh | null>(null)
const isReady = ref(false)

let animationId = 0

function createGeometry(type: string): BufferGeometry {
  switch (type) {
    case 'vase': return new CylinderGeometry(1, 0.7, 2.4, 64, 32)
    case 'cube': return new BoxGeometry(1.6, 1.6, 1.6, 8, 8, 8)
    case 'sphere': return new SphereGeometry(1.3, 64, 48)
    case 'torus': return new TorusGeometry(1, 0.5, 32, 64)
    case 'teapot': {
      // 用组合体模拟茶壶形状
      const g = new SphereGeometry(1.1, 48, 36)
      return g
    }
    default: return new CylinderGeometry(1, 0.8, 2.2, 48, 24)
  }
}

onMounted(() => {
  if (!containerRef.value) return
  const w = containerRef.value.clientWidth
  const h = containerRef.value.clientHeight || 400

  const s = new Scene()
  scene.value = s

  const c = new PerspectiveCamera(45, w / h, 0.1, 100)
  c.position.set(0, 0.3, 5.5)

  const r = new WebGLRenderer({ antialias: true, alpha: true })
  r.setSize(w, h, false)
  r.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  r.outputColorSpace = SRGBColorSpace
  containerRef.value.appendChild(r.domElement)
  renderer.value = r

  // 灯光
  s.add(new AmbientLight(0xffffff, 0.6))
  const key = new DirectionalLight(0xffffff, 1.2)
  key.position.set(4, 5, 5)
  s.add(key)
  const fill = new DirectionalLight(0xffffff, 0.4)
  fill.position.set(-3, 2, -2)
  s.add(fill)
  // 轮廓背光
  const rim = new DirectionalLight(props.color || '#C8102E', 0.5)
  rim.position.set(0, 0, -4)
  s.add(rim)

  // 展品
  const geometry = createGeometry(props.artifact)
  const material = new MeshStandardMaterial({
    color: props.color || '#C8102E',
    roughness: 0.2,
    metalness: props.metalness ?? 0.6,
  })
  const m = new Mesh(geometry, material)
  s.add(m)
  mesh.value = m

  // 展示台
  const pedestal = new Mesh(
    new CylinderGeometry(1.6, 1.8, 0.3, 48),
    new MeshStandardMaterial({ color: '#f5f0e8', roughness: 0.5, metalness: 0.1 }),
  )
  pedestal.position.y = -1.7
  s.add(pedestal)

  // 地面
  const floor = new Mesh(
    new PlaneGeometry(10, 10),
    new MeshStandardMaterial({ color: '#faf8f4', roughness: 0.9 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -1.9
  s.add(floor)

  isReady.value = true

  const animate = () => {
    animationId = requestAnimationFrame(animate)
    if (m) m.rotation.y += 0.006
    r.render(s, c)
  }
  animate()

  const onResize = () => {
    if (!containerRef.value) return
    const nw = containerRef.value.clientWidth
    const nh = containerRef.value.clientHeight || 400
    c.aspect = nw / nh
    c.updateProjectionMatrix()
    r.setSize(nw, nh, false)
  }
  window.addEventListener('resize', onResize)
  onUnmounted(() => {
    window.removeEventListener('resize', onResize)
    cancelAnimationFrame(animationId)
    geometry.dispose()
    material.dispose()
    r.dispose()
  })
})
</script>

<template>
  <div class="relative">
    <div ref="containerRef" class="w-full h-[400px] rounded-2xl overflow-hidden bg-gradient-to-b from-[#1a1a2e] to-[#212121]" />
    <div v-if="!isReady" class="absolute inset-0 flex items-center justify-center bg-black/30 rounded-2xl">
      <div class="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
    </div>
  </div>
</template>

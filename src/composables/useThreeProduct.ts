import { ref, onUnmounted, shallowRef } from 'vue'
import {
  AmbientLight,
  BoxGeometry,
  CylinderGeometry,
  DirectionalLight,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  WebGLRenderer,
  type BufferGeometry,
} from 'three'

export interface ThreeProductOptions {
  imageUrl: string
  category?: string
  autoRotate?: boolean
  rotationSpeed?: number
}

export function useThreeProduct(options: ThreeProductOptions) {
  const containerRef = ref<HTMLDivElement | null>(null)
  const scene = shallowRef<Scene | null>(null)
  const camera = shallowRef<PerspectiveCamera | null>(null)
  const renderer = shallowRef<WebGLRenderer | null>(null)
  const mesh = shallowRef<Mesh | null>(null)
  const isReady = ref(false)
  const isDragging = ref(false)

  let animationId = 0
  let prevX = 0
  let prevY = 0
  let rotationX = 0
  let rotationY = 0
  let autoRotate = options.autoRotate ?? true

  const getGeometry = (cat?: string): BufferGeometry => {
    // 根据品类返回不同的几何体
    if (cat === '陶瓷' || cat === '紫砂') {
      return new CylinderGeometry(1.2, 0.9, 2.6, 64, 32)
    }
    if (cat === '刺绣' || cat === '织锦' || cat === '剪纸') {
      return new PlaneGeometry(3, 2.4)
    }
    if (cat === '木雕' || cat === '玉雕') {
      return new BoxGeometry(1.8, 2.4, 1.2, 4, 4, 4)
    }
    if (cat === '景泰蓝' || cat === '金属工艺') {
      return new CylinderGeometry(1, 1.2, 2.2, 48, 24)
    }
    return new CylinderGeometry(1.1, 0.85, 2.4, 64, 32)
  }

  const init = () => {
    if (!containerRef.value) return

    const width = containerRef.value.clientWidth
    const height = containerRef.value.clientHeight || 500

    // Scene
    const s = new Scene()
    scene.value = s

    // Camera
    const c = new PerspectiveCamera(45, width / height, 0.1, 100)
    c.position.set(0, 0.5, 6)
    camera.value = c

    // Renderer
    const r = new WebGLRenderer({ antialias: true, alpha: true })
    r.setSize(width, height, false)
    r.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    r.outputColorSpace = SRGBColorSpace
    containerRef.value.appendChild(r.domElement)
    renderer.value = r

    // Lighting
    s.add(new AmbientLight(0xffffff, 0.7))
    const key = new DirectionalLight(0xffffff, 1.5)
    key.position.set(5, 5, 5)
    s.add(key)
    const fill = new DirectionalLight(0xffffff, 0.5)
    fill.position.set(-3, 2, -2)
    s.add(fill)
    const rim = new DirectionalLight(0xffffff, 0.8)
    rim.position.set(0, -1, 3)
    s.add(rim)

    // Ground subtle reflection plane
    const ground = new Mesh(
      new PlaneGeometry(20, 20),
      new MeshStandardMaterial({ color: 0xf5f0e8, roughness: 0.9 })
    )
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -2.5
    s.add(ground)

    // Load texture
    const loader = new TextureLoader()
    loader.load(options.imageUrl, (texture) => {
      texture.colorSpace = SRGBColorSpace
      texture.minFilter = LinearMipmapLinearFilter
      texture.magFilter = LinearFilter

      const geometry = getGeometry(options.category)
      const material = new MeshStandardMaterial({
        map: texture,
        roughness: 0.35,
        metalness: 0.05,
        color: 0xffffff,
      })
      const m = new Mesh(geometry, material)
      m.position.y = 0.1
      s.add(m)
      mesh.value = m
      isReady.value = true
    })

    // Start render loop
    const animate = () => {
      animationId = requestAnimationFrame(animate)
      if (mesh.value && autoRotate && !isDragging.value) {
        mesh.value.rotation.y += (options.rotationSpeed ?? 0.005)
      }
      r.render(s, c)
    }
    animate()
  }

  const onMouseDown = (e: MouseEvent) => {
    isDragging.value = true
    prevX = e.clientX
    prevY = e.clientY
  }

  const onMouseMove = (e: MouseEvent) => {
    if (!isDragging.value || !mesh.value) return
    const dx = e.clientX - prevX
    const dy = e.clientY - prevY
    rotationY += dx * 0.01
    rotationX += dy * 0.005
    mesh.value.rotation.set(rotationX, rotationY, 0)
    prevX = e.clientX
    prevY = e.clientY
  }

  const onMouseUp = () => {
    isDragging.value = false
  }

  const onWheel = (e: WheelEvent) => {
    if (!camera.value) return
    e.preventDefault()
    camera.value.position.z = Math.max(2.5, Math.min(12, camera.value.position.z + e.deltaY * 0.01))
  }

  const toggleAutoRotate = () => {
    autoRotate = !autoRotate
    return autoRotate
  }

  const dispose = () => {
    if (animationId) cancelAnimationFrame(animationId)
    if (mesh.value) {
      mesh.value.geometry.dispose()
      if (Array.isArray(mesh.value.material)) {
        mesh.value.material.forEach(m => m.dispose())
      } else {
        mesh.value.material.dispose()
      }
    }
    renderer.value?.dispose()
    if (renderer.value && containerRef.value) {
      containerRef.value.removeChild(renderer.value.domElement)
    }
  }

  onUnmounted(dispose)

  return {
    containerRef,
    isReady,
    isDragging,
    autoRotate,
    init,
    dispose,
    onMouseDown,
    onMouseMove,
    onMouseUp,
    onWheel,
    toggleAutoRotate,
  }
}

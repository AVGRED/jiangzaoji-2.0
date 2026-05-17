import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CartItem } from '@/types'

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const selectedItems = ref<string[]>([])

  const totalCount = computed(() => items.value.reduce((s, i) => s + i.quantity, 0))
  const totalPrice = computed(() => items.value.reduce((s, i) => s + i.price * i.quantity, 0))
  const selectedCount = computed(() => selectedItems.value.length)
  const selectedCartItems = computed(() => {
    const selected = selectedItems.value.length > 0
      ? items.value.filter(item => selectedItems.value.includes(item.productId))
      : items.value
    return selected.map(item => ({ ...item }))
  })

  const addItem = (item: CartItem) => {
    const exist = items.value.find(i => i.productId === item.productId)
    if (exist) {
      exist.quantity += item.quantity
    } else {
      items.value.push({ ...item })
    }
    if (!selectedItems.value.includes(item.productId)) {
      selectedItems.value.push(item.productId)
    }
  }

  const removeItem = (productId: string) => {
    items.value = items.value.filter(i => i.productId !== productId)
    selectedItems.value = selectedItems.value.filter(id => id !== productId)
  }

  const updateQuantity = (productId: string, quantity: number) => {
    const item = items.value.find(i => i.productId === productId)
    if (item) {
      if (quantity <= 0) removeItem(productId)
      else item.quantity = quantity
    }
  }

  const clear = () => {
    items.value = []
    selectedItems.value = []
  }

  const toggleSelect = (productId: string) => {
    selectedItems.value = selectedItems.value.includes(productId)
      ? selectedItems.value.filter(id => id !== productId)
      : [...selectedItems.value, productId]
  }

  const setSelected = (productIds: string[]) => {
    const validIds = new Set(items.value.map(item => item.productId))
    selectedItems.value = [...new Set(productIds)].filter(id => validIds.has(id))
  }

  const selectAll = () => {
    selectedItems.value = items.value.map(item => item.productId)
  }

  const removeSelected = () => {
    if (selectedItems.value.length === 0) {
      clear()
      return
    }

    const selected = new Set(selectedItems.value)
    items.value = items.value.filter(item => !selected.has(item.productId))
    selectedItems.value = []
  }

  return { items, selectedItems, selectedCartItems, totalCount, totalPrice, selectedCount, addItem, removeItem, updateQuantity, clear, toggleSelect, setSelected, selectAll, removeSelected }
}, {
  persist: {
    key: 'jiangzaoji-cart',
    storage: localStorage,
  },
})

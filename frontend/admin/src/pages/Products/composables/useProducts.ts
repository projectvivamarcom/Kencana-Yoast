import { ref, computed, onMounted } from 'vue'
import type { Product } from '../types/product.types'
import { productService } from '../services/product.service'

export function useProducts() {
  const products = ref<Product[]>([])
  const search = ref('')
  const selectedCategory = ref('All')
  const noticeMessage = ref<string | null>(null)
  const isDeleteModalOpen = ref(false)
  const productToDelete = ref<Product | null>(null)

  const categories = ['All', 'Baja Ringan', 'Genteng Metal', 'Hollow & Plafon', 'Atap & Spandek', 'Floor Deck']

  const filteredProducts = computed(() => {
    return products.value.filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(search.value.toLowerCase()) || 
                          p.sku.toLowerCase().includes(search.value.toLowerCase())
      const matchCat = selectedCategory.value === 'All' || p.category === selectedCategory.value
      return matchSearch && matchCat
    })
  })

  const requestDelete = (product: Product) => {
    productToDelete.value = product
    isDeleteModalOpen.value = true
  }

  const confirmDelete = () => {
    if (!productToDelete.value) return
    const id = productToDelete.value.id
    products.value = products.value.filter((p) => p.id !== id)
    isDeleteModalOpen.value = false
    productToDelete.value = null
    noticeMessage.value = 'Produk berhasil dihapus.'
    setTimeout(() => { noticeMessage.value = null }, 3000)
  }

  const cancelDelete = () => {
    isDeleteModalOpen.value = false
    productToDelete.value = null
  }

  onMounted(async () => {
    products.value = await productService.getProducts()
  })

  return {
    products,
    search,
    selectedCategory,
    categories,
    filteredProducts,
    noticeMessage,
    isDeleteModalOpen,
    productToDelete,
    requestDelete,
    confirmDelete,
    cancelDelete
  }
}

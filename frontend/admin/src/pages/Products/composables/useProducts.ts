import { ref, computed } from 'vue'
import { productService, productCategoryService } from '../services/product.service'
import type { Product, ProductCategory, ProductForm, ProductStatus, TemplateType } from '../types/product.types'
import { getTemplatePreset } from '../utils/templatePresets'

export function useProducts() {
  const products = ref<Product[]>([])
  const categories = ref<ProductCategory[]>([])
  const isLoading = ref(false)
  const noticeMessage = ref<string | null>(null)
  const noticeType = ref<'success' | 'error'>('success')

  // Filters
  const search = ref('')
  const selectedCategoryId = ref<number | null>(null)
  const selectedStatus = ref<string>('')

  // Modal state
  const isModalOpen = ref(false)
  const editingProduct = ref<Product | null>(null)
  const isDeleteModalOpen = ref(false)
  const productToDelete = ref<Product | null>(null)
  const isSaving = ref(false)

  // Pagination
  const currentPage = ref(1)
  const perPage = ref(10)

  // Filtered products
  const filteredProducts = computed(() => {
    let list = products.value
    if (search.value) {
      const q = search.value.toLowerCase()
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.tagline ?? '').toLowerCase().includes(q)
      )
    }
    if (selectedCategoryId.value) {
      list = list.filter(p => p.product_category_id === selectedCategoryId.value)
    }
    if (selectedStatus.value) {
      list = list.filter(p => p.status === selectedStatus.value)
    }
    return list
  })

  // Watch filters to reset page
  const totalPages = computed(() => Math.ceil(filteredProducts.value.length / perPage.value) || 1)

  const paginatedProducts = computed(() => {
    const start = (currentPage.value - 1) * perPage.value
    return filteredProducts.value.slice(start, start + perPage.value)
  })

  function resetFilters() {
    search.value = ''
    selectedCategoryId.value = null
    selectedStatus.value = ''
    currentPage.value = 1
  }

  // Quick stats
  const stats = computed(() => {
    const total = products.value.length
    const active = products.value.filter(p => p.status === 'active').length
    const comingSoon = products.value.filter(p => p.status === 'coming_soon').length
    const cats = categories.value.length
    return { total, active, comingSoon, cats }
  })

  // Empty form
  const emptyForm = (): ProductForm => ({
    product_category_id: null,
    name: '',
    slug: '',
    tagline: '',
    description: '',
    hero_image: '',
    thumbnail: '',
    fields: {},
    brochure_pdf: '',
    spec_sheet_pdf: '',
    seo_title: '',
    meta_description: '',
    og_image: '',
    whatsapp_number: '',
    whatsapp_message: '',
    status: 'active',
    sort_order: 0
  })

  const form = ref<ProductForm>(emptyForm())

  // ─── FETCH ───────────────────────────────
  async function fetchAll() {
    isLoading.value = true
    try {
      const [prods, cats] = await Promise.all([
        productService.getAll(),
        productCategoryService.getAll()
      ])
      products.value = prods
      categories.value = cats
    } catch (e: any) {
      showNotice('Gagal memuat data: ' + (e?.response?.data?.message || e.message), 'error')
    } finally {
      isLoading.value = false
    }
  }

  // ─── MODAL ──────────────────────────────
  function openCreate() {
    editingProduct.value = null
    const defaultCat = (selectedCategoryId.value
      ? categories.value.find(c => c.id === selectedCategoryId.value)
      : categories.value[0]) ?? null

    const templateType = (defaultCat?.template_type || 'roofing-visual') as TemplateType
    form.value = getTemplatePreset(templateType, defaultCat?.id ?? null, defaultCat?.name)
    isModalOpen.value = true
  }

  function openEdit(product: Product) {
    editingProduct.value = product
    const cat = categories.value.find(c => c.id === product.product_category_id)
    const templateType = (product.fields?.template_type || cat?.template_type || 'roofing-visual') as TemplateType
    const preset = getTemplatePreset(templateType, product.product_category_id, cat?.name)

    const existingFields = { ...(product.fields ?? {}) }
    if (!existingFields.template_type) {
      existingFields.template_type = templateType
    }

    // Merge any missing arrays or default texts from preset so editor & canvas are 100% filled
    for (const key of Object.keys(preset.fields) as (keyof typeof preset.fields)[]) {
      const val = existingFields[key]
      if (val === undefined || val === null || (Array.isArray(val) && val.length === 0) || val === '') {
        existingFields[key] = preset.fields[key]
      }
    }

    form.value = {
      product_category_id: product.product_category_id,
      name: product.name || preset.name,
      slug: product.slug || preset.slug,
      tagline: product.tagline || preset.tagline,
      description: product.description || preset.description,
      hero_image: product.hero_image || preset.hero_image,
      thumbnail: product.thumbnail || preset.thumbnail,
      fields: existingFields,
      brochure_pdf: product.brochure_pdf || preset.brochure_pdf,
      spec_sheet_pdf: product.spec_sheet_pdf || preset.spec_sheet_pdf,
      seo_title: product.seo_title || preset.seo_title,
      meta_description: product.meta_description || preset.meta_description,
      og_image: product.og_image || preset.og_image,
      whatsapp_number: product.whatsapp_number || preset.whatsapp_number,
      whatsapp_message: product.whatsapp_message || preset.whatsapp_message,
      status: product.status,
      sort_order: product.sort_order
    }
    isModalOpen.value = true
  }

  function closeModal() {
    isModalOpen.value = false
    editingProduct.value = null
    form.value = emptyForm()
  }

  // ─── SAVE ───────────────────────────────
  async function saveProduct() {
    isSaving.value = true
    try {
      if (editingProduct.value) {
        const updated = await productService.update(editingProduct.value.id, form.value)
        const idx = products.value.findIndex(p => p.id === updated.id)
        if (idx !== -1) products.value[idx] = updated
        showNotice(`Produk "${updated.name}" berhasil diperbarui`)
      } else {
        const created = await productService.create(form.value)
        products.value.unshift(created)
        showNotice(`Produk "${created.name}" berhasil ditambahkan`)
      }
      closeModal()
    } catch (e: any) {
      showNotice('Gagal menyimpan: ' + (e?.response?.data?.message || e.message), 'error')
    } finally {
      isSaving.value = false
    }
  }

  // ─── DELETE ─────────────────────────────
  function requestDelete(product: Product) {
    productToDelete.value = product
    isDeleteModalOpen.value = true
  }

  async function confirmDelete() {
    if (!productToDelete.value) return
    try {
      await productService.delete(productToDelete.value.id)
      products.value = products.value.filter(p => p.id !== productToDelete.value!.id)
      showNotice(`Produk "${productToDelete.value.name}" berhasil dihapus`)
    } catch (e: any) {
      showNotice(e?.response?.data?.message || 'Gagal menghapus produk', 'error')
    } finally {
      isDeleteModalOpen.value = false
      productToDelete.value = null
    }
  }

  function cancelDelete() {
    isDeleteModalOpen.value = false
    productToDelete.value = null
  }

  // ─── HELPERS ────────────────────────────
  function showNotice(msg: string, type: 'success' | 'error' = 'success') {
    noticeMessage.value = msg
    noticeType.value = type
  }

  // Init
  fetchAll()

  return {
    products,
    categories,
    filteredProducts,
    isLoading,
    noticeMessage,
    noticeType,
    search,
    selectedCategoryId,
    selectedStatus,
    isModalOpen,
    editingProduct,
    isDeleteModalOpen,
    productToDelete,
    currentPage,
    perPage,
    totalPages,
    paginatedProducts,
    resetFilters,
    stats,
    isSaving,
    form,
    openCreate,
    openEdit,
    closeModal,
    saveProduct,
    requestDelete,
    confirmDelete,
    cancelDelete,
    fetchAll
  }
}

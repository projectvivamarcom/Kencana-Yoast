import { ref, computed } from 'vue'
import { productCategoryService } from '../services/product.service'
import type { ProductCategory, ProductCategoryForm, TemplateType } from '../types/product.types'

export function useProductCategories() {
  const categories = ref<ProductCategory[]>([])
  const isLoading = ref(false)
  const noticeMessage = ref<string | null>(null)
  const noticeType = ref<'success' | 'error'>('success')

  // Modal state
  const isModalOpen = ref(false)
  const editingCategory = ref<ProductCategory | null>(null)
  const isDeleteModalOpen = ref(false)
  const categoryToDelete = ref<ProductCategory | null>(null)
  const isSaving = ref(false)

  // Form state
  const emptyForm = (): ProductCategoryForm => ({
    name: '',
    slug: '',
    template_type: 'general-page' as TemplateType,
    description: '',
    icon: '',
    sort_order: 0,
    is_active: true
  })
  const form = ref<ProductCategoryForm>(emptyForm())

  // ─── FETCH ───────────────────────────────
  async function fetchCategories() {
    isLoading.value = true
    try {
      categories.value = await productCategoryService.getAll()
    } catch (e: any) {
      showNotice('Gagal memuat kategori: ' + (e?.response?.data?.message || e.message), 'error')
    } finally {
      isLoading.value = false
    }
  }

  // ─── MODAL OPEN/CLOSE ────────────────────
  function openCreate() {
    editingCategory.value = null
    form.value = emptyForm()
    isModalOpen.value = true
  }

  function openEdit(cat: ProductCategory) {
    editingCategory.value = cat
    form.value = {
      name: cat.name,
      slug: cat.slug,
      template_type: cat.template_type,
      description: cat.description ?? '',
      icon: cat.icon ?? '',
      sort_order: cat.sort_order,
      is_active: cat.is_active
    }
    isModalOpen.value = true
  }

  function closeModal() {
    isModalOpen.value = false
    editingCategory.value = null
    form.value = emptyForm()
  }

  // ─── SAVE ────────────────────────────────
  async function saveCategory() {
    isSaving.value = true
    try {
      const payload = { ...form.value }
      if (editingCategory.value) {
        const updated = await productCategoryService.update(editingCategory.value.id, payload)
        const idx = categories.value.findIndex(c => c.id === updated.id)
        if (idx !== -1) categories.value[idx] = updated
        showNotice(`Kategori "${updated.name}" berhasil diperbarui`)
      } else {
        const created = await productCategoryService.create(payload)
        categories.value.unshift(created)
        showNotice(`Kategori "${created.name}" berhasil dibuat`)
      }
      closeModal()
    } catch (e: any) {
      showNotice('Gagal menyimpan: ' + (e?.response?.data?.message || e.message), 'error')
    } finally {
      isSaving.value = false
    }
  }

  // ─── DELETE ──────────────────────────────
  function requestDelete(cat: ProductCategory) {
    categoryToDelete.value = cat
    isDeleteModalOpen.value = true
  }

  async function confirmDelete() {
    if (!categoryToDelete.value) return
    try {
      await productCategoryService.delete(categoryToDelete.value.id)
      categories.value = categories.value.filter(c => c.id !== categoryToDelete.value!.id)
      showNotice(`Kategori "${categoryToDelete.value.name}" berhasil dihapus`)
    } catch (e: any) {
      showNotice(e?.response?.data?.message || 'Gagal menghapus kategori', 'error')
    } finally {
      isDeleteModalOpen.value = false
      categoryToDelete.value = null
    }
  }

  function cancelDelete() {
    isDeleteModalOpen.value = false
    categoryToDelete.value = null
  }

  // ─── HELPERS ─────────────────────────────
  function showNotice(msg: string, type: 'success' | 'error' = 'success') {
    noticeMessage.value = msg
    noticeType.value = type
  }

  // Init
  fetchCategories()

  return {
    categories,
    isLoading,
    noticeMessage,
    noticeType,
    isModalOpen,
    editingCategory,
    isDeleteModalOpen,
    categoryToDelete,
    isSaving,
    form,
    openCreate,
    openEdit,
    closeModal,
    saveCategory,
    requestDelete,
    confirmDelete,
    cancelDelete,
    fetchCategories
  }
}

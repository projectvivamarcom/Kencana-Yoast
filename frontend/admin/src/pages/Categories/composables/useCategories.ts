import { ref, computed } from 'vue'
import { usePostStore } from '../../../stores/postStore'
import { generateSlug } from '../../../utils/slug'
import type { Category } from '../types/category.types'

export function useCategories() {
  const postStore = usePostStore()

  // Screen options
  const screenOptionsOpen = ref(false)
  const columns = ref({
    description: true,
    seoScore: true,
    readabilityScore: true,
    slug: true,
    count: true,
    cornerstone: true
  })
  const perPage = ref(20)

  // Search & Pagination
  const searchQuery = ref('')
  const currentPage = ref(1)

  // Selection & Bulk Actions
  const selectedIds = ref<number[]>([])
  const bulkAction = ref('')

  // Add Form state
  const newName = ref('')
  const nameError = ref('')
  const newSlug = ref('')
  const newParent = ref<number | null>(null)
  const newDescription = ref('')
  const newColorBg = ref('#ffffff')
  const newColorText = ref('#000000')

  // Quick edit state
  const editingId = ref<number | null>(null)
  const editName = ref('')
  const editSlug = ref('')

  // Computed filtered categories
  const filteredCategories = computed(() => {
    let list = postStore.categories
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase().trim()
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.slug.toLowerCase().includes(q) ||
          (c.description && c.description.toLowerCase().includes(q))
      )
    }
    return list
  })

  const totalItems = computed(() => filteredCategories.value.length)
  const totalPages = computed(() => Math.ceil(totalItems.value / perPage.value) || 1)

  const paginatedCategories = computed(() => {
    const start = (currentPage.value - 1) * perPage.value
    return filteredCategories.value.slice(start, start + perPage.value)
  })

  // Add category
  const handleAdd = () => {
    if (!newName.value.trim()) {
      nameError.value = 'Nama kategori wajib diisi.'
      return
    }
    nameError.value = ''
    const slug = newSlug.value.trim() || generateSlug(newName.value)

    postStore.categories.push({
      id: Date.now(),
      name: newName.value.trim(),
      slug,
      parent: newParent.value,
      description: newDescription.value.trim(),
      count: 0,
      seoScore: 'poor',
      readabilityScore: 'na',
      cornerstone: false,
      colorBg: newColorBg.value,
      colorText: newColorText.value
    })

    newName.value = ''
    newSlug.value = ''
    newParent.value = null
    newDescription.value = ''
    newColorBg.value = '#ffffff'
    newColorText.value = '#000000'
  }

  // Delete category
  const deleteCategory = (id: number) => {
    const cat = postStore.categories.find((c) => c.id === id)
    if (!cat) return
    if (cat.slug === 'uncategorized') {
      alert('The default category "Uncategorized" cannot be deleted.')
      return
    }
    if (confirm(`Are you sure you want to delete the category "${cat.name}"?`)) {
      postStore.categories = postStore.categories.filter((c) => c.id !== id)
      selectedIds.value = selectedIds.value.filter((i) => i !== id)
    }
  }

  // Bulk actions
  const applyBulkAction = () => {
    if (!bulkAction.value || selectedIds.value.length === 0) return
    if (bulkAction.value === 'delete') {
      if (confirm(`Are you sure you want to delete ${selectedIds.value.length} categories?`)) {
        postStore.categories = postStore.categories.filter(
          (c) => c.slug === 'uncategorized' || !selectedIds.value.includes(c.id)
        )
        selectedIds.value = []
        bulkAction.value = ''
      }
    }
  }

  // Quick edit
  const startQuickEdit = (cat: Category) => {
    editingId.value = cat.id
    editName.value = cat.name
    editSlug.value = cat.slug
  }

  const cancelQuickEdit = () => {
    editingId.value = null
    editName.value = ''
    editSlug.value = ''
  }

  const saveQuickEdit = (cat: Category) => {
    if (!editName.value.trim()) return
    cat.name = editName.value.trim()
    cat.slug = editSlug.value.trim() || generateSlug(editName.value)
    editingId.value = null
  }

  // Toggle selection
  const isAllSelected = computed(() => {
    if (paginatedCategories.value.length === 0) return false
    return paginatedCategories.value.every((c) => selectedIds.value.includes(c.id))
  })

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      const currentIds = paginatedCategories.value.map((c) => c.id)
      selectedIds.value = Array.from(new Set([...selectedIds.value, ...currentIds]))
    } else {
      const currentIds = new Set(paginatedCategories.value.map((c) => c.id))
      selectedIds.value = selectedIds.value.filter((id) => !currentIds.has(id))
    }
  }

  const toggleSelectOne = (id: number) => {
    if (selectedIds.value.includes(id)) {
      selectedIds.value = selectedIds.value.filter((i) => i !== id)
    } else {
      selectedIds.value.push(id)
    }
  }

  return {
    categories: postStore.categories,
    filteredCategories,
    paginatedCategories,
    totalItems,
    totalPages,
    currentPage,
    perPage,
    searchQuery,
    screenOptionsOpen,
    columns,
    selectedIds,
    bulkAction,
    isAllSelected,
    // Add form
    newName,
    nameError,
    newSlug,
    newParent,
    newDescription,
    newColorBg,
    newColorText,
    // Quick edit
    editingId,
    editName,
    editSlug,
    // Methods
    handleAdd,
    deleteCategory,
    applyBulkAction,
    startQuickEdit,
    cancelQuickEdit,
    saveQuickEdit,
    toggleSelectAll,
    toggleSelectOne
  }
}

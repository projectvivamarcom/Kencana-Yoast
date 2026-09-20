import { ref, computed } from 'vue'
import { usePostStore } from '../../../stores/postStore'
import { generateSlug } from '../../../utils/slug'
import type { Tag } from '../types/tag.types'

export function useTags() {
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
  const newSlug = ref('')
  const newDescription = ref('')

  // Quick edit state
  const editingId = ref<number | null>(null)
  const editName = ref('')
  const editSlug = ref('')

  // Computed filtered tags
  const filteredTags = computed(() => {
    let list = postStore.tags
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase().trim()
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.slug.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q))
      )
    }
    return list
  })

  const totalItems = computed(() => filteredTags.value.length)
  const totalPages = computed(() => Math.ceil(totalItems.value / perPage.value) || 1)

  const paginatedTags = computed(() => {
    const start = (currentPage.value - 1) * perPage.value
    return filteredTags.value.slice(start, start + perPage.value)
  })

  // Add tag
  const handleAdd = () => {
    if (!newName.value.trim()) return
    const slug = newSlug.value.trim() || generateSlug(newName.value)

    postStore.tags.unshift({
      id: Date.now(),
      name: newName.value.trim(),
      slug,
      description: newDescription.value.trim(),
      count: 0,
      seoScore: 'poor',
      readabilityScore: 'na',
      cornerstone: false
    })

    newName.value = ''
    newSlug.value = ''
    newDescription.value = ''
  }

  // Delete tag
  const deleteTag = (id: number) => {
    const tag = postStore.tags.find((t) => t.id === id)
    if (!tag) return
    if (confirm(`Are you sure you want to delete the tag "${tag.name}"?`)) {
      postStore.tags = postStore.tags.filter((t) => t.id !== id)
      selectedIds.value = selectedIds.value.filter((i) => i !== id)
    }
  }

  // Bulk actions
  const applyBulkAction = () => {
    if (!bulkAction.value || selectedIds.value.length === 0) return
    if (bulkAction.value === 'delete') {
      if (confirm(`Are you sure you want to delete ${selectedIds.value.length} tags?`)) {
        postStore.tags = postStore.tags.filter((t) => !selectedIds.value.includes(t.id))
        selectedIds.value = []
        bulkAction.value = ''
      }
    }
  }

  // Quick edit
  const startQuickEdit = (tag: Tag) => {
    editingId.value = tag.id
    editName.value = tag.name
    editSlug.value = tag.slug
  }

  const cancelQuickEdit = () => {
    editingId.value = null
    editName.value = ''
    editSlug.value = ''
  }

  const saveQuickEdit = (tag: Tag) => {
    if (!editName.value.trim()) return
    tag.name = editName.value.trim()
    tag.slug = editSlug.value.trim() || generateSlug(editName.value)
    editingId.value = null
  }

  // Toggle selection
  const isAllSelected = computed(() => {
    if (paginatedTags.value.length === 0) return false
    return paginatedTags.value.every((t) => selectedIds.value.includes(t.id))
  })

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      const currentIds = paginatedTags.value.map((t) => t.id)
      selectedIds.value = Array.from(new Set([...selectedIds.value, ...currentIds]))
    } else {
      const currentIds = new Set(paginatedTags.value.map((t) => t.id))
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

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages.value) {
      currentPage.value = page
    }
  }

  return {
    tags: postStore.tags,
    filteredTags,
    paginatedTags,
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
    newSlug,
    newDescription,
    // Quick edit
    editingId,
    editName,
    editSlug,
    // Methods
    handleAdd,
    deleteTag,
    applyBulkAction,
    startQuickEdit,
    cancelQuickEdit,
    saveQuickEdit,
    toggleSelectAll,
    toggleSelectOne,
    goToPage
  }
}

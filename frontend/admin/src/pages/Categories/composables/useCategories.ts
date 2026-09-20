import { ref } from 'vue'
import { usePostStore } from '../../../stores/postStore'
import { generateSlug } from '../../../utils/slug'
import type { Category } from '../types/category.types'

export function useCategories() {
  const postStore = usePostStore()

  const newName = ref('')
  const newSlug = ref('')
  const newDescription = ref('')

  const handleAdd = () => {
    if (!newName.value.trim()) return
    const slug = newSlug.value.trim() || generateSlug(newName.value)
    
    postStore.categories.push({
      id: Date.now(),
      name: newName.value.trim(),
      slug,
      count: 0
    })

    newName.value = ''
    newSlug.value = ''
    newDescription.value = ''
  }

  const deleteCategory = (id: number) => {
    if (confirm('Delete this category?')) {
      postStore.categories = postStore.categories.filter((c) => c.id !== id)
    }
  }

  return {
    categories: postStore.categories,
    newName,
    newSlug,
    newDescription,
    handleAdd,
    deleteCategory
  }
}

import { ref } from 'vue'
import { usePostStore } from '../../../stores/postStore'
import { generateSlug } from '../../../utils/slug'
import type { Tag } from '../types/tag.types'

export function useTags() {
  const postStore = usePostStore()

  const newName = ref('')
  const newSlug = ref('')

  const handleAdd = () => {
    if (!newName.value.trim()) return
    const slug = newSlug.value.trim() || generateSlug(newName.value)

    postStore.tags.push({
      id: Date.now(),
      name: newName.value.trim(),
      slug,
      count: 0
    })

    newName.value = ''
    newSlug.value = ''
  }

  const deleteTag = (id: number) => {
    if (confirm('Delete this tag?')) {
      postStore.tags = postStore.tags.filter((t) => t.id !== id)
    }
  }

  return {
    tags: postStore.tags,
    newName,
    newSlug,
    handleAdd,
    deleteTag
  }
}

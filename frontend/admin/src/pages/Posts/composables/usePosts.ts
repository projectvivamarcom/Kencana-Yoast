import { ref, onMounted } from 'vue'
import { usePostStore } from '../../../stores/postStore'
import type { QuickEditData } from '../types/post.types'

export function usePosts() {
  const postStore = usePostStore()
  const noticeMessage = ref<string | null>(null)

  onMounted(async () => {
    await postStore.fetchPosts(true)
  })

  const handleSaveQuickEdit = (updated: QuickEditData) => {
    postStore.saveQuickEdit(updated)
    noticeMessage.value = `Post "${updated.title}" successfully updated.`
    setTimeout(() => {
      if (noticeMessage.value?.includes(updated.title)) {
        noticeMessage.value = null
      }
    }, 4000)
  }

  const clearNotice = () => {
    noticeMessage.value = null
  }

  return {
    postStore,
    noticeMessage,
    handleSaveQuickEdit,
    clearNotice
  }
}

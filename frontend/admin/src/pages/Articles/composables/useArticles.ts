import { ref, computed, onMounted } from 'vue'
import type { Article } from '../types/article.types'
import { articleService } from '../services/article.service'

export function useArticles() {
  const articles = ref<Article[]>([])
  const search = ref('')
  const selectedCategory = ref('All')
  const noticeMessage = ref<string | null>(null)
  const isDeleteModalOpen = ref(false)
  const articleToDelete = ref<Article | null>(null)

  const categories = ['All', 'Tips & Panduan', 'Edukasi Teknis', 'Berita Perusahaan']

  const filteredArticles = computed(() => {
    return articles.value.filter((a) => {
      const matchSearch = a.title.toLowerCase().includes(search.value.toLowerCase()) || 
                          a.author.toLowerCase().includes(search.value.toLowerCase())
      const matchCat = selectedCategory.value === 'All' || a.category === selectedCategory.value
      return matchSearch && matchCat
    })
  })

  const requestDelete = (article: Article) => {
    articleToDelete.value = article
    isDeleteModalOpen.value = true
  }

  const confirmDelete = () => {
    if (!articleToDelete.value) return
    const id = articleToDelete.value.id
    articles.value = articles.value.filter((a) => a.id !== id)
    isDeleteModalOpen.value = false
    articleToDelete.value = null
    noticeMessage.value = 'Artikel berhasil dihapus.'
    setTimeout(() => { noticeMessage.value = null }, 3000)
  }

  const cancelDelete = () => {
    isDeleteModalOpen.value = false
    articleToDelete.value = null
  }

  onMounted(async () => {
    articles.value = await articleService.getArticles()
  })

  return {
    articles,
    search,
    selectedCategory,
    categories,
    filteredArticles,
    noticeMessage,
    isDeleteModalOpen,
    articleToDelete,
    requestDelete,
    confirmDelete,
    cancelDelete
  }
}

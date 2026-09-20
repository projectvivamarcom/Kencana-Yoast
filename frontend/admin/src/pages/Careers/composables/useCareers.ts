import { ref, computed, onMounted } from 'vue'
import type { JobOpening } from '../types/career.types'
import { careerService } from '../services/career.service'

export function useCareers() {
  const jobs = ref<JobOpening[]>([])
  const search = ref('')
  const selectedDepartment = ref('All')
  const noticeMessage = ref<string | null>(null)
  const isDeleteModalOpen = ref(false)
  const jobToDelete = ref<JobOpening | null>(null)

  const departments = ['All', 'Engineering & R&D', 'Manufacturing', 'Sales & Marketing', 'Brand & Communications', 'Supply Chain']

  const filteredJobs = computed(() => {
    return jobs.value.filter((j) => {
      const matchSearch = j.title.toLowerCase().includes(search.value.toLowerCase()) || 
                          j.location.toLowerCase().includes(search.value.toLowerCase())
      const matchDept = selectedDepartment.value === 'All' || j.department === selectedDepartment.value
      return matchSearch && matchDept
    })
  })

  const requestDelete = (job: JobOpening) => {
    jobToDelete.value = job
    isDeleteModalOpen.value = true
  }

  const confirmDelete = () => {
    if (!jobToDelete.value) return
    const id = jobToDelete.value.id
    jobs.value = jobs.value.filter((j) => j.id !== id)
    isDeleteModalOpen.value = false
    jobToDelete.value = null
    noticeMessage.value = 'Lowongan berhasil dihapus.'
    setTimeout(() => { noticeMessage.value = null }, 3000)
  }

  const cancelDelete = () => {
    isDeleteModalOpen.value = false
    jobToDelete.value = null
  }

  onMounted(async () => {
    jobs.value = await careerService.getJobs()
  })

  return {
    jobs,
    search,
    selectedDepartment,
    departments,
    filteredJobs,
    noticeMessage,
    isDeleteModalOpen,
    jobToDelete,
    requestDelete,
    confirmDelete,
    cancelDelete
  }
}

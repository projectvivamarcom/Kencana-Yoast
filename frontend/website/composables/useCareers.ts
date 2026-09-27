import { ref, computed } from 'vue'
import type { JobOpening } from '~/types'

// Default fallback jobs for immediate SSR and zero-latency rendering
const defaultJobs: JobOpening[] = [
  {
    id: 'branch-manager-area-gorontalo',
    title: 'BRANCH MANAGER AREA GORONTALO',
    location: 'Gorontalo',
    type: 'Full Time',
    department: 'Branch Management & Sales',
    intro: 'Kualifikasi tenaga kerja yang kami butuhkan:',
    requirements: [
      'Kepala Cabang penempatan Gorontalo',
      'Kandidat harus memiliki setidaknya Gelar Sarjana di bidang apapun',
      'Setidaknya memiliki 5 tahun pengalaman sebagai Sales Manager atau Branch Manager terutama di bidang Bahan Bangunan atau FMCG',
      'Memiliki kinerja dan kepribadian yang baik dan berintegrasi',
      'Bersedia untuk bekerja di bawah tekanan dan target',
      'Memiliki kemampuan Analisa data, Komunikasi dan Leadership yang baik',
      'Terbiasa mengelola data menggunakan Microsoft Excel',
      'Memahami pola penjualan dan distribusi di area kerja',
      'Bersedia untuk melakukan perjalanan dinas',
      'Diutamakan domisili Gorontalo dan sekitarnya'
    ],
    responsibilities: [
      'Menyusun strategi penetrasi pasar baja ringan di wilayah Gorontalo dan sekitarnya',
      'Memimpin dan membina seluruh personil cabang baik tim sales maupun logistik/pergudangan',
      'Memastikan target omzet dan pertumbuhan cabang tercapai secara konsisten',
      'Membangun hubungan kemitraan yang kuat dengan toko bangunan, kontraktor, dan aplikator lokal'
    ],
    benefits: [
      'Gaji Pokok & Insentif Kinerja Cabang',
      'BPJS Kesehatan & Ketenagakerjaan',
      'Tunjangan Operasional & Kendaraan Dinas',
      'Jenjang Karir Terbuka di Jaringan 65+ Cabang Nasional'
    ]
  },
  {
    id: 'branch-manager-area-palangkaraya',
    title: 'BRANCH MANAGER AREA PALANGKARAYA',
    location: 'Palangkaraya',
    type: 'Full Time',
    department: 'Branch Management & Sales',
    intro: 'Kualifikasi tenaga kerja yang kami butuhkan:',
    requirements: [
      'Kepala Cabang penempatan Palangkaraya',
      'Kandidat harus memiliki setidaknya Gelar Sarjana di bidang apapun',
      'Setidaknya memiliki 5 tahun pengalaman sebagai Sales Manager atau Branch Manager terutama di bidang Bahan Bangunan atau FMCG',
      'Memiliki kinerja dan kepribadian yang baik dan berintegrasi',
      'Bersedia untuk bekerja di bawah tekanan dan target',
      'Diutamakan domisili Palangkaraya dan sekitarnya'
    ]
  },
  {
    id: 'branch-manager-area-sukabumi',
    title: 'BRANCH MANAGER AREA SUKABUMI',
    location: 'Sukabumi',
    type: 'Full Time',
    department: 'Branch Management & Sales',
    intro: 'Kualifikasi tenaga kerja yang kami butuhkan:',
    requirements: [
      'Kepala Cabang penempatan Sukabumi',
      'Pendidikan S1 bidang apa saja',
      'Pengalaman manajerial sales material bangunan/FMCG minimal 5 tahun',
      'Domisili Sukabumi/Jawa Barat'
    ]
  },
  {
    id: 'branch-manager-area-garut',
    title: 'BRANCH MANAGER AREA GARUT',
    location: 'Garut',
    type: 'Full Time',
    department: 'Branch Management & Sales',
    intro: 'Kualifikasi tenaga kerja yang kami butuhkan:',
    requirements: [
      'Pendidikan minimal S1',
      'Pengalaman Branch Manager / Sales Manager min. 5 tahun',
      'Memahami pasar distribusi Garut dan Priangan Timur'
    ]
  },
  {
    id: 'branch-manager-area-kupang',
    title: 'BRANCH MANAGER AREA KUPANG',
    location: 'Kupang',
    type: 'Full Time',
    department: 'Branch Management & Sales',
    intro: 'Kualifikasi tenaga kerja yang kami butuhkan:',
    requirements: [
      'S1 semua jurusan',
      'Pengalaman Sales Manager / Branch Manager minimal 5 tahun',
      'Diutamakan domisili Kupang dan sekitarnya'
    ]
  }
]

// Global reactive state
const liveJobs = ref<JobOpening[]>([...defaultJobs])
const hasFetched = ref(false)

function parseJsonArray(val: any): string[] {
  if (!val) return []
  if (Array.isArray(val)) return val
  try {
    const p = JSON.parse(val)
    if (Array.isArray(p)) return p
  } catch (e) {}
  return String(val).split('\n').filter(s => s.trim().length > 0)
}

export const useCareers = () => {
  const config = useRuntimeConfig()
  const apiBase = config.public?.apiBase || 'http://127.0.0.1:8080'

  // Fetch live jobs from backend API and merge smoothly
  const fetchLiveJobs = async () => {
    try {
      const res = await $fetch<any>(`${apiBase}/api/v1/public/jobs`)
      if (res && res.status === 'success' && Array.isArray(res.data) && res.data.length > 0) {
        const mapped: JobOpening[] = res.data.map((j: any) => ({
          id: j.slug || String(j.id),
          numeric_id: j.id,
          title: j.title,
          location: j.location || 'Surabaya',
          type: j.type_label || j.type || 'Full Time',
          department: j.department || 'Branch Management & Sales',
          deadline: j.deadline,
          is_expired: j.is_expired ?? false,
          views_count: j.views_count ?? 0,
          salary_range: j.salary_range,
          intro: 'Kualifikasi tenaga kerja yang kami butuhkan:',
          requirements: parseJsonArray(j.requirements),
          responsibilities: parseJsonArray(j.responsibilities),
          benefits: parseJsonArray(j.benefits),
          description: j.description
        }))
        liveJobs.value = mapped
        hasFetched.value = true
      }
    } catch (err) {
      // Graceful fallback to defaultJobs if backend is temporarily unreachable
      console.warn('Backend career API fetch notice:', err)
    }
  }

  // Trigger fetch if not yet fetched (client side)
  if (process.client && !hasFetched.value) {
    fetchLiveJobs()
  }

  const jobs = computed(() => liveJobs.value)

  const getJobById = (idOrSlug: string): JobOpening | undefined => {
    if (!idOrSlug) return undefined
    const clean = String(idOrSlug).trim().toLowerCase()
    return liveJobs.value.find(j => 
      String(j.id).toLowerCase() === clean || 
      (j as any).numeric_id === Number(clean)
    )
  }

  const getSimilarJobs = (currentId: string, limit = 3): JobOpening[] => {
    const current = getJobById(currentId)
    const list = liveJobs.value.filter(j => String(j.id).toLowerCase() !== String(currentId).toLowerCase())
    if (!current) return list.slice(0, limit)

    return list.sort((a, b) => {
      if (a.department === current.department && b.department !== current.department) return -1
      if (b.department === current.department && a.department !== current.department) return 1
      return 0
    }).slice(0, limit)
  }

  const incrementView = async (slugOrId: string) => {
    if (!process.client || !slugOrId) return
    try {
      await $fetch(`${apiBase}/api/v1/public/jobs/${slugOrId}/view`, { method: 'POST' })
    } catch (e) {
      // Ignore background view increment errors
    }
  }

  return {
    jobs: liveJobs.value, // direct array for backwards compatibility
    reactiveJobs: jobs,
    fetchLiveJobs,
    getJobById,
    getSimilarJobs,
    incrementView
  }
}

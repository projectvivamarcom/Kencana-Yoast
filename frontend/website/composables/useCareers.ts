import { ref, reactive, onMounted } from 'vue'
import type { JobOpening } from '~/types'

const fallbackJobs: JobOpening[] = [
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
      'Memiliki kemampuan Analisa data, Komunikasi dan Leadership yang baik',
      'Terbiasa mengelola data menggunakan Microsoft Excel',
      'Memahami pola penjualan dan distribusi di area kerja',
      'Bersedia untuk melakukan perjalanan dinas',
      'Diutamakan domisili Palangkaraya dan sekitarnya'
    ]
  },
  {
    id: 'national-sales-product-manager-surabaya',
    title: 'NATIONAL SALES PROJECT MANAGER (SURABAYA)',
    location: 'Surabaya',
    type: 'Full Time',
    department: 'Sales & Marketing',
    intro: 'Kualifikasi tenaga kerja yang dibutuhkan :',
    requirements: [
      'Pendidikan minimal S1 (diutamakan Manajemen, Marketing, atau terkait)',
      'Pengalaman minimal 5–8 tahun di bidang sales, khususnya retail / building material / FMCG',
      'Memiliki pengalaman memimpin tim sales skala nasional',
      'Memiliki kemampuan leadership, komunikasi, dan negosiasi yang kuat',
      'Target-oriented dan terbiasa bekerja dengan KPI',
      'Bersedia melakukan perjalanan dinas ke berbagai wilayah',
      'Bersedia penempatan di Surabaya'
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
      'Kandidat harus memiliki setidaknya Gelar Sarjana di bidang apapun',
      'Setidaknya memiliki 5 tahun pengalaman sebagai Sales Manager atau Branch Manager terutama di bidang Bahan Bangunan atau FMCG',
      'Memiliki kinerja dan kepribadian yang baik dan berintegrasi',
      'Bersedia untuk bekerja di bawah tekanan dan target',
      'Memiliki kemampuan Analisa data, Komunikasi dan Leadership yang baik',
      'Terbiasa mengelola data menggunakan Microsoft Excel',
      'Memahami pola penjualan dan distribusi di area kerja',
      'Bersedia untuk melakukan perjalanan dinas',
      'Diutamakan domisili Sukabumi dan sekitarnya'
    ]
  },
  {
    id: 'branch-manager-area-majalengka',
    title: 'BRANCH MANAGER AREA MAJALENGKA',
    location: 'Majalengka',
    type: 'Full Time',
    department: 'Branch Management & Sales',
    intro: 'Kualifikasi tenaga kerja yang kami butuhkan:',
    requirements: [
      'Kepala Cabang penempatan Majalengka',
      'Kandidat harus memiliki setidaknya Gelar Sarjana di bidang apapun',
      'Setidaknya memiliki 5 tahun pengalaman sebagai Sales Manager atau Branch Manager terutama di bidang Bahan Bangunan atau FMCG',
      'Memiliki kinerja dan kepribadian yang baik dan berintegrasi',
      'Bersedia untuk bekerja di bawah tekanan dan target',
      'Memiliki kemampuan Analisa data, Komunikasi dan Leadership yang baik',
      'Terbiasa mengelola data menggunakan Microsoft Excel',
      'Memahami pola penjualan dan distribusi di area kerja',
      'Bersedia untuk melakukan perjalanan dinas',
      'Diutamakan domisili Majalengka dan sekitarnya'
    ]
  },
  {
    id: 'branch-manager-area-magelang',
    title: 'BRANCH MANAGER AREA MAGELANG',
    location: 'Magelang',
    type: 'Full Time',
    department: 'Branch Management & Sales',
    intro: 'Kualifikasi tenaga kerja yang kami butuhkan:',
    requirements: [
      'Kepala Cabang penempatan Magelang',
      'Kandidat harus memiliki setidaknya Gelar Sarjana di bidang apapun',
      'Setidaknya memiliki 5 tahun pengalaman sebagai Sales Manager atau Branch Manager terutama di bidang Bahan Bangunan atau FMCG',
      'Memiliki kinerja dan kepribadian yang baik dan berintegrasi',
      'Bersedia untuk bekerja di bawah tekanan dan target',
      'Memiliki kemampuan Analisa data, Komunikasi dan Leadership yang baik',
      'Terbiasa mengelola data menggunakan Microsoft Excel',
      'Memahami pola penjualan dan distribusi di area kerja',
      'Bersedia untuk melakukan perjalanan dinas',
      'Diutamakan domisili Magelang dan sekitarnya'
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
      'Kepala Cabang penempatan Garut',
      'Kandidat harus memiliki setidaknya Gelar Sarjana di bidang apapun',
      'Setidaknya memiliki 5 tahun pengalaman sebagai Sales Manager atau Branch Manager terutama di bidang Bahan Bangunan atau FMCG',
      'Memiliki kinerja dan kepribadian yang baik dan berintegrasi',
      'Bersedia untuk bekerja di bawah tekanan dan target',
      'Memiliki kemampuan Analisa data, Komunikasi dan Leadership yang baik',
      'Terbiasa mengelola data menggunakan Microsoft Excel',
      'Memahami pola penjualan dan distribusi di area kerja',
      'Bersedia untuk melakukan perjalanan dinas',
      'Diutamakan domisili Garut dan sekitarnya'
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
      'Kepala Cabang penempatan Kupang',
      'Kandidat harus memiliki setidaknya Gelar Sarjana di bidang apapun',
      'Setidaknya memiliki 5 tahun pengalaman sebagai Sales Manager atau Branch Manager terutama di bidang Bahan Bangunan atau FMCG',
      'Memiliki kinerja dan kepribadian yang baik dan berintegrasi',
      'Bersedia untuk bekerja di bawah tekanan dan target',
      'Memiliki kemampuan Analisa data, Komunikasi dan Leadership yang baik',
      'Terbiasa mengelola data menggunakan Microsoft Excel',
      'Memahami pola penjualan dan distribusi di area kerja',
      'Bersedia untuk melakukan perjalanan dinas',
      'Diutamakan domisili Kupang dan sekitarnya'
    ]
  }
]

function parseList(val: any): string[] {
  if (!val) return []
  if (Array.isArray(val)) return val
  try {
    const parsed = JSON.parse(val)
    if (Array.isArray(parsed)) return parsed
  } catch (e) {}
  return String(val).split('\n').filter(s => s.trim().length > 0)
}

function mapApiJob(j: any): JobOpening {
  const reqs = parseList(j.requirements)
  return {
    id: j.slug || String(j.id),
    title: j.title,
    department: j.department || 'Branch Management & Sales',
    location: j.location || 'Surabaya',
    type: j.type_label || j.type || 'Full Time',
    intro: j.description || 'Kualifikasi tenaga kerja yang kami butuhkan:',
    description: j.description || '',
    requirements: reqs.length > 0 ? reqs : [
      'Kandidat harus memiliki integritas, etos kerja tinggi, dan komitmen profesional.',
      'Mampu berkomunikasi dan beradaptasi dengan baik di lingkungan kerja dinamis.'
    ],
    // Extended properties
    slug: j.slug || String(j.id),
    raw_id: j.id,
    deadline: j.deadline,
    salary_range: j.salary_range,
    education_level: j.education_level,
    experience_level: j.experience_level,
    responsibilities: parseList(j.responsibilities),
    benefits: parseList(j.benefits),
    views_count: j.views_count || 0,
    is_expired: j.is_expired || false,
  } as any
}

// Global shared reactive state
const sharedJobs = reactive<JobOpening[]>([...fallbackJobs])
const isFetchingJobs = ref(false)
const hasFetched = ref(false)

export const useCareers = () => {
  const config = useRuntimeConfig()
  const apiBase = config.public?.apiBase || 'http://127.0.0.1:8080'

  const fetchLiveJobs = async () => {
    isFetchingJobs.value = true
    try {
      const res = await $fetch<{ status: string; data: any[] }>(`${apiBase}/api/v1/public/jobs`)
      if (res?.data && Array.isArray(res.data) && res.data.length > 0) {
        const mapped = res.data.map(mapApiJob)
        sharedJobs.splice(0, sharedJobs.length, ...mapped)
      }
    } catch (err) {
      console.warn('Failed to fetch live career jobs, using fallback:', err)
    } finally {
      isFetchingJobs.value = false
      hasFetched.value = true
    }
  }

  // Trigger fetch on client mount
  if (import.meta.client && !hasFetched.value) {
    fetchLiveJobs()
  }

  const incrementView = async (slugOrId: string | number) => {
    try {
      await $fetch(`${apiBase}/api/v1/public/jobs/${slugOrId}/view`, { method: 'POST' })
    } catch (e) {}
  }

  return {
    jobs: sharedJobs,
    fetchLiveJobs,
    incrementView,
    isFetchingJobs,
    hasFetched,
  }
}

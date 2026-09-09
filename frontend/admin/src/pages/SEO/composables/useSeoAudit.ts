import { ref } from 'vue'
import { usePostStore } from '../../../stores/postStore'

export function useSeoAudit() {
  const postStore = usePostStore()

  const testTitle = ref('Perumahan Modern Kencana Hills: Investasi Rumah Masa Depan')
  const testSlug = ref('perumahan-modern-kencana-hills-investasi')
  const testFocusKeyphrase = ref('kencana hills')
  const testSeoTitle = ref('Perumahan Modern Kencana Hills Surabaya Barat | Kencana Properti')
  const testMetaDescription = ref('Kencana Hills menghadirkan kawasan perumahan modern dengan fasilitas lengkap di Surabaya Barat. Investasi terbaik dengan nilai capital gain tinggi.')
  const testContent = ref(`Kencana Hills adalah perumahan modern yang dirancang untuk kenyamanan keluarga urban masa kini. Dilengkapi infrastruktur bawah tanah, area komersial, dan sistem keamanan terpadu.\n\nKeunggulan Kencana Hills\nSetiap unit rumah dibangun menggunakan material berkualitas tinggi seperti rangka baja ringan Kencana Truss dan genteng metal anti bocor. Hubungi agen resmi kami untuk penawaran khusus minggu ini.`)
  const testCanonicalUrl = ref('https://kencana.id/posts/perumahan-modern-kencana-hills-investasi')
  const testRobotsMeta = ref('index, follow')
  const featuredImage = ref('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop')

  const seoScore = ref(86)
  const readabilityScore = ref(80)

  const runAudit = async () => {
    const res = await postStore.runAnalysis({
      title: testSeoTitle.value || testTitle.value,
      slug: testSlug.value,
      meta_description: testMetaDescription.value,
      focus_keyphrase: testFocusKeyphrase.value,
      content: testContent.value
    })

    seoScore.value = res.computedSeoScore
    readabilityScore.value = res.computedReadabilityScore
  }

  return {
    postStore,
    testTitle,
    testSlug,
    testFocusKeyphrase,
    testSeoTitle,
    testMetaDescription,
    testContent,
    testCanonicalUrl,
    testRobotsMeta,
    featuredImage,
    seoScore,
    readabilityScore,
    runAudit
  }
}

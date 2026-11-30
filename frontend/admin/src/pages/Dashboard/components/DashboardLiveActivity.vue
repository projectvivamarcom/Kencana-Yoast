<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import Card from 'primevue/card'
import Tabs from 'primevue/tabs'
import TabList from 'primevue/tablist'
import Tab from 'primevue/tab'
import TabPanels from 'primevue/tabpanels'
import TabPanel from 'primevue/tabpanel'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Badge from 'primevue/badge'
import Button from 'primevue/button'

const props = withDefaults(defineProps<{
  recentArticles: Array<any>
  recentProducts: Array<any>
  recentJobs: Array<any>
  recentApplications: Array<any>
  recentEstimations: Array<any>
  totalApplications?: number
  isHR?: boolean
  isContentWriter?: boolean
  isSuperAdmin?: boolean
  isTelemarketing?: boolean
  hasPermission?: (perm: string) => boolean
}>(), {
  isHR: false,
  isContentWriter: false,
  isSuperAdmin: false,
  isTelemarketing: false
})

const router = useRouter()

const getDefaultTab = () => {
  if (props.isTelemarketing) return 'estimations'
  if (props.isHR) return 'applications'
  if (props.isContentWriter) return 'articles'
  if (props.hasPermission?.('articles.view') || props.isSuperAdmin) return 'articles'
  if (props.hasPermission?.('estimations.view')) return 'estimations'
  if (props.hasPermission?.('products.view')) return 'products'
  if (props.hasPermission?.('careers.view')) return 'applications'
  return 'estimations'
}

const activeTab = ref<'articles' | 'products' | 'applications' | 'jobs' | 'estimations'>(getDefaultTab())

watch(() => [props.isHR, props.isTelemarketing], () => {
  activeTab.value = getDefaultTab()
}, { immediate: true })

function formatDate(dateStr: string) {
  if (!dateStr) return '-'
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch {
    return dateStr
  }
}

function cleanPhone(phone?: string) {
  if (!phone) return ''
  let cleaned = phone.replace(/[^0-9]/g, '')
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1)
  } else if (!cleaned.startsWith('62') && cleaned.length >= 8) {
    cleaned = '62' + cleaned
  }
  return cleaned
}

function getWhatsAppUrl(est: any): string | undefined {
  const phone = est.inputs?.client_phone || est.user?.phone
  if (!phone) return undefined
  const phoneFormatted = cleanPhone(phone)
  const name = (est.inputs?.client_name || est.user?.name || '').trim()
  const ticket = est.ticket_code || `EST-${String(est.id).padStart(5, '0')}`
  const text = `Halo Bapak/Ibu ${name}\n\nNo. Tiket: #${ticket}\nTerima kasih telah menggunakan Kalkulator KENCANA. Kami dari Tim KENCANA ingin membantu menindaklanjuti permintaan estimasi material Anda.`
  return `https://api.whatsapp.com/send/?phone=${phoneFormatted}&text=${encodeURIComponent(text)}`
}

const typeMap: Record<string, { label: string; severity: 'secondary' }> = {
  rangkaAtap: { label: 'Rangka Atap', severity: 'secondary' },
  kebutuhanAtap: { label: 'Penutup Atap', severity: 'secondary' },
  paraPara: { label: 'Para-Para', severity: 'secondary' },
  furing: { label: 'Furing Plafon', severity: 'secondary' }
}

const statusMap: Record<string, { label: string; severity: 'info' | 'success' | 'warn' | 'secondary' | 'danger' }> = {
  inbound_cs: { label: 'Dialihkan Halo KENCANA', severity: 'info' },
  completed: { label: 'Selesai Halo KENCANA', severity: 'success' },
  escalated: { label: 'Eskalasi ke Sales', severity: 'warn' },
  follow_up: { label: 'Perlu Follow-up', severity: 'secondary' },
  order: { label: 'Order (SP)', severity: 'success' },
  pending: { label: 'Belum Dihubungi', severity: 'secondary' }
}

function getEstStatus(status?: string) {
  if (!status || status === 'contacted') {
    return status === 'contacted' ? statusMap.completed : statusMap.inbound_cs
  }
  return statusMap[status] || statusMap.pending
}

function formatCost(est: any) {
  if (est.order_amount) {
    const num = Number(String(est.order_amount).replace(/[^0-9]/g, ''))
    if (!isNaN(num) && num > 0) {
      return 'Rp ' + num.toLocaleString('id-ID')
    }
    return 'Rp ' + est.order_amount
  }
  if (est.total_cost) {
    return 'Rp ' + Number(est.total_cost).toLocaleString('id-ID')
  }
  if (est.results?.totalSemua) {
    return 'Rp ' + Number(est.results.totalSemua).toLocaleString('id-ID')
  }
  if (est.calculation_type === 'furing') {
    return (est.results?.totalPanjangFuringM || 0) + ' meter'
  }
  if (est.results?.biayaKanalC) {
    return 'Rp ' + Number(est.results.biayaKanalC).toLocaleString('id-ID')
  }
  return '-'
}

function openWhatsApp(est: any) {
  const url = getWhatsAppUrl(est)
  if (url) window.open(url, '_blank', 'noopener,noreferrer')
}
</script>

<template>
  <Card>
    <template #title>
      <div>
        <div class="text-sm font-semibold text-slate-900 dark:text-white">
          {{ isHR ? 'Aktivitas Rekrutmen & Berkas Pelamar' : isTelemarketing ? 'Daftar Prospek & Estimasi Leads Masuk' : 'Aktivitas & Konten Terkini' }}
        </div>
        <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
          {{ isHR
            ? 'Pantau berkas pelamar masuk, progres review, dan lowongan karir aktif Kencana.'
            : isTelemarketing
              ? 'Pantau data penawaran kalkulator atap publik dan status follow-up prospek pelanggan.'
              : 'Pantau data terbaru yang masuk dan aktif di ekosistem Kencana.' }}
        </div>
      </div>
    </template>

    <template #content>
      <Tabs v-model:value="activeTab" lazy scrollable>
        <TabList>
          <Tab
            v-if="!isHR && !isTelemarketing && (isSuperAdmin || hasPermission?.('articles.view'))"
            value="articles"
            class="flex items-center gap-2 text-xs"
          >
            <i class="pi pi-file-edit text-xs" />
            <span>Artikel</span>
            <Badge :value="recentArticles.length" severity="secondary" />
          </Tab>

          <Tab
            v-if="!isHR && !isTelemarketing && (isSuperAdmin || hasPermission?.('products.view'))"
            value="products"
            class="flex items-center gap-2 text-xs"
          >
            <i class="pi pi-box text-xs" />
            <span>Produk</span>
            <Badge :value="recentProducts.length" severity="secondary" />
          </Tab>

          <Tab
            v-if="!isTelemarketing && (isHR || isSuperAdmin || hasPermission?.('careers.view'))"
            value="applications"
            class="flex items-center gap-2 text-xs"
          >
            <i class="pi pi-users text-xs" />
            <span>Pelamar</span>
            <Badge :value="recentApplications.length" severity="secondary" />
          </Tab>

          <Tab
            v-if="!isTelemarketing && (isHR || isSuperAdmin || hasPermission?.('careers.view'))"
            value="jobs"
            class="flex items-center gap-2 text-xs"
          >
            <i class="pi pi-briefcase text-xs" />
            <span>Lowongan</span>
            <Badge :value="recentJobs.length" severity="secondary" />
          </Tab>

          <Tab
            v-if="!isHR && (isSuperAdmin || isTelemarketing || hasPermission?.('estimations.view'))"
            value="estimations"
            class="flex items-center gap-2 text-xs"
          >
            <i class="pi pi-calculator text-xs" />
            <span>Estimasi &amp; Leads</span>
            <Badge :value="recentEstimations.length" severity="secondary" />
          </Tab>
        </TabList>

        <TabPanels class="!px-0 !pb-0 !pt-4">
          <!-- Tab 1: Articles -->
          <TabPanel value="articles">
            <DataTable :value="recentArticles" size="small" stripedRows class="text-xs">
              <template #empty>
                <div class="py-8 text-center text-slate-400">Belum ada artikel terbaru.</div>
              </template>
              <Column field="title" header="Judul Artikel">
                <template #body="{ data }">
                  <span class="font-medium text-slate-900 dark:text-slate-100 block max-w-xs truncate">
                    {{ data.title }}
                  </span>
                </template>
              </Column>
              <Column field="category" header="Kategori">
                <template #body="{ data }">
                  {{ data.category || 'Edukasi' }}
                </template>
              </Column>
              <Column field="status" header="Status">
                <template #body="{ data }">
                  <Tag
                    :value="data.status || 'Draft'"
                    :severity="data.status?.toLowerCase() === 'published' ? 'success' : 'warn'"
                    class="!text-[10px]"
                  />
                </template>
              </Column>
              <Column field="seo_score" header="Skor SEO">
                <template #body="{ data }">
                  <Tag
                    :value="`${data.seo_score ?? 60}/100`"
                    :severity="(data.seo_score ?? 0) >= 76 ? 'success' : (data.seo_score ?? 0) >= 50 ? 'warn' : 'danger'"
                    class="!text-[10px] font-mono"
                  />
                </template>
              </Column>
              <Column field="created_at" header="Tanggal">
                <template #body="{ data }">
                  <span class="text-slate-500 dark:text-slate-400">{{ formatDate(data.created_at) }}</span>
                </template>
              </Column>
              <Column header="Aksi" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
                <template #body>
                  <Button
                    label="Kelola"
                    icon="pi pi-arrow-right"
                    iconPos="right"
                    size="small"
                    text
                    @click="router.push('/posts')"
                  />
                </template>
              </Column>
            </DataTable>
            <div class="pt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Menampilkan artikel edukasi terbaru</span>
              <Button label="Lihat Semua Artikel" icon="pi pi-arrow-right" iconPos="right" size="small" text @click="router.push('/posts')" />
            </div>
          </TabPanel>

          <!-- Tab 2: Products -->
          <TabPanel value="products">
            <DataTable :value="recentProducts" size="small" stripedRows class="text-xs">
              <template #empty>
                <div class="py-8 text-center text-slate-400">Belum ada produk terbaru.</div>
              </template>
              <Column field="name" header="Nama Produk SNI">
                <template #body="{ data }">
                  <span class="font-medium text-slate-900 dark:text-slate-100">{{ data.name }}</span>
                </template>
              </Column>
              <Column header="Kategori">
                <template #body="{ data }">
                  {{ data.category?.name || 'Baja Ringan' }}
                </template>
              </Column>
              <Column header="Standar">
                <template #body="{ data }">
                  <span class="font-mono text-emerald-700 dark:text-emerald-400 font-medium">
                    {{ data.fields?.sni_standard || 'SNI Terverifikasi' }}
                  </span>
                </template>
              </Column>
              <Column field="status" header="Status">
                <template #body="{ data }">
                  <Tag :value="data.status || 'Aktif'" severity="success" class="!text-[10px]" />
                </template>
              </Column>
              <Column field="created_at" header="Tanggal Rilis">
                <template #body="{ data }">
                  <span class="text-slate-500 dark:text-slate-400">{{ formatDate(data.created_at) }}</span>
                </template>
              </Column>
              <Column header="Aksi" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
                <template #body>
                  <Button label="Lihat" icon="pi pi-arrow-right" iconPos="right" size="small" text @click="router.push('/products')" />
                </template>
              </Column>
            </DataTable>
            <div class="pt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Menampilkan produk katalog pilihan Kencana</span>
              <Button label="Kelola Semua Produk SNI" icon="pi pi-arrow-right" iconPos="right" size="small" text @click="router.push('/products')" />
            </div>
          </TabPanel>

          <!-- Tab 3: Applications -->
          <TabPanel value="applications">
            <DataTable :value="recentApplications" size="small" stripedRows class="text-xs">
              <template #empty>
                <div class="py-8 text-center text-slate-400">Belum ada berkas pelamar terbaru.</div>
              </template>
              <Column field="full_name" header="Nama Pelamar">
                <template #body="{ data }">
                  <span class="font-medium text-slate-900 dark:text-slate-100">{{ data.full_name }}</span>
                </template>
              </Column>
              <Column field="job_title" header="Posisi Lowongan" />
              <Column header="Kontak">
                <template #body="{ data }">
                  <div class="text-[11px] text-slate-600 dark:text-slate-300">{{ data.email }}</div>
                  <div class="text-[11px] text-slate-400">{{ data.phone }}</div>
                </template>
              </Column>
              <Column field="status" header="Status Lamaran">
                <template #body="{ data }">
                  <Tag
                    :value="data.status || 'Pending'"
                    :severity="data.status === 'reviewed' ? 'info' : data.status === 'rejected' ? 'danger' : 'warn'"
                    class="!text-[10px] capitalize"
                  />
                </template>
              </Column>
              <Column field="created_at" header="Tanggal Lamar">
                <template #body="{ data }">
                  <span class="text-slate-500 dark:text-slate-400">{{ formatDate(data.created_at) }}</span>
                </template>
              </Column>
              <Column header="Aksi" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
                <template #body="{ data }">
                  <Button
                    label="Review"
                    icon="pi pi-arrow-right"
                    iconPos="right"
                    size="small"
                    text
                    @click="router.push(`/careers?tab=applicants&applicantId=${data.id}`)"
                  />
                </template>
              </Column>
            </DataTable>
            <div class="pt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Total {{ totalApplications ?? recentApplications.length }} berkas lamaran tersimpan</span>
              <Button label="Kelola Semua Pelamar" icon="pi pi-arrow-right" iconPos="right" size="small" text @click="router.push('/careers?tab=applicants')" />
            </div>
          </TabPanel>

          <!-- Tab 4: Jobs -->
          <TabPanel value="jobs">
            <DataTable :value="recentJobs" size="small" stripedRows class="text-xs">
              <template #empty>
                <div class="py-8 text-center text-slate-400">Belum ada lowongan karir.</div>
              </template>
              <Column field="title" header="Posisi Lowongan">
                <template #body="{ data }">
                  <div class="font-medium text-slate-900 dark:text-slate-100">{{ data.title }}</div>
                  <div class="text-[11px] text-slate-400 font-mono">/karir/{{ data.slug }}</div>
                </template>
              </Column>
              <Column header="Departemen">
                <template #body="{ data }">{{ data.department || 'Operasional' }}</template>
              </Column>
              <Column header="Lokasi">
                <template #body="{ data }">{{ data.location || 'Surabaya' }}</template>
              </Column>
              <Column header="Pelamar">
                <template #body="{ data }">
                  <span class="font-medium tabular-nums">{{ data.applicants_count || 0 }} Pelamar</span>
                </template>
              </Column>
              <Column field="status" header="Status">
                <template #body="{ data }">
                  <Tag
                    :value="data.status === 'open' ? 'Aktif (Open)' : data.status"
                    :severity="data.status === 'open' ? 'success' : data.status === 'draft' ? 'secondary' : 'danger'"
                    class="!text-[10px] capitalize"
                  />
                </template>
              </Column>
              <Column field="created_at" header="Tanggal Dibuat">
                <template #body="{ data }">
                  <span class="text-slate-500 dark:text-slate-400">{{ formatDate(data.created_at) }}</span>
                </template>
              </Column>
              <Column header="Aksi" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
                <template #body="{ data }">
                  <Button
                    label="Kelola"
                    icon="pi pi-arrow-right"
                    iconPos="right"
                    size="small"
                    text
                    @click="router.push(`/careers?tab=jobs&jobId=${data.id}`)"
                  />
                </template>
              </Column>
            </DataTable>
            <div class="pt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Menampilkan lowongan karir aktif Kencana</span>
              <Button label="Kelola Semua Lowongan" icon="pi pi-arrow-right" iconPos="right" size="small" text @click="router.push('/careers?tab=jobs')" />
            </div>
          </TabPanel>

          <!-- Tab 5: Estimations -->
          <TabPanel value="estimations">
            <DataTable :value="recentEstimations" size="small" stripedRows class="text-xs">
              <template #empty>
                <div class="py-8 text-center text-slate-400">
                  Belum ada data penawaran estimasi yang tersimpan.
                </div>
              </template>
              <Column header="No. Tiket">
                <template #body="{ data }">
                  <Tag
                    :value="data.ticket_code || ('EST-' + String(data.id).padStart(5, '0'))"
                    severity="secondary"
                    class="!font-mono !text-[11px]"
                  />
                </template>
              </Column>
              <Column header="Pemohon & Kontak">
                <template #body="{ data }">
                  <div class="font-medium text-slate-900 dark:text-white capitalize">
                    {{ data.inputs?.client_name || data.user?.name || 'Tamu Website' }}
                  </div>
                  <div class="text-[11px] text-slate-500 font-mono mt-0.5 dark:text-slate-400">
                    {{ data.inputs?.client_phone || data.user?.phone || 'Tanpa nomor telepon' }}
                  </div>
                </template>
              </Column>
              <Column header="Kategori & Proyek">
                <template #body="{ data }">
                  <div class="flex items-center gap-1.5 mb-0.5">
                    <Tag
                      :value="typeMap[data.calculation_type]?.label || data.calculation_type"
                      :severity="typeMap[data.calculation_type]?.severity || 'secondary'"
                      class="!text-[10px]"
                    />
                    <span v-if="data.inputs?.roofType" class="text-[10px] text-slate-500 dark:text-slate-400">
                      ({{ data.inputs.roofType }})
                    </span>
                  </div>
                  <div class="text-[11px] text-slate-600 dark:text-slate-300 truncate max-w-xs">
                    {{ data.title || 'Penawaran Estimasi Kencana' }}
                  </div>
                </template>
              </Column>
              <Column header="Nilai Estimasi / SP">
                <template #body="{ data }">
                  <div
                    class="font-medium font-mono whitespace-nowrap"
                    :class="data.contact_status === 'order' && data.order_amount ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : ''"
                  >
                    {{ formatCost(data) }}
                  </div>
                  <div v-if="data.contact_status === 'order' && data.sp_number" class="text-[10px] text-emerald-600">
                    SP: {{ data.sp_number }}
                  </div>
                </template>
              </Column>
              <Column header="Status Kontak">
                <template #body="{ data }">
                  <Tag
                    :value="getEstStatus(data.contact_status).label"
                    :severity="getEstStatus(data.contact_status).severity"
                    class="!text-[10px]"
                  />
                </template>
              </Column>
              <Column field="created_at" header="Tanggal">
                <template #body="{ data }">
                  <span class="text-slate-500 whitespace-nowrap dark:text-slate-400">{{ formatDate(data.created_at) }}</span>
                </template>
              </Column>
              <Column header="Aksi" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
                <template #body="{ data }">
                  <div class="inline-flex items-center gap-1">
                    <Button
                      v-if="getWhatsAppUrl(data)"
                      icon="pi pi-whatsapp"
                      severity="success"
                      text
                      rounded
                      size="small"
                      v-tooltip.top="'Follow-up via WhatsApp'"
                      @click="openWhatsApp(data)"
                    />
                    <Button
                      label="Buka"
                      icon="pi pi-arrow-right"
                      iconPos="right"
                      size="small"
                      text
                      @click="router.push('/estimations')"
                    />
                  </div>
                </template>
              </Column>
            </DataTable>
            <div class="pt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Menampilkan data estimasi &amp; leads kalkulator Kencana terbaru</span>
              <Button label="Kelola Semua Estimasi & Leads" icon="pi pi-arrow-right" iconPos="right" size="small" text @click="router.push('/estimations')" />
            </div>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </template>
  </Card>
</template>

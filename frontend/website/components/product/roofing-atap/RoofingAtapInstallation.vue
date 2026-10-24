<script setup lang="ts">
import { computed } from 'vue'
import { Hammer, AlertTriangle, CheckCircle2, ArrowRight, ShieldAlert, Sparkles, Play } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { t, locale } = useI18n()

defineProps<{
  productTitle: string
  tips: string[]
  isBoltless?: boolean
  youtubeId?: string
}>()

const generalSteps = computed(() => {
  const isEn = locale.value === 'en'
  return [
    {
      step: '01',
      title: isEn ? 'Frame & Purlin Preparation' : 'Persiapan Rangka & Gording',
      desc: isEn
        ? 'Ensure light steel purlin or battens structure is level, sturdy, and installed according to recommended technical spans.'
        : 'Pastikan struktur gording atau reng baja ringan rata, kokoh, dan terpasang sesuai bentang jarak rekomendasi teknis.'
    },
    {
      step: '02',
      title: isEn ? 'Install Against Dominant Wind' : 'Arah Pasang Lawan Arah Angin',
      desc: isEn
        ? 'Begin placing the first sheet from the lower corner of the roof edge opposite to dominant wind and rain direction.'
        : 'Mulai peletakan lembaran pertama dari sudut bawah tepi atap yang berlawanan dengan arah datangnya angin dan hujan dominan.'
    },
    {
      step: '03',
      title: isEn ? 'Precision Interlock & Overlap' : 'Penguncian Presisi & Overlap',
      desc: isEn
        ? 'Engage side overlaps tightly and precisely. Use Kencana SDS screws or concealed locking clip systems.'
        : 'Kaitkan overlap samping secara rapat dan presisi. Gunakan sekrup SDS Kencana atau sistem klip pengunci tersembunyi.'
    },
    {
      step: '04',
      title: isEn ? 'Ridge & Gutter Finishing' : 'Finishing Nok & Talang',
      desc: isEn
        ? 'Install ridge caps, edge flashings, and rainwater gutters with maximum waterproof sealing.'
        : 'Pasang nok bubungan, flashing pinggir, dan talang pembuangan air hujan dengan segel kedap air maksimal.'
    }
  ]
})
</script>

<template>
  <section id="instalasi" class="py-16 lg:py-20 bg-slate-50 border-b border-slate-200 scroll-mt-28">
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div class="text-center max-w-3xl mx-auto mb-12">
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-[#E31E24] text-xs font-extrabold uppercase tracking-wider mb-3">
          <Hammer class="w-3.5 h-3.5" />
          <span>{{ t('product_page.tech_standard') }}</span>
        </div>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          {{ t('product_page.installation_guide') }} {{ translateProductText(productTitle, locale) || productTitle }}
        </h2>
        <p class="text-center text-sm sm:text-base text-slate-600">
          {{ locale === 'en' ? 'Follow official installation standards from KENCANA to ensure sturdy, neat, and long-term leak-proof roof structures.' : 'Ikuti standar prosedur instalasi resmi dari KENCANA untuk menjamin struktur atap kokoh, rapi, dan tahan bocor dalam jangka panjang.' }}
        </p>
      </div>

      <!-- YouTube Official Video Player if available -->
      <div
        v-if="youtubeId"
        class="max-w-4xl mx-auto mb-14 bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-md"
      >
        <div class="flex items-center gap-2 mb-3 pb-3 border-b border-slate-100">
          <div class="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center">
            <Play class="w-3.5 h-3.5 fill-current" />
          </div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900">
            {{ locale === 'en' ? 'Installation Guide Video ' + (translateProductText(productTitle, locale) || productTitle) : 'Video Petunjuk Pemasangan ' + productTitle }}
          </h3>
        </div>

        <div class="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-900 shadow-inner">
          <iframe
            :src="`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`"
            :title="locale === 'en' ? 'How to Install ' + (translateProductText(productTitle, locale) || productTitle) : `Petunjuk Pemasangan ${productTitle}`"
            class="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
            loading="lazy"
          ></iframe>
        </div>
      </div>

      <!-- 4 Step Installation Process Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div
          v-for="(item, idx) in generalSteps"
          :key="idx"
          class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs relative overflow-hidden group hover:border-red-300 hover:shadow-md transition-all duration-200"
        >
          <div class="text-3xl font-black text-slate-200 group-hover:text-red-100 transition-colors mb-3">
            {{ item.step }}
          </div>
          <h3 class="text-base font-extrabold text-slate-900 mb-2">
            {{ item.title }}
          </h3>
          <p class="text-xs text-slate-600 leading-relaxed font-normal">
            {{ item.desc }}
          </p>
          <div class="absolute bottom-0 left-0 right-0 h-1 bg-transparent group-hover:bg-[#E31E24] transition-colors"></div>
        </div>
      </div>

      <!-- Detail Tips & Technical Safeguards Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <!-- Left: Product-Specific Installation Tips -->
        <div class="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2.5 pb-4 border-b border-slate-100 mb-5">
              <Sparkles class="w-5 h-5 text-[#E31E24]" />
              <h3 class="text-base sm:text-lg font-bold text-slate-900">
                {{ locale === 'en' ? 'Special Instructions ' + (translateProductText(productTitle, locale) || productTitle) : 'Instruksi Khusus ' + productTitle }}
              </h3>
            </div>

            <div class="space-y-4">
              <div
                v-for="(tip, index) in tips"
                :key="index"
                class="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100"
              >
                <div class="w-6 h-6 rounded-full bg-red-100 text-[#E31E24] flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  {{ index + 1 }}
                </div>
                <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {{ translateProductText(tip, locale) }}
                </p>
              </div>
            </div>
          </div>

          <div class="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <span>{{ locale === 'en' ? 'Need technical guidance from a KENCANA certified installer?' : 'Perlu panduan teknik oleh aplikator tersertifikasi KENCANA?' }}</span>
            <a
              href="https://wa.me/6281131158000"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 font-bold text-[#E31E24] hover:text-red-700 transition-colors"
            >
              <span>{{ locale === 'en' ? 'Installer Consultation' : 'Konsultasi Aplikator' }}</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <!-- Right: Important Safety & Quality Warning -->
        <div class="lg:col-span-5 bg-gradient-to-br from-amber-500/10 via-amber-50 to-orange-50/50 rounded-2xl p-6 sm:p-8 border border-amber-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2.5 pb-3 border-b border-amber-200/80 mb-4 text-amber-900">
              <ShieldAlert class="w-5 h-5 text-amber-600 shrink-0" />
              <h3 class="text-base font-bold">{{ locale === 'en' ? 'Crucial Rust Prevention Instructions' : 'Instruksi Penting Pencegahan Karat' }}</h3>
            </div>

            <div class="space-y-3.5 text-xs text-amber-950 leading-relaxed">
              <div class="flex items-start gap-2.5">
                <AlertTriangle class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>{{ locale === 'en' ? 'Avoid Abrasive Grinder Cutting:' : 'Hindari Pemotongan dengan Gerinda Gesek:' }}</strong> {{ locale === 'en' ? 'Grinder sparks can burn Zinium coatings and trigger early rust. Always use aviation snips or low-speed mechanical shears/nibblers.' : 'Percikan api gerinda dapat merusak lapisan Zinium dan menyebabkan karat awal. Selalu gunakan gunting baja atau alat pemotong mekanik berkecepatan rendah (nibbler/shear).' }}
                </div>
              </div>

              <div class="flex items-start gap-2.5">
                <AlertTriangle class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>{{ locale === 'en' ? 'Clean Metal Swarf Immediately:' : 'Bersihkan Sisa Gram Sekrup:' }}</strong> {{ locale === 'en' ? 'After SDS drilling, sweep away metallic shavings (swarf) from the roof surface to prevent rust pitting.' : 'Setelah pengeboran sekrup SDS, segera bersihkan sisa serpihan logam (gram) dari permukaan lembaran atap untuk mencegah timbulnya bintik karat.' }}
                </div>
              </div>

              <div class="flex items-start gap-2.5">
                <AlertTriangle class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>{{ locale === 'en' ? 'Use Ruspert Quality Screws:' : 'Gunakan Sekrup Berkualitas Ruspert:' }}</strong> {{ locale === 'en' ? 'Do not use low-grade non-galvanized screws with Zinium sheets to prevent bimetallic corrosion.' : 'Jangan mencampur atap Zinium dengan sekrup non-galvanis berkualitas rendah untuk menghindari korosi bimetalik.' }}
                </div>
              </div>
            </div>
          </div>

          <div class="mt-6 pt-4 border-t border-amber-200/60 text-[11px] text-amber-800 font-medium">
            {{ locale === 'en' ? 'KENCANA warranty remains fully valid when installation procedures follow the official technical manual.' : 'Garansi produk KENCANA berlaku optimal jika prosedur instalasi dilakukan sesuai manual teknis resmi.' }}
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { Hammer, AlertTriangle, CheckCircle2, ArrowRight, ShieldAlert, Sparkles, Play } from 'lucide-vue-next'

defineProps<{
  productTitle: string
  tips: string[]
  isBoltless?: boolean
  youtubeId?: string
}>()

const generalSteps = [
  {
    step: '01',
    title: 'Persiapan Rangka & Gording',
    desc: 'Pastikan struktur gording atau reng baja ringan rata, kokoh, dan terpasang sesuai bentang jarak rekomendasi teknis.'
  },
  {
    step: '02',
    title: 'Arah Pasang Lawan Arah Angin',
    desc: 'Mulai peletakan lembaran pertama dari sudut bawah tepi atap yang berlawanan dengan arah datangnya angin dan hujan dominan.'
  },
  {
    step: '03',
    title: 'Penguncian Presisi & Overlap',
    desc: 'Kaitkan overlap samping secara rapat dan presisi. Gunakan sekrup SDS Kencana atau sistem klip pengunci tersembunyi.'
  },
  {
    step: '04',
    title: 'Finishing Nok & Talang',
    desc: 'Pasang nok bubungan, flashing pinggir, dan talang pembuangan air hujan dengan segel kedap air maksimal.'
  }
]
</script>

<template>
  <section id="instalasi" class="py-16 lg:py-20 bg-slate-50 border-b border-slate-200 scroll-mt-28">
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div class="text-center max-w-3xl mx-auto mb-12">
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-[#E31E24] text-xs font-extrabold uppercase tracking-wider mb-3">
          <Hammer class="w-3.5 h-3.5" />
          <span>STANDAR TEKNIK</span>
        </div>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          Panduan &amp; Video Instalasi {{ productTitle }}
        </h2>
        <p class="text-sm sm:text-base text-slate-600">
          Ikuti standar prosedur instalasi resmi dari KENCANA® untuk menjamin struktur atap kokoh, rapi, dan tahan bocor dalam jangka panjang.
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
            Video Petunjuk Pemasangan {{ productTitle }}
          </h3>
        </div>

        <div class="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-900 shadow-inner">
          <iframe
            :src="`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`"
            :title="`Petunjuk Pemasangan ${productTitle}`"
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
                Instruksi Khusus {{ productTitle }}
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
                  {{ tip }}
                </p>
              </div>
            </div>
          </div>

          <div class="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <span>Perlu panduan teknik oleh aplikator tersertifikasi KENCANA®?</span>
            <NuxtLink
              to="/contact"
              class="inline-flex items-center gap-1.5 font-bold text-[#E31E24] hover:text-red-700 transition-colors"
            >
              <span>Konsultasi Aplikator</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </NuxtLink>
          </div>
        </div>

        <!-- Right: Important Safety & Quality Warning -->
        <div class="lg:col-span-5 bg-gradient-to-br from-amber-500/10 via-amber-50 to-orange-50/50 rounded-2xl p-6 sm:p-8 border border-amber-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2.5 pb-3 border-b border-amber-200/80 mb-4 text-amber-900">
              <ShieldAlert class="w-5 h-5 text-amber-600 shrink-0" />
              <h3 class="text-base font-bold">Instruksi Penting Pencegahan Karat</h3>
            </div>

            <div class="space-y-3.5 text-xs text-amber-950 leading-relaxed">
              <div class="flex items-start gap-2.5">
                <AlertTriangle class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Hindari Pemotongan dengan Gerinda Gesek:</strong> Percikan api gerinda dapat merusak lapisan Zinium® dan menyebabkan karat awal. Selalu gunakan gunting baja atau alat pemotong mekanik berkecepatan rendah (nibbler/shear).
                </div>
              </div>

              <div class="flex items-start gap-2.5">
                <AlertTriangle class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Bersihkan Sisa Gram Sekrup:</strong> Setelah pengeboran sekrup SDS, segera bersihkan sisa serpihan logam (gram) dari permukaan lembaran atap untuk mencegah timbulnya bintik karat.
                </div>
              </div>

              <div class="flex items-start gap-2.5">
                <AlertTriangle class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Gunakan Sekrup Berkualitas Ruspert:</strong> Jangan mencampur atap Zinium® dengan sekrup non-galvanis berkualitas rendah untuk menghindari korosi bimetalik.
                </div>
              </div>
            </div>
          </div>

          <div class="mt-6 pt-4 border-t border-amber-200/60 text-[11px] text-amber-800 font-medium">
            Garansi produk KENCANA® berlaku optimal jika prosedur instalasi dilakukan sesuai manual teknis resmi.
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

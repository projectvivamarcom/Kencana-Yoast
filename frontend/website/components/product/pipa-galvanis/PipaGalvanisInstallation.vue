<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight, CheckCircle2, Play, Wrench, ShieldCheck, Flame } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { usePipaGalvanisProduct } from '~/composables/usePipaGalvanisProduct'

const { locale } = useI18n()
const { applications, productInfo } = usePipaGalvanisProduct()

const tips = computed(() => {
  const isEn = locale.value === 'en'
  return [
    {
      title: isEn ? 'Precision Square Angle Cutting' : 'Pemotongan Presisi Sudut Siku',
      desc: isEn
        ? 'Use a thin abrasive cutting blade (1.0 – 1.2 mm) and a square ruler to ensure 45° or 90° cuts are completely flat without gaps when assembled.'
        : 'Gunakan mesin gerinda potong dengan mata tipis (1.0 – 1.2 mm) dan siku ukur untuk memastikan potongan 45° atau 90° benar-benar rata tanpa rongga saat dirakit.'
    },
    {
      title: isEn ? 'Electric Arc Welding Preparation' : 'Persiapan Pengelasan Listrik',
      desc: isEn
        ? 'Gently scrape or clean the zinc coating at the joint area before welding so the electrode / welding wire fuses optimally with the core steel without excessive spatter.'
        : 'Kikis atau bersihkan sedikit lapisan zinc di area titik sambungan sebelum pengelasan agar elektroda / kawat las menyatu optimal dengan baja inti tanpa percikan berlebih.'
    },
    {
      title: isEn ? 'Post-Weld Recoating (Cold Galvanize)' : 'Perlindungan Ulang Pasca Las (Cold Galvanize)',
      desc: isEn
        ? 'After slag is cleaned, immediately spray zinc rich / cold galvanize paint on the welded joint to restore rust protection equivalent to the factory coating.'
        : 'Setelah terak las dibersihkan, segera semprotkan cat zinc rich / cold galvanize spray pada sambungan las untuk memulihkan proteksi anti karat setara lapisan pabrik.'
    }
  ]
})
</script>

<template>
  <section id="instalasi" class="w-full bg-white py-16 lg:py-20">
    <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Title -->
      <div class="text-center max-w-2xl mx-auto mb-14">
        <span class="inline-block text-[#E31E24] text-xs sm:text-sm font-bold tracking-[0.15em] uppercase mb-2">
          {{ locale === 'en' ? 'Applications & Workmanship Guide' : 'Aplikasi & Panduan Pengerjaan' }}
        </span>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          {{ locale === 'en' ? 'Installation & Field Application Range' : 'Instalasi & Ragam Aplikasi Lapangan' }}
        </h2>
        <p class="text-center text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
          {{ locale === 'en' ? 'KENCANA galvanized hollow pipes are highly flexible to fabricate for various modern residential, commercial, and public architectural needs.' : 'Pipa hollow galvanis KENCANA sangat fleksibel difabrikasi untuk berbagai kebutuhan arsitektur hunian modern, komersial, maupun fasilitas publik.' }}
        </p>
      </div>

      <!-- Video Demonstration Card (Matching Live Site Video Widget) -->
      <div class="mb-16 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 sm:p-8 lg:p-10 text-white shadow-xl overflow-hidden">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div class="lg:col-span-5 space-y-4">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-900/60 text-red-300 text-xs font-bold uppercase border border-red-800/80">
              <Play class="w-3.5 h-3.5 text-red-400 fill-current" />
              <span>{{ locale === 'en' ? 'Factory Demonstration Video' : 'Video Demonstrasi Pabrik' }}</span>
            </div>
            <h3 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
              {{ locale === 'en' ? 'Workmanship Guide & Advantages of Galvanized Hollow' : 'Panduan Pengerjaan & Keunggulan Hollow Galvanis' }}
            </h3>
            <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {{ locale === 'en' ? 'Watch the fabrication process, 1 mm corner bending precision, and easy welding of KENCANA galvanized hollow pipe directly from our official video.' : 'Saksikan proses fabrikasi, presisi tekuk siku radius 1 mm, dan kemudahan pengelasan pipa hollow galvanis KENCANA langsung dari video resmi kami.' }}
            </p>
            <div class="pt-2">
              <a
                :href="productInfo.youtubeUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E31E24] hover:bg-red-700 text-white text-xs sm:text-sm font-bold transition-all shadow-md"
              >
                <span>{{ locale === 'en' ? 'Watch on YouTube' : 'Tonton di YouTube' }}</span>
                <ArrowRight class="w-4 h-4" />
              </a>
            </div>
          </div>

          <div class="lg:col-span-7">
            <div class="relative w-full aspect-video rounded-2xl overflow-hidden bg-black/80 border border-slate-700 shadow-2xl">
              <iframe
                class="w-full h-full"
                :src="'https://www.youtube-nocookie.com/embed/' + productInfo.youtubeId + '?rel=0'"
                :title="locale === 'en' ? 'KENCANA Galvanized Hollow Pipe Installation Guide' : 'Panduan Instalasi Pipa Hollow Galvanis Kencana'"
                frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowfullscreen
                loading="lazy"
              ></iframe>
            </div>
          </div>
        </div>
      </div>

      <!-- 4 Applications Grid -->
      <div class="mb-16">
        <div class="flex items-center justify-between mb-8">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-[#E31E24] block mb-1">
              {{ locale === 'en' ? 'DESIGN FLEXIBILITY' : 'FLEKSIBILITAS DESAIN' }}
            </span>
            <h3 class="text-xl sm:text-2xl font-extrabold text-slate-900">
              {{ locale === 'en' ? 'Construction & Decorative Application Range' : 'Ragam Aplikasi Konstruksi & Dekoratif' }}
            </h3>
          </div>
          <span class="hidden sm:inline-block text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
            {{ locale === 'en' ? '4 Key Sectors' : '4 Sektor Utama' }}
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            v-for="(app, idx) in applications"
            :key="idx"
            class="p-6 sm:p-7 rounded-3xl bg-slate-50 border border-slate-200/90 hover:border-red-200 hover:bg-white hover:shadow-lg transition-all duration-300 flex flex-col justify-between group"
          >
            <div>
              <div class="flex items-center justify-between mb-3">
                <span class="inline-block text-[11px] font-extrabold text-[#E31E24] uppercase tracking-wide">
                  {{ locale === 'en' ? `APPLICATION #0${idx + 1}` : `APLIKASI #0${idx + 1}` }}
                </span>
                <span class="w-2 h-2 rounded-full bg-slate-300 group-hover:bg-[#E31E24] transition-colors"></span>
              </div>
              <h4 class="text-lg sm:text-xl font-bold text-slate-900 mb-1.5">
                {{ app.title }}
              </h4>
              <div class="text-xs font-semibold text-slate-500 mb-3">
                {{ app.subtitle }}
              </div>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                {{ app.description }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Fabrication Tips Banner -->
      <div class="bg-[#F8F9FA] rounded-3xl p-8 sm:p-10 border border-slate-200/90 shadow-2xs">
        <div class="max-w-3xl mb-8">
          <span class="text-xs font-bold text-[#E31E24] uppercase tracking-widest block mb-1.5">
            {{ locale === 'en' ? 'APPLICATOR RECOMMENDATIONS' : 'REKOMENDASI APLIKATOR' }}
          </span>
          <h3 class="text-xl sm:text-2xl font-extrabold text-slate-900 mb-2">
            {{ locale === 'en' ? '3 Tips for Maximum Rust Resistance During Fabrication' : '3 Tips Menjaga Ketahanan Karat Maksimal Saat Fabrikasi' }}
          </h3>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {{ locale === 'en' ? 'Follow technical recommendations from KENCANA experts to ensure your galvanized hollow structure achieves a long lifespan without premature joint rust.' : 'Ikuti anjuran teknis dari tim ahli KENCANA untuk memastikan struktur hollow galvanis Anda berumur panjang tanpa risiko karat dini pada titik sambungan.' }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="(tip, i) in tips"
            :key="i"
            class="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col justify-between"
          >
            <div>
              <div class="w-9 h-9 rounded-xl bg-red-50 text-[#E31E24] flex items-center justify-center font-bold text-xs mb-3 border border-red-100">
                0{{ i + 1 }}
              </div>
              <h5 class="text-sm font-bold text-slate-900 mb-2">
                {{ tip.title }}
              </h5>
              <p class="text-xs text-slate-600 leading-relaxed font-normal">
                {{ tip.desc }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
    </div>
  </section>
</template>

import re

# ==========================================
# 1. Update karir/index.vue
# ==========================================
path_karir = 'c:/Kencana-Yoast/frontend/website/pages/karir/index.vue'
with open(path_karir, 'r', encoding='utf-8') as f:
    c_karir = f.read()

# Add .hero-text-2 { animation-delay: 1.3s; } if not present
if '.hero-text-2' not in c_karir:
    c_karir = re.sub(
        r'(\.hero-text\s*\{[^}]+\})',
        r'\1\n.hero-text-2 { animation-delay: 1.3s; }',
        c_karir
    )

hero_karir_new = """<!-- 1. HERO BANNER SECTION -->
<section class="relative w-full h-[70dvh] min-h-[440px] sm:h-[75dvh] sm:min-h-[500px] md:h-[100dvh] md:min-h-[580px] bg-white overflow-hidden group/hero">

  <!-- Wrapper kipas -->
  <div ref="heroFan" class="hero-fan absolute inset-0 bg-neutral-900">
    <img
      src="/assets/img/karir-hero-bg.png"
      alt="Kencana Karir Hero"
      class="absolute inset-0 w-full h-full object-cover object-[center_15%] sm:object-[center_20%] md:object-center pointer-events-none select-none"
      loading="eager"
    />
    <!-- Figma Standard Overlay #00000066 -->
    <div class="absolute inset-0 bg-[#00000066]" aria-hidden="true"></div>

    <!-- Garis lipatan kipas -->
    <div class="hero-fan-ribs absolute inset-0 pointer-events-none" aria-hidden="true"></div>

    <!-- Hero Content Overlay -->
    <div class="absolute inset-0 z-10 flex flex-col justify-center">
      <div class="w-full max-w-[1200px] mx-auto px-4 sm:px-6 md:px-8 lg:px-8 pt-20 sm:pt-24 pb-4 sm:pb-16">
        <div class="max-w-full sm:max-w-md md:max-w-xl text-white">
          <h1 class="hero-text text-2xl xs:text-3xl sm:text-5xl lg:text-[64px] font-normal text-white leading-[1.2] sm:leading-[1.25] tracking-normal mb-2 sm:mb-5 drop-shadow-sm">
            {{ isEn ? 'Careers' : 'Karir' }}<br />{{ isEn ? 'Kencana' : 'Kencana' }}
          </h1>
          <p class="hero-text hero-text-2 text-[10px] xs:text-xs sm:text-base font-bold text-white uppercase tracking-[0.18em] sm:tracking-[0.25em] drop-shadow">
            PT <strong class="font-bold">KENCANA</strong> MAJU BERSAMA
          </p>
        </div>
      </div>
    </div>
  </div>

  <!-- Gelombang bawah -->
  <svg
    class="hero-wave absolute bottom-[-1px] left-0 w-full h-[28px] xs:h-[36px] sm:h-[80px] lg:h-[110px] z-20 pointer-events-none overflow-visible"
    viewBox="0 0 1440 150"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path class="fan-blade fan-blade-1" d="M-120,-15 Q480,95 720,150 Q960,95 1560,-15 V160 H-120 Z" fill="#ffffff" fill-opacity="0.35" />
    <path class="fan-blade fan-blade-2" d="M-120,20 Q480,110 720,150 Q960,110 1560,20 V160 H-120 Z" fill="#e9e9e9" fill-opacity="0.9" />
    <path d="M-120,55 Q480,125 720,150 Q960,125 1560,55 V160 H-120 Z" fill="#ffffff" />
  </svg>
</section>

    <!-- ========== BREADCRUMB ========== -->
    <div id="karir-content" class="bg-white px-5 sm:px-8 md:px-10 lg:px-16 pt-3 pb-3">
      <div class="max-w-[1200px] mx-auto flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500">
        <NuxtLink to="/" class="hover:text-red-600 transition-colors font-medium">{{ t('breadcrumb.home', {}, 'Beranda') }}</NuxtLink>
        <span class="text-slate-300">/</span>
        <span class="text-slate-900 font-bold">{{ isEn ? 'Careers' : 'Karir' }}</span>
      </div>
    </div>"""

c_karir = re.sub(r'<!-- 1\. HERO BANNER SECTION -->.*?</section>', hero_karir_new, c_karir, flags=re.DOTALL)

with open(path_karir, 'w', encoding='utf-8') as f:
    f.write(c_karir)
print('[OK] Updated karir/index.vue')


# ==========================================
# 2. Update berita/index.vue
# ==========================================
path_berita = 'c:/Kencana-Yoast/frontend/website/pages/berita/index.vue'
with open(path_berita, 'r', encoding='utf-8') as f:
    c_berita = f.read()

# Add .hero-text-2 { animation-delay: 1.3s; } if not present
if '.hero-text-2' not in c_berita:
    c_berita = re.sub(
        r'(\.hero-text\s*\{[^}]+\})',
        r'\1\n.hero-text-2 { animation-delay: 1.3s; }',
        c_berita
    )

hero_berita_new = """<!-- ========== HERO SECTION ========== -->
<section class="relative w-full h-[70dvh] min-h-[440px] sm:h-[75dvh] sm:min-h-[500px] md:h-[100dvh] md:min-h-[580px] bg-white overflow-hidden group/hero">

  <!-- Wrapper kipas -->
  <div ref="heroFan" class="hero-fan absolute inset-0 bg-neutral-900">
    <img
      src="/assets/img/hero-berita.webp"
      :alt="isEn ? 'PT Kencana Maju Bersama News' : 'Berita PT Kencana Maju Bersama'"
      class="absolute inset-0 w-full h-full object-cover object-[center_15%] sm:object-[center_20%] md:object-center pointer-events-none select-none"
      loading="eager"
    />
    <!-- Figma Standard Overlay #00000066 -->
    <div class="absolute inset-0 bg-[#00000066]" aria-hidden="true"></div>

    <!-- Garis lipatan kipas -->
    <div class="hero-fan-ribs absolute inset-0 pointer-events-none" aria-hidden="true"></div>

    <!-- Hero Content Overlay -->
    <div class="absolute inset-0 z-10 flex flex-col justify-center">
      <div class="w-full max-w-[1200px] mx-auto px-4 sm:px-6 md:px-8 lg:px-8 pt-20 sm:pt-24 pb-4 sm:pb-16">
        <div class="max-w-full sm:max-w-md md:max-w-xl text-white">
          <h1 class="hero-text text-2xl xs:text-3xl sm:text-5xl lg:text-[64px] font-normal text-white leading-[1.2] sm:leading-[1.25] tracking-normal mb-2 sm:mb-5 drop-shadow-sm">
            {{ isEn ? 'News &' : 'Berita &' }}<br />{{ isEn ? 'Articles' : 'Artikel' }}
          </h1>
          <p class="hero-text hero-text-2 text-[10px] xs:text-xs sm:text-base font-bold text-white uppercase tracking-[0.18em] sm:tracking-[0.25em] drop-shadow">
            PT <strong class="font-bold">KENCANA</strong> MAJU BERSAMA
          </p>
        </div>
      </div>
    </div>
  </div>

  <!-- Gelombang bawah -->
  <svg
    class="hero-wave absolute bottom-[-1px] left-0 w-full h-[28px] xs:h-[36px] sm:h-[80px] lg:h-[110px] z-20 pointer-events-none overflow-visible"
    viewBox="0 0 1440 150"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path class="fan-blade fan-blade-1" d="M-120,-15 Q480,95 720,150 Q960,95 1560,-15 V160 H-120 Z" fill="#ffffff" fill-opacity="0.35" />
    <path class="fan-blade fan-blade-2" d="M-120,20 Q480,110 720,150 Q960,110 1560,20 V160 H-120 Z" fill="#e9e9e9" fill-opacity="0.9" />
    <path d="M-120,55 Q480,125 720,150 Q960,125 1560,55 V160 H-120 Z" fill="#ffffff" />
  </svg>
</section>"""

c_berita = re.sub(r'<!-- ========== HERO SECTION ========== -->.*?</section>', hero_berita_new, c_berita, flags=re.DOTALL)

with open(path_berita, 'w', encoding='utf-8') as f:
    f.write(c_berita)
print('[OK] Updated berita/index.vue')


# ==========================================
# 3. Update proyek-kencana.vue
# ==========================================
path_proyek = 'c:/Kencana-Yoast/frontend/website/pages/proyek-kencana.vue'
with open(path_proyek, 'r', encoding='utf-8') as f:
    c_proyek = f.read()

# Add .hero-text-2 { animation-delay: 1.3s; } if not present
if '.hero-text-2' not in c_proyek:
    c_proyek = re.sub(
        r'(\.hero-text\s*\{[^}]+\})',
        r'\1\n.hero-text-2 { animation-delay: 1.3s; }',
        c_proyek
    )

hero_proyek_new = """<!-- ========== HERO SECTION ========== -->
<section class="relative w-full h-[70dvh] min-h-[440px] sm:h-[75dvh] sm:min-h-[500px] md:h-[100dvh] md:min-h-[580px] bg-white overflow-hidden group/hero">

  <!-- Wrapper kipas -->
  <div ref="heroFan" class="hero-fan absolute inset-0 bg-neutral-900">
    <img
      src="/assets/img/proyek-hero.jpg"
      alt="Proyek PT Kencana Maju Bersama"
      class="absolute inset-0 w-full h-full object-cover object-[center_15%] sm:object-[center_20%] md:object-center pointer-events-none select-none"
      loading="eager"
    />
    <!-- Figma Standard Overlay #00000066 -->
    <div class="absolute inset-0 bg-[#00000066]" aria-hidden="true"></div>

    <!-- Garis lipatan kipas -->
    <div class="hero-fan-ribs absolute inset-0 pointer-events-none" aria-hidden="true"></div>

    <!-- Hero Content Overlay -->
    <div class="absolute inset-0 z-10 flex flex-col justify-center">
      <div class="w-full max-w-[1200px] mx-auto px-4 sm:px-6 md:px-8 lg:px-8 pt-20 sm:pt-24 pb-4 sm:pb-16">
        <div class="max-w-full sm:max-w-md md:max-w-xl text-white">
          <h1 class="hero-text text-2xl xs:text-3xl sm:text-5xl lg:text-[64px] font-normal text-white leading-[1.2] sm:leading-[1.25] tracking-normal mb-2 sm:mb-5 drop-shadow-sm">
            {{ locale === 'en' ? 'Our' : 'Proyek' }}<br />{{ locale === 'en' ? 'Projects' : 'Kencana' }}
          </h1>
          <p class="hero-text hero-text-2 text-[10px] xs:text-xs sm:text-base font-bold text-white uppercase tracking-[0.18em] sm:tracking-[0.25em] drop-shadow">
            PT <strong class="font-bold">KENCANA</strong> MAJU BERSAMA
          </p>
        </div>
      </div>
    </div>
  </div>

  <!-- Gelombang bawah -->
  <svg
    class="hero-wave absolute bottom-[-1px] left-0 w-full h-[28px] xs:h-[36px] sm:h-[80px] lg:h-[110px] z-20 pointer-events-none overflow-visible"
    viewBox="0 0 1440 150"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path class="fan-blade fan-blade-1" d="M-120,-15 Q480,95 720,150 Q960,95 1560,-15 V160 H-120 Z" fill="#ffffff" fill-opacity="0.35" />
    <path class="fan-blade fan-blade-2" d="M-120,20 Q480,110 720,150 Q960,110 1560,20 V160 H-120 Z" fill="#e9e9e9" fill-opacity="0.9" />
    <path d="M-120,55 Q480,125 720,150 Q960,125 1560,55 V160 H-120 Z" fill="#ffffff" />
  </svg>
</section>"""

c_proyek = re.sub(r'<!-- ========== HERO SECTION ========== -->.*?</section>', hero_proyek_new, c_proyek, flags=re.DOTALL)

with open(path_proyek, 'w', encoding='utf-8') as f:
    f.write(c_proyek)
print('[OK] Updated proyek-kencana.vue')

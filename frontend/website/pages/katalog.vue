<template>
  <div 
    ref="viewerContainerRef" 
    class="h-screen w-screen bg-slate-950 text-slate-100 flex flex-col select-none relative overflow-hidden font-sans"
    @keydown="handleKeyDown"
    tabindex="0"
  >
    <!-- TOP TOOLBAR & HEADER -->
    <header class="h-16 bg-slate-900/95 backdrop-blur-md border-b border-slate-800/80 px-3 sm:px-5 flex items-center justify-between z-30 shrink-0 shadow-lg">
      <!-- Left: Brand & Sidebar Toggle -->
      <div class="flex items-center space-x-2 sm:space-x-4">
        <!-- Back to Home -->
        <NuxtLink 
          to="/" 
          class="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          title="Kembali ke Beranda Kencana"
        >
          <ArrowLeft class="w-4 h-4 text-red-500" />
          <span class="hidden md:inline">Beranda</span>
        </NuxtLink>

        <div class="h-5 w-px bg-slate-800 hidden sm:block"></div>

        <!-- Sidebar Toggle (Thumbnail / TOC) -->
        <button 
          type="button" 
          @click="toggleSidebar" 
          class="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors flex items-center space-x-1.5 text-xs font-medium cursor-pointer"
          :class="isSidebarOpen ? 'bg-red-600/20 text-red-400 border border-red-500/30' : ''"
          title="Buka / Tutup Panel Halaman & Daftar Isi"
        >
          <Menu class="w-4 h-4" />
          <span class="hidden lg:inline">{{ isSidebarOpen ? 'Tutup Panel' : 'Daftar Isi & Lembar' }}</span>
        </button>

        <!-- Brand Title -->
        <div class="hidden xl:flex items-center space-x-2 pl-2 border-l border-slate-800">
          <span class="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
          <span class="text-xs font-bold text-white tracking-wide uppercase">Katalog Resmi Kencana®</span>
          <span class="text-[10px] text-slate-400 font-medium">Baja Ringan SNI</span>
        </div>
      </div>

      <!-- Center: Page Navigation & Zoom & View Mode Controls -->
      <div class="flex items-center space-x-1.5 sm:space-x-3">
        <!-- Prev Page -->
        <button 
          type="button" 
          @click="prevPage" 
          :disabled="currentPage <= 1 || isLoading"
          class="p-2 rounded-xl text-slate-200 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer"
          title="Halaman Sebelumnya (Panah Kiri)"
        >
          <ChevronLeft class="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <!-- Page Number Jump Input -->
        <div class="flex items-center space-x-1.5 bg-slate-950/80 px-2.5 py-1 rounded-xl border border-slate-800 text-xs">
          <input 
            type="number" 
            v-model.number="pageInput" 
            @keydown.enter="jumpToPage"
            @blur="pageInput = currentPage"
            min="1" 
            :max="totalPages"
            class="w-8 sm:w-11 bg-transparent text-center font-bold text-white focus:outline-none focus:text-red-400"
          />
          <span class="text-slate-500">/</span>
          <span class="text-slate-400 font-medium">{{ totalPages }}</span>
        </div>

        <!-- Next Page -->
        <button 
          type="button" 
          @click="nextPage" 
          :disabled="currentPage >= totalPages || isLoading"
          class="p-2 rounded-xl text-slate-200 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer"
          title="Halaman Berikutnya (Panah Kanan)"
        >
          <ChevronRight class="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <div class="h-5 w-px bg-slate-800 hidden md:block"></div>

        <!-- View Mode Switcher (Desktop) -->
        <div class="hidden md:flex items-center bg-slate-950/80 p-0.5 rounded-xl border border-slate-800 text-xs">
          <button 
            type="button" 
            @click="setViewMode('spread')"
            :class="viewMode === 'spread' ? 'bg-red-600 text-white font-bold shadow' : 'text-slate-400 hover:text-slate-200'"
            class="px-2.5 py-1 rounded-lg transition-all flex items-center space-x-1 cursor-pointer"
            title="Mode Buku 3D Flip (Bisa Buka & Tarik Lembaran)"
          >
            <BookOpen class="w-3.5 h-3.5" />
            <span class="hidden lg:inline">Buku 3D Flip</span>
          </button>
          <button 
            type="button" 
            @click="setViewMode('single')"
            :class="viewMode === 'single' ? 'bg-red-600 text-white font-bold shadow' : 'text-slate-400 hover:text-slate-200'"
            class="px-2.5 py-1 rounded-lg transition-all flex items-center space-x-1 cursor-pointer"
            title="Mode 1 Halaman"
          >
            <FileText class="w-3.5 h-3.5" />
            <span class="hidden lg:inline">1 Halaman</span>
          </button>
        </div>

        <div class="h-5 w-px bg-slate-800 hidden lg:block"></div>

        <!-- Zoom Controls (Desktop) -->
        <div class="hidden lg:flex items-center space-x-1 bg-slate-950/80 px-2 py-1 rounded-xl border border-slate-800 text-xs">
          <button 
            type="button" 
            @click="zoomOut" 
            class="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Perkecil (-)"
          >
            <Minus class="w-3.5 h-3.5" />
          </button>
          <button 
            type="button" 
            @click="resetZoom"
            class="px-1.5 font-bold text-slate-200 hover:text-red-400 transition-colors cursor-pointer"
            title="Reset Ukuran Pas Layar"
          >
            {{ Math.round(zoomScale * 100) }}%
          </button>
          <button 
            type="button" 
            @click="zoomIn" 
            class="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Perbesar (+)"
          >
            <Plus class="w-3.5 h-3.5" />
          </button>
        </div>

        <!-- Rotate Button -->
        <button 
          type="button" 
          @click="rotateClockwise"
          class="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors hidden sm:block cursor-pointer"
          title="Putar Dokumen 90 Derajat"
        >
          <RotateCw class="w-4 h-4" />
        </button>
      </div>

      <!-- Right: Sound, Fullscreen, Download & Share -->
      <div class="flex items-center space-x-1.5 sm:space-x-2">
        <!-- Sound FX Toggle -->
        <button 
          type="button" 
          @click="isSoundEnabled = !isSoundEnabled"
          class="p-2 rounded-xl transition-colors cursor-pointer"
          :class="isSoundEnabled ? 'text-amber-400 hover:bg-slate-800' : 'text-slate-600 hover:text-slate-400 hover:bg-slate-800'"
          :title="isSoundEnabled ? 'Suara Lembaran Kertas Aktif' : 'Suara Lembaran Kertas Nonaktif'"
        >
          <Volume2 v-if="isSoundEnabled" class="w-4 h-4" />
          <VolumeX v-else class="w-4 h-4" />
        </button>

        <!-- Fullscreen -->
        <button 
          type="button" 
          @click="toggleFullscreen"
          class="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors hidden sm:block cursor-pointer"
          title="Layar Penuh"
        >
          <Maximize2 v-if="!isFullscreen" class="w-4 h-4" />
          <Minimize2 v-else class="w-4 h-4" />
        </button>

        <!-- Share Button -->
        <button 
          type="button" 
          @click="isShareModalOpen = true"
          class="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          title="Bagikan Katalog"
        >
          <Share2 class="w-4 h-4" />
        </button>

        <!-- Download Button -->
        <a 
          :href="pdfUrl" 
          download="Katalog-Kencana-Indonesia.pdf"
          class="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 shadow-md transition-all hover:scale-105 active:scale-95"
          title="Unduh Berkas PDF Lengkap (14.7 MB)"
        >
          <Download class="w-4 h-4" />
          <span class="hidden sm:inline">Unduh PDF</span>
        </a>
      </div>
    </header>

    <!-- MAIN VIEWER LAYOUT BODY -->
    <div class="flex-1 flex relative overflow-hidden bg-slate-950">
      
      <!-- COLLAPSIBLE SIDEBAR DRAWER (Thumbnails & Table of Contents) -->
      <aside 
        class="absolute top-0 bottom-0 left-0 z-20 w-80 sm:w-88 bg-slate-900/98 backdrop-blur-xl border-r border-slate-800 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out"
        :class="isSidebarOpen ? 'translate-x-0' : '-translate-x-full'"
      >
        <!-- Sidebar Tabs Header -->
        <div class="p-3 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div class="flex items-center space-x-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
            <button 
              type="button"
              @click="sidebarTab = 'toc'"
              :class="sidebarTab === 'toc' ? 'bg-red-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'"
              class="px-3 py-1 rounded-lg transition-colors cursor-pointer flex items-center space-x-1.5"
            >
              <List class="w-3.5 h-3.5" />
              <span>Daftar Isi</span>
            </button>
            <button 
              type="button"
              @click="sidebarTab = 'thumbs'"
              :class="sidebarTab === 'thumbs' ? 'bg-red-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'"
              class="px-3 py-1 rounded-lg transition-colors cursor-pointer flex items-center space-x-1.5"
            >
              <Grid class="w-3.5 h-3.5" />
              <span>Lembar ({{ totalPages }})</span>
            </button>
          </div>

          <button 
            type="button" 
            @click="isSidebarOpen = false" 
            class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            title="Tutup Panel"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Sidebar Content: Tab 1 - Daftar Isi (Table of Contents) -->
        <div v-show="sidebarTab === 'toc'" class="flex-1 overflow-y-auto p-3 space-y-1 divide-y divide-slate-800/40">
          <div class="pb-2 pt-1">
            <p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">Kategori Produk & Halaman</p>
          </div>

          <button 
            v-for="item in tableOfContents" 
            :key="item.page"
            type="button"
            @click="goToPage(item.page, true)"
            class="w-full text-left px-3 py-2.5 rounded-xl text-xs flex items-center justify-between group transition-colors cursor-pointer"
            :class="currentPage === item.page ? 'bg-red-600/20 text-red-400 font-bold border border-red-500/30' : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'"
          >
            <div class="flex items-center space-x-2.5 min-w-0 pr-2">
              <span class="w-1.5 h-1.5 rounded-full" :class="currentPage === item.page ? 'bg-red-500' : 'bg-slate-600 group-hover:bg-red-400'"></span>
              <span class="truncate">{{ item.title }}</span>
            </div>
            <span class="px-2 py-0.5 rounded text-[10px] font-mono shrink-0" :class="currentPage === item.page ? 'bg-red-500 text-white font-bold' : 'bg-slate-800 text-slate-400'">
              Hal. {{ item.page }}
            </span>
          </button>
        </div>

        <!-- Sidebar Content: Tab 2 - Thumbnails Grid (62 Pages) -->
        <div v-show="sidebarTab === 'thumbs'" class="flex-1 overflow-y-auto p-3 grid grid-cols-2 gap-3">
          <div 
            v-for="p in totalPages" 
            :key="p"
            @click="goToPage(p, true)"
            class="relative rounded-xl border p-2 flex flex-col items-center group cursor-pointer transition-all hover:scale-102"
            :class="currentPage === p ? 'bg-red-600/10 border-red-500 shadow-md shadow-red-500/10 ring-1 ring-red-500' : 'bg-slate-950/60 border-slate-800 hover:border-slate-600'"
          >
            <!-- Thumbnail Container -->
            <div class="w-full aspect-[1/1.414] bg-slate-900 rounded-lg overflow-hidden flex items-center justify-center border border-slate-800/80 relative shadow-inner">
              <img 
                v-if="pageImages[p]" 
                :src="pageImages[p]" 
                class="w-full h-full object-cover select-none pointer-events-none"
                :alt="`Hal ${p}`"
              />
              <div v-else class="flex flex-col items-center justify-center text-slate-600">
                <FileText class="w-5 h-5 mb-1 opacity-40" />
                <span class="text-[10px]">{{ p }}</span>
              </div>
            </div>
            <!-- Page Number Label -->
            <span class="mt-1.5 text-[11px] font-mono font-medium" :class="currentPage === p ? 'text-red-400 font-bold' : 'text-slate-400 group-hover:text-slate-200'">
              Halaman {{ p }}
            </span>
          </div>
        </div>

        <!-- Sidebar Footer Action -->
        <div class="p-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
          <span>Katalog Kencana 2025/2026</span>
          <span class="text-red-400 font-bold">SNI & AZ100</span>
        </div>
      </aside>

      <!-- BACKDROP OVERLAY FOR SIDEBAR ON MOBILE -->
      <div 
        v-if="isSidebarOpen" 
        @click="isSidebarOpen = false" 
        class="fixed inset-0 bg-black/60 z-10 lg:hidden backdrop-blur-xs"
      ></div>

      <!-- MAIN READING CANVAS VIEWPORT -->
      <main 
        ref="canvasViewportRef" 
        class="flex-1 overflow-hidden flex flex-col items-center justify-center p-2 sm:p-6 relative bg-radial from-slate-900 via-slate-950 to-black"
      >
        <!-- LOADING OVERLAY -->
        <div 
          v-if="isLoading" 
          class="absolute inset-0 bg-slate-950/85 z-30 flex flex-col items-center justify-center space-y-4 backdrop-blur-xs animate-in fade-in"
        >
          <div class="relative flex items-center justify-center">
            <div class="w-16 h-16 rounded-full border-3 border-red-500/20 border-t-red-600 animate-spin"></div>
            <FileText class="w-6 h-6 text-red-500 absolute" />
          </div>
          <div class="text-center space-y-1.5">
            <p class="text-sm font-bold text-white tracking-wide">Menyiapkan Buku Katalog 3D Kencana</p>
            <p class="text-xs text-red-400 font-medium animate-pulse">{{ progressText }}</p>
          </div>
        </div>

        <!-- ERROR STATE WITH FALLBACK BUTTON -->
        <div v-if="renderError" class="my-auto max-w-md p-6 bg-slate-900 border border-red-500/40 rounded-3xl text-center space-y-4 shadow-2xl z-30">
          <div class="w-12 h-12 rounded-full bg-red-500/20 text-red-500 mx-auto flex items-center justify-center">
            <AlertCircle class="w-6 h-6" />
          </div>
          <div class="space-y-1">
            <h3 class="text-base font-bold text-white">Gagal Memuat Buku Interaktif</h3>
            <p class="text-xs text-slate-400 leading-relaxed">
              {{ renderError }}
            </p>
          </div>
          <div class="flex flex-col gap-2 pt-2">
            <a 
              :href="pdfUrl" 
              download 
              class="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-red-600 hover:bg-red-700 shadow-md transition-colors"
            >
              Unduh Langsung File PDF (14.7 MB)
            </a>
          </div>
        </div>

        <!-- 1. MODE: 3D FLIPBOOK (Realistic Page Turn Effect like WordPress PDF Viewer) -->
        <div 
          v-if="viewMode === 'spread'"
          :key="flipbookKey"
          class="my-auto flex flex-col items-center justify-center max-w-full max-h-full transition-transform duration-300"
          :style="{ transform: `scale(${zoomScale}) rotate(${rotation}deg)`, transformOrigin: 'center center' }"
        >
          <!-- Book Container Hooked by StPageFlip -->
          <div 
            ref="bookContainerRef" 
            id="kencana-flipbook"
            class="flip-book relative shadow-[0_25px_60px_-15px_rgba(0,0,0,0.85)] mx-auto"
          >
            <!-- 62 Individual Pages -->
            <div 
              v-for="p in totalPages" 
              :key="`flip-page-${p}`"
              class="book-page bg-white overflow-hidden shadow-inner"
              :data-density="p === 1 || p === totalPages ? 'hard' : 'soft'"
            >
              <div class="page-content w-full h-full bg-white relative overflow-hidden">
                <img 
                  v-if="pageImages[p]" 
                  :src="pageImages[p]" 
                  class="w-full h-full object-fill select-none pointer-events-none block" 
                  :alt="`Katalog Halaman ${p}`"
                />
                <div v-else class="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400 p-4">
                  <div class="w-8 h-8 rounded-full border-2 border-red-500/20 border-t-red-600 animate-spin mb-2"></div>
                  <span class="text-xs font-mono font-bold text-slate-500">Memuat Halaman {{ p }}...</span>
                </div>
                
                <!-- Bottom Page Corner Number -->
                <span class="absolute bottom-2 right-3 text-[10px] text-slate-400 font-mono bg-white/85 px-1.5 py-0.5 rounded shadow-xs select-none pointer-events-none">
                  {{ p }}
                </span>
              </div>
            </div>
          </div>

          <!-- Bottom Book Hints & Controls -->
          <div class="mt-3 flex items-center space-x-2 text-xs text-slate-400 z-10">
            <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span>
            <span>Halaman {{ currentPage }} dari {{ totalPages }}</span>
            <span class="text-slate-600">•</span>
            <span class="text-slate-500 hidden sm:inline">Tarik sudut lembaran atau klik tepi buku untuk membalik halaman</span>
          </div>
        </div>

        <!-- 2. MODE: SINGLE PAGE MODE (Centered crisp view) -->
        <div 
          v-if="viewMode === 'single'" 
          class="my-auto flex flex-col items-center justify-center max-w-full max-h-full transition-transform duration-300"
          :style="{ transform: `scale(${zoomScale}) rotate(${rotation}deg)`, transformOrigin: 'center center' }"
        >
          <div class="relative bg-white rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] border border-slate-800 overflow-hidden group max-h-[82vh] aspect-[1/1.414]">
            <img 
              v-if="pageImages[currentPage]" 
              :src="pageImages[currentPage]" 
              class="w-full h-full object-fill select-none block max-h-[82vh]" 
              :alt="`Halaman ${currentPage}`"
            />
            <div v-else class="w-full h-full flex items-center justify-center p-8 text-slate-400">
              <div class="w-8 h-8 rounded-full border-2 border-red-500/20 border-t-red-600 animate-spin"></div>
            </div>

            <div class="absolute bottom-2 right-3 text-[10px] text-slate-400 font-mono bg-white/85 px-2 py-0.5 rounded shadow-xs">
              {{ currentPage }} / {{ totalPages }}
            </div>

            <!-- Left & Right Hover Buttons -->
            <button 
              type="button"
              @click="prevPage"
              class="absolute left-0 top-0 bottom-0 w-16 opacity-0 hover:opacity-100 bg-gradient-to-r from-black/40 to-transparent flex items-center justify-start pl-3 text-white transition-opacity cursor-pointer"
              title="Halaman Sebelumnya"
            >
              <ChevronLeft class="w-8 h-8 drop-shadow" />
            </button>
            <button 
              type="button"
              @click="nextPage"
              class="absolute right-0 top-0 bottom-0 w-16 opacity-0 hover:opacity-100 bg-gradient-to-l from-black/40 to-transparent flex items-center justify-end pr-3 text-white transition-opacity cursor-pointer"
              title="Halaman Berikutnya"
            >
              <ChevronRight class="w-8 h-8 drop-shadow" />
            </button>
          </div>

          <div class="mt-3 text-xs text-slate-400">
            Halaman {{ currentPage }} dari {{ totalPages }}
          </div>
        </div>

      </main>
    </div>

    <!-- MOBILE FLOATING BOTTOM CONTROLS BAR -->
    <div class="sm:hidden h-14 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-4 flex items-center justify-between z-30 shrink-0">
      <button 
        type="button" 
        @click="toggleSidebar" 
        class="p-2 text-slate-300 hover:text-white cursor-pointer"
        title="Daftar Isi"
      >
        <List class="w-5 h-5" />
      </button>

      <div class="flex items-center space-x-2">
        <button 
          type="button" 
          @click="prevPage" 
          :disabled="currentPage <= 1"
          class="p-2 text-slate-200 disabled:opacity-30 cursor-pointer"
        >
          <ChevronLeft class="w-5 h-5" />
        </button>

        <span class="text-xs font-mono font-bold text-white bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">
          {{ currentPage }} / {{ totalPages }}
        </span>

        <button 
          type="button" 
          @click="nextPage" 
          :disabled="currentPage >= totalPages"
          class="p-2 text-slate-200 disabled:opacity-30 cursor-pointer"
        >
          <ChevronRight class="w-5 h-5" />
        </button>
      </div>

      <div class="flex items-center space-x-1">
        <button 
          type="button" 
          @click="zoomOut" 
          class="p-2 text-slate-300 cursor-pointer"
          title="Zoom Out"
        >
          <Minus class="w-4 h-4" />
        </button>
        <button 
          type="button" 
          @click="zoomIn" 
          class="p-2 text-slate-300 cursor-pointer"
          title="Zoom In"
        >
          <Plus class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- SHARE MODAL DIALOG -->
    <Transition name="fade">
      <div 
        v-if="isShareModalOpen" 
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
        @click.self="isShareModalOpen = false"
      >
        <div class="bg-slate-900 border border-slate-800 rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl text-center">
          <div class="w-12 h-12 rounded-full bg-red-600/20 text-red-500 mx-auto flex items-center justify-center">
            <Share2 class="w-6 h-6" />
          </div>
          <div class="space-y-1">
            <h3 class="text-lg font-bold text-white">Bagikan Katalog Kencana</h3>
            <p class="text-xs text-slate-400">Bagikan katalog produk resmi baja ringan dan genteng metal ke rekan Anda.</p>
          </div>

          <div class="space-y-2 pt-1">
            <a 
              :href="`https://wa.me/?text=${encodeURIComponent('Katalog Resmi PT Kencana Maju Bersama - Ahlinya Baja Ringan: ' + shareUrl)}`"
              target="_blank"
              class="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 flex items-center justify-center space-x-2 transition-colors"
            >
              <span>Bagikan via WhatsApp</span>
            </a>
            <button 
              type="button"
              @click="copyShareLink"
              class="w-full py-3 px-4 rounded-xl text-xs font-bold text-slate-200 bg-slate-800 hover:bg-slate-700 flex items-center justify-center space-x-2 transition-colors cursor-pointer"
            >
              <Check v-if="copiedLink" class="w-4 h-4 text-emerald-400" />
              <Copy v-else class="w-4 h-4 text-slate-400" />
              <span>{{ copiedLink ? 'Tautan Berhasil Disalin!' : 'Salin Tautan Katalog' }}</span>
            </button>
          </div>

          <button 
            type="button" 
            @click="isShareModalOpen = false"
            class="text-xs text-slate-500 hover:text-slate-300 font-medium cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </Transition>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { 
  ArrowLeft, Menu, ChevronLeft, ChevronRight, BookOpen, FileText, 
  Minus, Plus, RotateCw, Volume2, VolumeX, Maximize2, 
  Minimize2, Share2, Download, List, Grid, X, AlertCircle, Copy, Check 
} from 'lucide-vue-next'

// Standalone full viewport PDF viewer layout
definePageMeta({
  layout: false
})

// PAGE HEAD SEO
useHead({
  title: 'Katalog Produk Kencana® | Ahlinya Baja Ringan & Genteng Metal SNI',
  meta: [
    { name: 'description', content: 'Katalog resmi dan spesifikasi teknis lengkap produk baja ringan, genteng metal, rangka atap truss, spandek, plafon hollow, dan pintu PT Kencana Maju Bersama.' },
    { property: 'og:title', content: 'Katalog Produk Kencana® - Ahlinya Baja Ringan SNI' },
    { property: 'og:description', content: 'Lihat dan unduh katalog resmi produk Kencana Indonesia dengan efek buka buku interaktif.' },
    { property: 'og:image', content: '/images/kencana-logo.png' }
  ]
})

// STATE VARIABLES
const pdfUrl = '/docs/KatalogKencana.pdf'
const totalPages = ref(62)
const currentPage = ref(1)
const pageInput = ref(1)
const zoomScale = ref(1.0)
const rotation = ref(0)
const viewMode = ref<'spread' | 'single'>('spread')
const isLoading = ref(true)
const progressText = ref('Menyiapkan mesin pembaca PDF...')
const renderError = ref<string | null>(null)

// UI State
const isSidebarOpen = ref(false)
const sidebarTab = ref<'toc' | 'thumbs'>('toc')
const isSoundEnabled = ref(true)
const isFullscreen = ref(false)
const isShareModalOpen = ref(false)
const copiedLink = ref(false)

// Page Images Store (Record<pageNum, dataUrl>)
const pageImages = ref<Record<number, string>>({})

// Key to force re-mount the flipbook DOM when switching back to spread mode
const flipbookKey = ref(0)

// Refs
const viewerContainerRef = ref<HTMLElement | null>(null)
const canvasViewportRef = ref<HTMLElement | null>(null)
const bookContainerRef = ref<HTMLElement | null>(null)

// PDF.js & PageFlip instances
let pdfjsLib: any = null
let pdfDoc: any = null
let pageFlipInstance: any = null

// TABLE OF CONTENTS (Authentically extracted from Katalog Kencana PDF bookmarks)
const tableOfContents = [
  { page: 1, title: 'Cover Katalog Kencana' },
  { page: 4, title: 'Profil Perusahaan & Komitmen #TidakTipuTipu' },
  { page: 6, title: 'Ketebalan Konsisten & Jaminan Mutu' },
  { page: 7, title: 'Standar Nasional Indonesia (SNI)' },
  { page: 8, title: 'Jaringan Distribusi 65+ Titik Cabang' },
  { page: 9, title: 'Kategori Produk Penutup Atap' },
  { page: 10, title: 'Atap KR-3 (Gelombang Efektif 765 mm)' },
  { page: 11, title: 'Atap KR-5 (Gelombang Efektif 760 mm)' },
  { page: 12, title: 'Atap KR-9 (Gelombang Efektif 800 mm)' },
  { page: 13, title: 'Atap KR-10 (Gelombang Efektif 680 mm)' },
  { page: 14, title: 'Atap KR-12 (Gelombang Efektif 930 mm)' },
  { page: 16, title: 'Atap Ecotrim & Ecoclip (Tanpa Sekrup)' },
  { page: 19, title: 'Genteng Metal Minimalis & Klasik' },
  { page: 21, title: 'Seng Gelombang & Atap UPVC Kencana' },
  { page: 23, title: 'Floordeck & Bondek Plat Lantai Cor' },
  { page: 29, title: 'Rangka Atap Baja Ringan (Truss Kencana)' },
  { page: 34, title: 'Reng Baja Ringan Kencana' },
  { page: 35, title: 'Rangka Plafon, Metal Furing & Hollow' },
  { page: 37, title: 'Aksesoris Rangka & Braket Penyambung' },
  { page: 38, title: 'Rangka Partisi Dinding Baja Ringan' },
  { page: 39, title: 'Rangka Baja Berat (H-Beam & IWF)' },
  { page: 42, title: 'PEB System (Pre-Engineered Building)' },
  { page: 45, title: 'Ceiling Plafon Dekoratif Kencana' },
  { page: 46, title: 'Para-Para Baja Ringan Dekoratif' },
  { page: 48, title: 'Green House & Spring Clip' },
  { page: 50, title: 'Pintu Ruangan Kencana Modern' },
  { page: 52, title: 'Pintu Kamar Mandi Kencana Premium' },
  { page: 53, title: 'Air Clad (Insulasi Atap Peredam Panas)' },
  { page: 55, title: 'Turbin Ventilator Kencana' },
  { page: 57, title: 'Talang Air Baja Ringan Presisi' },
  { page: 59, title: 'Louvre / Kisi-Kisi Alumunium' },
  { page: 62, title: 'Penutup & Kontak Informasi Cabang' }
]

const shareUrl = computed(() => {
  if (process.client) return window.location.href
  return 'https://kencanaindonesia.co.id/katalog'
})

// SYNTHESIZED REALISTIC PAPER FLIP SOUND (Web Audio API)
const playPaperSound = () => {
  if (!isSoundEnabled.value || !process.client) return
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
    if (!AudioContextClass) return
    const ctx = new AudioContextClass()
    const bufferSize = ctx.sampleRate * 0.15 // 150ms
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.035))
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 1300
    filter.Q.value = 1.3

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.25, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    noise.start()
  } catch (e) {
    // Ignore audio errors
  }
}

// RENDER A SINGLE PDF PAGE TO JPEG DATA URL
const renderPageToImage = async (pageNum: number): Promise<string | undefined> => {
  if (pageImages.value[pageNum]) return pageImages.value[pageNum]
  if (!pdfDoc) return
  try {
    const page = await pdfDoc.getPage(pageNum)
    // High-resolution scale 1.6 (~952 x 1347 px, crisp text on retina displays)
    const viewport = page.getViewport({ scale: 1.6 })
    const canvas = document.createElement('canvas')
    canvas.width = viewport.width
    canvas.height = viewport.height
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    await page.render({ canvasContext: ctx, viewport }).promise
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
    pageImages.value[pageNum] = dataUrl
    return dataUrl
  } catch (err) {
    console.error(`Error rendering page ${pageNum}:`, err)
  }
}

// ENSURE SPECIFIC PAGES ARE RENDERED
const ensurePagesRendered = async (pagesToRender: number[]) => {
  const promises = pagesToRender
    .filter(p => p >= 1 && p <= totalPages.value && !pageImages.value[p])
    .map(p => renderPageToImage(p))
  await Promise.all(promises)
}

// INITIALIZE STPAGEFLIP (3D Realistic Book Flip Engine)
const initPageFlip = async () => {
  console.log('[PageFlip] initPageFlip called, bookContainerRef:', bookContainerRef.value)
  if (!process.client || !bookContainerRef.value) {
    console.warn('[PageFlip] Early exit - client:', process.client, 'ref:', bookContainerRef.value)
    return
  }
  try {
    const pageFlipModule = await import('page-flip')
    const PageFlipConstructor = (pageFlipModule as any).default?.PageFlip || (pageFlipModule as any).PageFlip
    console.log('[PageFlip] Constructor found:', !!PageFlipConstructor)

    // Calculate dimensions matching viewport height and width for 2-page spread
    const availableHeight = window.innerHeight - 150
    const availableWidth = window.innerWidth - 60
    let pageHeight = Math.min(Math.max(availableHeight, 480), 820)
    let pageWidth = Math.round(pageHeight * 0.707) // A4 ratio (1 / 1.414 = 0.707)

    // Ensure 2 pages fit horizontally on screen
    if (pageWidth * 2 > availableWidth) {
      pageWidth = Math.floor(availableWidth / 2)
      pageHeight = Math.round(pageWidth / 0.707)
    }

    console.log('[PageFlip] Dimensions:', pageWidth, 'x', pageHeight)

    if (bookContainerRef.value) {
      bookContainerRef.value.style.width = `${pageWidth * 2}px`
      bookContainerRef.value.style.height = `${pageHeight}px`
    }

    if (pageFlipInstance) {
      try { pageFlipInstance.destroy() } catch {}
      pageFlipInstance = null
      // Wait for PageFlip to fully release the DOM before re-initializing
      await nextTick()
    }

    // Re-query page elements after DOM has settled
    const pageElements = bookContainerRef.value?.querySelectorAll('.book-page')
    console.log('[PageFlip] Found .book-page elements:', pageElements?.length)
    if (!pageElements || pageElements.length === 0) {
      console.error('[PageFlip] No .book-page elements found! Cannot init.')
      return
    }

    pageFlipInstance = new PageFlipConstructor(bookContainerRef.value, {
      width: pageWidth,
      height: pageHeight,
      size: 'fixed',
      minWidth: 200,
      maxWidth: 900,
      minHeight: 300,
      maxHeight: 1250,
      drawShadow: true,
      flippingTime: 900,
      usePortrait: false,
      autoSize: false,
      maxShadowOpacity: 0.7,
      showCover: true,
      mobileScrollSupport: false,
      useMouseEvents: true,
      showPageCorners: true,
      disableFlipByClick: false
    })

    pageFlipInstance.loadFromHTML(pageElements)
    console.log('[PageFlip] Initialized successfully!')
    if (typeof window !== 'undefined') {
      (window as any).__pageFlipInstance = pageFlipInstance
    }

    // Listen to 3D flip events
    pageFlipInstance.on('flip', (e: any) => {
      currentPage.value = e.data + 1
      pageInput.value = currentPage.value
      playPaperSound()

      // Prefetch neighbor pages so subsequent flips are instantly ready
      ensurePagesRendered([
        currentPage.value, 
        currentPage.value + 1, 
        currentPage.value + 2, 
        currentPage.value + 3
      ])
    })

  } catch (err) {
    console.error('[PageFlip] Failed to initialize PageFlip:', err)
  }
}

// NAVIGATION FUNCTIONS
const goToPage = async (page: number, fromPanel = false) => {
  if (page < 1) page = 1
  if (page > totalPages.value) page = totalPages.value
  
  currentPage.value = page
  pageInput.value = page

  // If clicked from sidebar panel, automatically close the panel so the book is fully open & visible
  if (fromPanel) {
    isSidebarOpen.value = false
  }

  await ensurePagesRendered([page, page - 1, page + 1, page + 2])
  await nextTick()

  if (viewMode.value === 'spread' && pageFlipInstance) {
    try {
      const currentIdx = pageFlipInstance.getCurrentPageIndex()
      const targetIdx = page - 1
      if (currentIdx !== targetIdx) {
        pageFlipInstance.flip(targetIdx, 'bottom')
      }
    } catch (err) {
      try {
        pageFlipInstance.turnToPage(page - 1)
      } catch {}
    }
  }

  playPaperSound()
}

const nextPage = () => {
  if (viewMode.value === 'spread' && pageFlipInstance) {
    pageFlipInstance.flipNext()
  } else {
    goToPage(Math.min(totalPages.value, currentPage.value + 1))
  }
}

const prevPage = () => {
  if (viewMode.value === 'spread' && pageFlipInstance) {
    pageFlipInstance.flipPrev()
  } else {
    goToPage(Math.max(1, currentPage.value - 1))
  }
}

const jumpToPage = () => {
  goToPage(Number(pageInput.value))
}

const setViewMode = async (mode: 'spread' | 'single') => {
  if (mode === viewMode.value) return
  
  if (mode === 'single') {
    // Destroy PageFlip instance before leaving spread mode
    if (pageFlipInstance) {
      try { pageFlipInstance.destroy() } catch {}
      pageFlipInstance = null
    }
    viewMode.value = mode
  } else {
    // Switch to spread: increment key to force full DOM remount of .book-page elements
    // (PageFlip mutates the DOM, so we need fresh elements on every re-init)
    viewMode.value = mode
    flipbookKey.value++
    // Wait for Vue to fully mount the new DOM tree (v-if + :key triggers full remount)
    await nextTick()
    // Extra frame for browser paint, so PageFlip can read correct element dimensions
    await new Promise(r => setTimeout(r, 80))
    await initPageFlip()
    // Sync to current page position
    await nextTick()
    if (pageFlipInstance) {
      try { pageFlipInstance.turnToPage(currentPage.value - 1) } catch {}
    }
  }
}


// ZOOM CONTROLS
const zoomIn = () => {
  zoomScale.value = Math.min(2.2, +(zoomScale.value + 0.15).toFixed(2))
}

const zoomOut = () => {
  zoomScale.value = Math.max(0.5, +(zoomScale.value - 0.15).toFixed(2))
}

const resetZoom = () => {
  zoomScale.value = 1.0
}

const rotateClockwise = () => {
  rotation.value = (rotation.value + 90) % 360
}

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}

const toggleFullscreen = () => {
  if (!process.client) return
  if (!document.fullscreenElement) {
    viewerContainerRef.value?.requestFullscreen().catch(() => {})
    isFullscreen.value = true
  } else {
    document.exitFullscreen().catch(() => {})
    isFullscreen.value = false
  }
}

const copyShareLink = async () => {
  if (process.client && navigator.clipboard) {
    await navigator.clipboard.writeText(shareUrl.value)
    copiedLink.value = true
    setTimeout(() => { copiedLink.value = false }, 2500)
  }
}

// KEYBOARD SHORTCUTS
const handleKeyDown = (e: KeyboardEvent) => {
  if (e.target instanceof HTMLInputElement) return
  if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
    e.preventDefault()
    nextPage()
  } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
    e.preventDefault()
    prevPage()
  } else if (e.key === 'Home') {
    e.preventDefault()
    goToPage(1)
  } else if (e.key === 'End') {
    e.preventDefault()
    goToPage(totalPages.value)
  } else if (e.key === '+' || e.key === '=') {
    e.preventDefault()
    zoomIn()
  } else if (e.key === '-' || e.key === '_') {
    e.preventDefault()
    zoomOut()
  } else if (e.key === 'f') {
    e.preventDefault()
    toggleFullscreen()
  }
}

// BACKGROUND WORKER FOR REMAINING PAGES
const renderRemainingPages = async () => {
  for (let p = 7; p <= totalPages.value; p++) {
    if (!pageImages.value[p]) {
      await renderPageToImage(p)
      // Small pause so main thread stays 60fps
      await new Promise(r => setTimeout(r, 60))
    }
  }
}

// INITIALIZE PDF & FLIPBOOK
const initPdf = async () => {
  if (!process.client) return
  isLoading.value = true
  progressText.value = 'Menyiapkan modul pembaca...'

  try {
    pdfjsLib = await import('pdfjs-dist')
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/js/pdf.worker.min.mjs'

    progressText.value = 'Mengunduh data katalog...'
    const res = await fetch(pdfUrl)
    if (!res.ok) throw new Error(`HTTP Error: ${res.status}`)
    const arrayBuffer = await res.arrayBuffer()
    const pdfData = new Uint8Array(arrayBuffer)

    progressText.value = 'Menganalisis lembaran dokumen...'
    const loadingTask = pdfjsLib.getDocument({ data: pdfData })
    pdfDoc = await loadingTask.promise
    totalPages.value = pdfDoc.numPages

    // Immediately render first 8 pages for rapid startup
    progressText.value = 'Merender halaman sampul & pembuka...'
    await Promise.all([
      renderPageToImage(1),
      renderPageToImage(2),
      renderPageToImage(3),
      renderPageToImage(4),
      renderPageToImage(5),
      renderPageToImage(6),
      renderPageToImage(7),
      renderPageToImage(8)
    ])

    // Detect mobile screen width
    if (window.innerWidth < 768) {
      viewMode.value = 'single'
    } else {
      viewMode.value = 'spread'
      await nextTick()
      await initPageFlip()
    }

    isLoading.value = false

    // Progressively render remaining pages in background
    renderRemainingPages()

  } catch (err: any) {
    console.error('Error loading PDF document:', err)
    renderError.value = 'Gagal memuat berkas Katalog Kencana secara interaktif. Silakan gunakan tombol unduh di bawah.'
    isLoading.value = false
  }
}

onMounted(() => {
  initPdf()
  window.addEventListener('resize', () => {
    if (window.innerWidth < 768 && viewMode.value === 'spread') {
      viewMode.value = 'single'
    }
  })
})

onUnmounted(() => {
  if (pageFlipInstance) {
    try { pageFlipInstance.destroy() } catch {}
  }
  if (pdfDoc) {
    try { pdfDoc.destroy() } catch {}
  }
})
</script>

<style>
/* CORE StPageFlip 3D Engine Styles */
.stf__parent {
  position: relative;
  display: block;
  box-sizing: border-box;
  transform: translateZ(0);
  touch-action: pan-y;
}
.sft__wrapper {
  position: relative;
  width: 100%;
  box-sizing: border-box;
}
.stf__parent canvas {
  position: absolute;
  width: 100%;
  height: 100%;
  left: 0;
  top: 0;
}
.stf__block {
  position: absolute;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  perspective: 2000px;
}
.stf__item {
  display: none;
  position: absolute;
  transform-style: preserve-3d;
}
.stf__outerShadow,
.stf__innerShadow,
.stf__hardShadow,
.stf__hardInnerShadow {
  position: absolute;
  left: 0;
  top: 0;
}

/* Custom Kencana Book Styles */
.flip-book {
  box-shadow: 0 25px 65px -15px rgba(0, 0, 0, 0.85);
  display: block;
  border-radius: 8px;
}

.book-page {
  background-color: white;
  overflow: hidden;
  box-shadow: inset 0 0 35px rgba(0, 0, 0, 0.08);
}

.book-page.--hard {
  background-color: #f8fafc;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4);
}

.page-content {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

/* Number input arrow removal */
input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
input[type=number] {
  -moz-appearance: textfield;
}

/* Modal and fade transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

<template>
  <div 
    ref="viewerContainerRef" 
    class="h-dvh w-full bg-slate-950 text-slate-100 flex flex-col select-none relative overflow-hidden font-sans"
    @keydown="handleKeyDown"
    tabindex="0"
  >
    <!-- TOP TOOLBAR & HEADER -->
    <header class="h-14 sm:h-16 bg-slate-900/95 backdrop-blur-md border-b border-slate-800/80 px-2 sm:px-5 flex items-center justify-between gap-1 z-30 shrink-0 shadow-lg">
      <!-- Left: Brand & Sidebar Toggle -->
      <div class="flex items-center space-x-1 sm:space-x-4 shrink-0">
        <!-- Back to Home -->
        <NuxtLink 
          to="/" 
          class="flex items-center space-x-1.5 px-2.5 py-2 sm:py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          :title="locale === 'en' ? 'Back to Kencana Home' : 'Kembali ke Beranda Kencana'"
          :aria-label="t('catalog.home')"
        >
          <ArrowLeft class="w-4 h-4 text-red-500" />
          <span class="hidden md:inline">{{ t('catalog.home') }}</span>
        </NuxtLink>

        <div class="h-5 w-px bg-slate-800 hidden sm:block"></div>

        <!-- Sidebar Toggle (Thumbnail / TOC) -->
        <button 
          type="button" 
          @click="toggleSidebar" 
          class="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors flex items-center space-x-1.5 text-xs font-medium cursor-pointer"
          :class="isSidebarOpen ? 'bg-red-600/20 text-red-400 border border-red-500/30' : ''"
          :title="locale === 'en' ? 'Open / Close Table of Contents' : 'Buka / Tutup Panel Halaman & Daftar Isi'"
          :aria-label="locale === 'en' ? 'Table of contents' : 'Daftar isi'"
        >
          <Menu class="w-4 h-4" />
          <span class="hidden lg:inline">{{ isSidebarOpen ? t('catalog.close_toc') : t('catalog.toc') }}</span>
        </button>

        <!-- Brand Title -->
        <div class="hidden 2xl:flex items-center space-x-2 pl-2 border-l border-slate-800">
          <span class="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
          <span class="text-xs font-bold text-white tracking-wide">{{ t('catalog.official_title') }}</span>
          <span class="text-[10px] text-slate-400 font-medium">{{ t('catalog.sni_badge') }}</span>
        </div>
      </div>

      <!-- Center (Mobile): judul singkat, navigasi halaman ada di bar bawah -->
      <div class="sm:hidden flex-1 min-w-0 text-center">
        <span class="block truncate text-sm font-bold text-white">{{ locale === 'en' ? 'KENCANA Catalog' : 'Katalog KENCANA' }}</span>
      </div>

      <!-- Mobile Search Toggle Button -->
      <button
        type="button"
        @click="toggleMobileSearch"
        class="sm:hidden p-2 rounded-xl transition-colors cursor-pointer"
        :class="isMobileSearchOpen || searchQuery.trim() ? 'bg-red-600/20 text-red-400 border border-red-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800'"
        :title="t('catalog.search_short_placeholder')"
        :aria-label="t('catalog.search_short_placeholder')"
      >
        <Search class="w-4 h-4" />
      </button>

      <!-- Center (Tablet & Desktop): Page Navigation & Zoom & View Mode Controls -->
      <div class="hidden sm:flex items-center space-x-1.5 sm:space-x-3">
        <!-- Prev Page -->
        <button 
          type="button" 
          @click="prevPage" 
          :disabled="currentPage <= 1 || isLoading"
          class="p-2 rounded-xl text-slate-200 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer"
          :title="locale === 'en' ? 'Previous Page (Left Arrow)' : 'Halaman Sebelumnya (Panah Kiri)'"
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
          :title="locale === 'en' ? 'Next Page (Right Arrow)' : 'Halaman Berikutnya (Panah Kanan)'"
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
            :title="locale === 'en' ? '3D Flip Book Mode (Turn and drag pages)' : 'Mode Buku 3D Flip (Bisa Buka & Tarik Lembaran)'"
          >
            <BookOpen class="w-3.5 h-3.5" />
            <span class="hidden lg:inline">{{ locale === 'en' ? '3D Flip Book' : 'Buku 3D Flip' }}</span>
          </button>
          <button 
            type="button" 
            @click="setViewMode('single')"
            :class="viewMode === 'single' ? 'bg-red-600 text-white font-bold shadow' : 'text-slate-400 hover:text-slate-200'"
            class="px-2.5 py-1 rounded-lg transition-all flex items-center space-x-1 cursor-pointer"
            :title="locale === 'en' ? 'Single Page Mode' : 'Mode 1 Halaman'"
          >
            <FileText class="w-3.5 h-3.5" />
            <span class="hidden lg:inline">{{ locale === 'en' ? 'Single Page' : '1 Halaman' }}</span>
          </button>
        </div>

        <div class="h-5 w-px bg-slate-800 hidden lg:block"></div>

        <!-- Zoom Controls (Desktop) -->
        <div class="hidden lg:flex items-center space-x-1 bg-slate-950/80 px-2 py-1 rounded-xl border border-slate-800 text-xs">
          <button 
            type="button" 
            @click="zoomOut" 
            class="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
            :title="locale === 'en' ? 'Zoom Out (-)' : 'Perkecil (-)'"
          >
            <Minus class="w-3.5 h-3.5" />
          </button>
          <button 
            type="button" 
            @click="resetZoom"
            class="px-1.5 font-bold text-slate-200 hover:text-red-400 transition-colors cursor-pointer"
            :title="locale === 'en' ? 'Fit to Screen' : 'Reset Ukuran Pas Layar'"
          >
            {{ Math.round(zoomScale * 100) }}%
          </button>
          <button 
            type="button" 
            @click="zoomIn" 
            class="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
            :title="locale === 'en' ? 'Zoom In (+)' : 'Perbesar (+)'"
          >
            <Plus class="w-3.5 h-3.5" />
          </button>
        </div>

        <!-- Rotate Button -->
        <button 
          type="button" 
          @click="rotateClockwise"
          class="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors hidden sm:block cursor-pointer"
          :title="locale === 'en' ? 'Rotate Document 90 Degrees' : 'Putar Dokumen 90 Derajat'"
        >
          <RotateCw class="w-4 h-4" />
        </button>
      </div>

      <!-- Right: Search Bar (Desktop/Tablet), Language Switcher, Sound, Fullscreen, Download & Share -->
      <div class="flex items-center space-x-0.5 sm:space-x-2 shrink-0">
        <!-- Desktop & Tablet Catalog Search -->
        <div ref="searchBoxRef" class="hidden sm:block relative mr-1">
          <div class="flex items-center bg-slate-950/90 border rounded-xl px-2.5 py-1.5 transition-colors w-44 md:w-56 xl:w-64"
            :class="isSearchDropdownOpen ? 'border-red-500/70 ring-1 ring-red-500/30' : 'border-slate-800 hover:border-slate-700'"
          >
            <Search class="w-3.5 h-3.5 text-slate-400 shrink-0 mr-2" />
            <input
              ref="searchInputRef"
              v-model="searchQuery"
              type="text"
              :placeholder="t('catalog.search_short_placeholder')"
              :aria-label="t('catalog.search_placeholder')"
              @focus="openSearchDropdown"
              @keydown="handleSearchKeyDown"
              class="w-full bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none select-text"
            />
            <button
              v-if="searchQuery"
              type="button"
              @click="handleClearSearch"
              class="p-0.5 text-slate-400 hover:text-white cursor-pointer ml-1"
              :title="t('catalog.search_clear')"
              :aria-label="t('catalog.search_clear')"
            >
              <X class="w-3.5 h-3.5" />
            </button>
            <kbd
              v-else
              class="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-slate-500 bg-slate-900 border border-slate-800 rounded ml-1 shrink-0"
            >
              Ctrl+K
            </kbd>
          </div>

          <!-- Search Results Dropdown -->
          <Transition name="fade">
            <div
              v-if="isSearchDropdownOpen"
              class="absolute right-0 mt-2 w-[min(25rem,90vw)] bg-slate-900/98 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden z-50"
            >
              <!-- Empty query: Popular tags -->
              <div v-if="!searchQuery.trim()" class="p-3.5 space-y-2.5">
                <p class="text-[11px] font-semibold text-slate-400">{{ t('catalog.search_popular') }}</p>
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="tag in popularTags"
                    :key="tag"
                    type="button"
                    @click="applyQuickTag(tag)"
                    class="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 hover:bg-red-600/20 text-slate-200 hover:text-red-300 border border-slate-700 hover:border-red-500/40 transition-colors cursor-pointer"
                  >
                    {{ tag }}
                  </button>
                </div>
              </div>

              <!-- Results Found -->
              <div v-else-if="searchResults.length > 0" class="flex flex-col max-h-[68dvh]">
                <div class="px-3.5 py-2 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between text-[11px] text-slate-400 shrink-0">
                  <span class="font-semibold text-slate-300">
                    {{ t('catalog.search_results_count', { count: searchResults.length }) }}
                  </span>
                  <span class="hidden md:inline text-slate-500">↑↓ • Enter</span>
                </div>
                <div class="overflow-y-auto overscroll-contain divide-y divide-slate-800/60 p-1.5">
                  <button
                    v-for="(item, idx) in searchResults"
                    :key="`desktop-res-${item.page}`"
                    type="button"
                    @click="selectSearchResult(item, idx)"
                    @mouseenter="highlightedResultIndex = idx"
                    class="w-full text-left p-2 rounded-xl flex items-start gap-3 transition-colors cursor-pointer"
                    :class="idx === highlightedResultIndex ? 'bg-red-600/15 ring-1 ring-red-500/40' : 'hover:bg-slate-800/70'"
                  >
                    <div class="w-11 h-15 shrink-0 rounded-md overflow-hidden border border-slate-700 bg-white">
                      <img
                        :src="getPageUrl(item.page)"
                        :alt="item.title"
                        class="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-xs font-bold text-white truncate">
                          <template v-for="(seg, sIdx) in highlightSegments(item.title, searchQuery)" :key="sIdx">
                            <mark v-if="seg.match" class="bg-red-500/30 text-red-200 rounded px-0.5">{{ seg.text }}</mark>
                            <template v-else>{{ seg.text }}</template>
                          </template>
                        </span>
                        <span class="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-red-600/20 text-red-400 border border-red-500/30 shrink-0">
                          {{ locale === 'en' ? 'p.' : 'Hal.' }} {{ item.page }}
                        </span>
                      </div>
                      <span class="inline-block text-[10px] font-medium text-slate-400 mt-0.5">
                        {{ item.category }}
                      </span>
                      <p v-if="item.snippet" class="text-[11px] text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                        <template v-for="(seg, sIdx) in highlightSegments(item.snippet, searchQuery)" :key="sIdx">
                          <mark v-if="seg.match" class="bg-amber-400/25 text-amber-200 rounded px-0.5">{{ seg.text }}</mark>
                          <template v-else>{{ seg.text }}</template>
                        </template>
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              <!-- No Results -->
              <div v-else class="p-4 text-center space-y-3">
                <p class="text-xs text-slate-300 font-medium">
                  {{ t('catalog.search_no_results', { query: searchQuery.trim() }) }}
                </p>
                <div class="flex flex-wrap justify-center gap-1.5">
                  <button
                    v-for="tag in popularTags"
                    :key="`empty-${tag}`"
                    type="button"
                    @click="applyQuickTag(tag)"
                    class="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-800 hover:bg-red-600/20 text-slate-300 hover:text-red-300 border border-slate-700 transition-colors cursor-pointer"
                  >
                    {{ tag }}
                  </button>
                </div>
              </div>
            </div>
          </Transition>
        </div>

        <!-- Minimalist Language Switcher in Catalog -->
        <LanguageSwitcher :is-transparent="true" class="mr-1 sm:mr-2" />

        <!-- Sound FX Toggle -->
        <button 
          type="button" 
          @click="isSoundEnabled = !isSoundEnabled"
          class="p-2 rounded-xl transition-colors cursor-pointer"
          :class="isSoundEnabled ? 'text-amber-400 hover:bg-slate-800' : 'text-slate-600 hover:text-slate-400 hover:bg-slate-800'"
          :title="isSoundEnabled ? (locale === 'en' ? 'Paper Sound FX Active' : 'Suara Lembaran Kertas Aktif') : (locale === 'en' ? 'Paper Sound FX Muted' : 'Suara Lembaran Kertas Nonaktif')"
          :aria-label="isSoundEnabled ? 'Mute sound' : 'Unmute sound'"
        >
          <Volume2 v-if="isSoundEnabled" class="w-4 h-4" />
          <VolumeX v-else class="w-4 h-4" />
        </button>

        <!-- Fullscreen -->
        <button 
          type="button" 
          @click="toggleFullscreen"
          class="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors hidden sm:block cursor-pointer"
          :title="locale === 'en' ? 'Fullscreen' : 'Layar Penuh'"
        >
          <Maximize2 v-if="!isFullscreen" class="w-4 h-4" />
          <Minimize2 v-else class="w-4 h-4" />
        </button>

        <!-- Share Button -->
        <button 
          type="button" 
          @click="isShareModalOpen = true"
          class="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          :title="locale === 'en' ? 'Share Catalog' : 'Bagikan Katalog'"
          aria-label="Bagikan katalog"
        >
          <Share2 class="w-4 h-4" />
        </button>

        <!-- Download Button -->
        <a 
          :href="pdfUrl" 
          download="KATALOG KENCANA 2026.pdf"
          class="btn-figma btn-figma-red !py-1.5 !px-3.5 !text-xs !shadow-sm"
          :title="locale === 'en' ? 'Download Full PDF File (21.2 MB)' : 'Unduh Berkas PDF Lengkap (21.2 MB)'"
          aria-label="Unduh PDF"
        >
          <Download class="w-4 h-4" />
          <span class="hidden sm:inline">{{ t('catalog.download_pdf') }}</span>
        </a>
      </div>
    </header>

    <!-- MOBILE SEARCH DRAWER (Shown below header on < sm when toggled) -->
    <Transition name="fade">
      <div
        v-if="isMobileSearchOpen"
        class="sm:hidden bg-slate-900/98 backdrop-blur-xl border-b border-slate-800 px-3 py-2.5 z-30 shrink-0 space-y-2 shadow-xl"
      >
        <div class="flex items-center gap-2">
          <div class="flex-1 flex items-center bg-slate-950 border border-slate-700 focus-within:border-red-500/70 rounded-xl px-3 py-2">
            <Search class="w-4 h-4 text-slate-400 shrink-0 mr-2" />
            <input
              ref="mobileSearchInputRef"
              v-model="searchQuery"
              type="text"
              :placeholder="t('catalog.search_placeholder')"
              :aria-label="t('catalog.search_placeholder')"
              @keydown="handleSearchKeyDown"
              class="w-full bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none select-text"
            />
            <button
              v-if="searchQuery"
              type="button"
              @click="handleClearSearch"
              class="p-0.5 text-slate-400 hover:text-white ml-1 cursor-pointer"
              :aria-label="t('catalog.search_clear')"
            >
              <X class="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            @click="isMobileSearchOpen = false"
            class="px-2.5 py-2 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
          >
            {{ locale === 'en' ? 'Close' : 'Tutup' }}
          </button>
        </div>

        <!-- Mobile Popular Tags -->
        <div v-if="!searchQuery.trim()" class="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <span class="text-[10px] text-slate-400 shrink-0">{{ t('catalog.search_popular') }}</span>
          <button
            v-for="tag in popularTags"
            :key="`mob-tag-${tag}`"
            type="button"
            @click="applyQuickTag(tag)"
            class="px-2 py-1 rounded-lg text-[11px] font-medium bg-slate-800 text-slate-200 border border-slate-700 shrink-0 cursor-pointer"
          >
            {{ tag }}
          </button>
        </div>

        <!-- Mobile Search Results List -->
        <div v-else-if="searchResults.length > 0" class="max-h-56 overflow-y-auto overscroll-contain space-y-1 pt-0.5">
          <div class="text-[10px] font-semibold text-slate-400 px-1 pb-1">
            {{ t('catalog.search_results_count', { count: searchResults.length }) }}
          </div>
          <button
            v-for="(item, idx) in searchResults"
            :key="`mob-res-${item.page}`"
            type="button"
            @click="selectSearchResult(item, idx)"
            class="w-full text-left p-2 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer"
            :class="idx === activeMatchIndex ? 'bg-red-600/20 border border-red-500/40' : 'bg-slate-950/70 border border-slate-800'"
          >
            <img
              :src="getPageUrl(item.page)"
              :alt="item.title"
              class="w-9 h-12 object-cover rounded border border-slate-700 shrink-0 bg-white"
              loading="lazy"
            />
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-white truncate">{{ item.title }}</span>
                <span class="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-red-600/20 text-red-400 shrink-0">
                  {{ locale === 'en' ? 'p.' : 'Hal.' }} {{ item.page }}
                </span>
              </div>
              <p v-if="item.snippet" class="text-[11px] text-slate-400 truncate mt-0.5">{{ item.snippet }}</p>
            </div>
          </button>
        </div>

        <!-- Mobile No Results -->
        <div v-else class="py-2 text-center text-xs text-slate-400">
          {{ t('catalog.search_no_results', { query: searchQuery.trim() }) }}
        </div>
      </div>
    </Transition>

    <!-- MAIN VIEWER LAYOUT BODY -->
    <div class="flex-1 min-h-0 flex relative overflow-hidden bg-slate-950">
      
      <!-- COLLAPSIBLE SIDEBAR DRAWER (Thumbnails & Table of Contents) -->
      <aside 
        class="absolute top-0 bottom-0 left-0 z-20 w-[85vw] max-w-[22rem] bg-slate-900/98 backdrop-blur-xl border-r border-slate-800 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out"
        :class="isSidebarOpen ? 'translate-x-0' : '-translate-x-full'"
      >
        <!-- Sidebar Tabs Header -->
        <div class="p-2.5 sm:p-3 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div class="flex items-center space-x-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
            <button 
              type="button"
              @click="sidebarTab = 'toc'"
              :class="sidebarTab === 'toc' ? 'bg-red-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'"
              class="px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg transition-colors cursor-pointer flex items-center space-x-1.5"
            >
              <List class="w-3.5 h-3.5" />
              <span>{{ locale === 'en' ? 'Table of Contents' : 'Daftar Isi' }}</span>
            </button>
            <button 
              type="button"
              @click="sidebarTab = 'thumbs'"
              :class="sidebarTab === 'thumbs' ? 'bg-red-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'"
              class="px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg transition-colors cursor-pointer flex items-center space-x-1.5"
            >
              <Grid class="w-3.5 h-3.5" />
              <span>{{ locale === 'en' ? 'Pages' : 'Lembar' }} ({{ totalPages }})</span>
            </button>
          </div>

          <button 
            type="button" 
            @click="isSidebarOpen = false" 
            class="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            :title="locale === 'en' ? 'Close Panel' : 'Tutup Panel'"
            :aria-label="locale === 'en' ? 'Close panel' : 'Tutup panel'"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Sidebar Content: Tab 1 - Daftar Isi (Table of Contents) -->
        <div v-show="sidebarTab === 'toc'" class="flex-1 overflow-y-auto overscroll-contain p-3 space-y-1 divide-y divide-slate-800/40">
          <div class="pb-2 pt-1">
            <p class="text-[11px] font-bold text-slate-400 tracking-wider px-2">{{ locale === 'en' ? 'Product Categories & Pages' : 'Kategori Produk & Halaman' }}</p>
          </div>

          <button 
            v-for="item in tableOfContents" 
            :key="item.page"
            type="button"
            @click="goToPage(item.page, true)"
            class="w-full text-left px-3 py-3 sm:py-2.5 rounded-xl text-xs flex items-center justify-between group transition-colors cursor-pointer"
            :class="currentPage === item.page ? 'bg-red-600/20 text-red-400 font-bold border border-red-500/30' : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'"
          >
            <div class="flex items-center space-x-2.5 min-w-0 pr-2">
              <span class="w-1.5 h-1.5 rounded-full shrink-0" :class="currentPage === item.page ? 'bg-red-500' : 'bg-slate-600 group-hover:bg-red-400'"></span>
              <span class="truncate">{{ item.title }}</span>
            </div>
            <span class="px-2 py-0.5 rounded text-[10px] font-mono shrink-0" :class="currentPage === item.page ? 'bg-red-500 text-white font-bold' : 'bg-slate-800 text-slate-400'">
              {{ locale === 'en' ? 'p.' : 'Hal.' }} {{ item.page }}
            </span>
          </button>
        </div>

        <!-- Sidebar Content: Tab 2 - Thumbnails Grid (62 Pages) -->
        <div v-show="sidebarTab === 'thumbs'" class="flex-1 overflow-y-auto overscroll-contain p-3 grid grid-cols-2 gap-3 content-start">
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
                :src="getPageUrl(p)" 
                class="w-full h-full object-cover select-none pointer-events-none"
                :alt="locale === 'en' ? `Page ${p}` : `Hal ${p}`"
                loading="lazy"
              />
            </div>
            <!-- Page Number Label -->
            <span class="mt-1.5 text-[11px] font-mono font-medium" :class="currentPage === p ? 'text-red-400 font-bold' : 'text-slate-400 group-hover:text-slate-200'">
              {{ locale === 'en' ? `Page ${p}` : `Halaman ${p}` }}
            </span>
          </div>
        </div>

        <!-- Sidebar Footer Action -->
        <div class="p-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
          <span>{{ locale === 'en' ? 'Kencana Catalog 2025/2026' : 'Katalog Kencana 2025/2026' }}</span>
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
        class="flex-1 min-h-0 min-w-0 flex flex-col p-2 sm:p-6 relative bg-radial from-slate-900 via-slate-950 to-black"
        :class="viewMode === 'single' ? 'overflow-auto overscroll-contain' : 'overflow-hidden'"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <!-- ACTIVE SEARCH MATCH STEPPER PILL -->
        <Transition name="fade">
          <div
            v-if="searchQuery.trim() && searchResults.length > 0 && !isSearchDropdownOpen && !isMobileSearchOpen"
            class="mx-auto mb-2 sm:mb-3 z-20 flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-full bg-slate-900/95 backdrop-blur-md border border-slate-700/80 shadow-xl text-xs shrink-0"
          >
            <Search class="w-3.5 h-3.5 text-red-400 shrink-0" />
            <span class="text-slate-300 font-medium truncate max-w-[8rem] sm:max-w-[14rem]">
              "{{ searchQuery.trim() }}"
            </span>
            <span class="text-slate-600">•</span>
            <span class="font-mono font-bold text-white shrink-0">
              {{ activeMatchIndex + 1 }} / {{ searchResults.length }}
            </span>
            <span class="px-1.5 py-0.5 rounded bg-red-600/20 text-red-300 border border-red-500/30 font-mono text-[10px] shrink-0">
              {{ locale === 'en' ? 'p.' : 'Hal.' }} {{ searchResults[activeMatchIndex]?.page }}
            </span>

            <div class="flex items-center border-l border-slate-700 pl-1.5 ml-0.5 space-x-0.5">
              <button
                type="button"
                @click="prevSearchMatch"
                :disabled="searchResults.length <= 1"
                class="p-1 rounded-full text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                :title="locale === 'en' ? 'Previous match' : 'Hasil sebelumnya'"
              >
                <ChevronLeft class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                @click="nextSearchMatch"
                :disabled="searchResults.length <= 1"
                class="p-1 rounded-full text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                :title="locale === 'en' ? 'Next match' : 'Hasil berikutnya'"
              >
                <ChevronRight class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                @click="reopenSearchList"
                class="p-1 rounded-full text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
                :title="t('catalog.search_open_list')"
              >
                <List class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                @click="handleClearSearch"
                class="p-1 rounded-full text-slate-400 hover:text-red-400 hover:bg-slate-800 cursor-pointer"
                :title="t('catalog.search_clear')"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </Transition>

        <!-- 1. MODE: 3D FLIPBOOK (Realistic Page Turn Effect like WordPress PDF Viewer) -->
        <div 
          v-if="viewMode === 'spread'"
          :key="flipbookKey"
          class="m-auto flex flex-col items-center justify-center max-w-full max-h-full transition-transform duration-300"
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
                  :src="getPageUrl(p)" 
                  class="w-full h-full object-fill select-none pointer-events-none block bg-white" 
                  :alt="locale === 'en' ? `Catalog Page ${p}` : `Katalog Halaman ${p}`"
                  :loading="p <= 4 ? 'eager' : 'lazy'"
                />
                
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
            <span>{{ locale === 'en' ? `Page ${currentPage} of ${totalPages}` : `Halaman ${currentPage} dari ${totalPages}` }}</span>
            <span class="text-slate-600">•</span>
            <span class="text-slate-500 hidden sm:inline">{{ locale === 'en' ? 'Drag page corner or click book edge to turn page' : 'Tarik sudut lembaran atau klik tepi buku untuk membalik halaman' }}</span>
          </div>
        </div>

        <!-- 2. MODE: SINGLE PAGE MODE (Centered crisp view) -->
        <!-- Lebar dihitung dari layar: tidak pernah lebih lebar dari layar / lebih tinggi dari area baca.
             Zoom mengubah lebar (bukan transform), jadi halaman yang diperbesar bisa digeser dengan scroll/drag. -->
        <div 
          v-if="viewMode === 'single'" 
          class="m-auto flex shrink-0 flex-col items-center"
          :style="singleStyle"
        >
          <div class="relative w-full aspect-[1/1.414] bg-white rounded-lg sm:rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] border border-slate-800 overflow-hidden group">
            <img 
              :src="getPageUrl(currentPage)" 
              class="w-full h-full object-fill select-none block bg-white" 
              :alt="locale === 'en' ? `Page ${currentPage}` : `Halaman ${currentPage}`"
              draggable="false"
            />

            <div class="absolute bottom-2 right-3 text-[10px] text-slate-400 font-mono bg-white/85 px-2 py-0.5 rounded shadow-xs">
              {{ currentPage }} / {{ totalPages }}
            </div>

            <!-- Left & Right Hover Buttons -->
            <button 
              type="button" 
              @click="prevPage"
              class="absolute left-0 top-0 bottom-0 w-12 sm:w-16 opacity-0 hover:opacity-100 bg-gradient-to-r from-black/40 to-transparent flex items-center justify-start pl-2 sm:pl-3 text-white transition-opacity cursor-pointer"
              :title="locale === 'en' ? 'Previous Page' : 'Halaman Sebelumnya'"
              :aria-label="locale === 'en' ? 'Previous page' : 'Halaman sebelumnya'"
            >
              <ChevronLeft class="w-8 h-8 drop-shadow" />
            </button>
            <button 
              type="button" 
              @click="nextPage"
              class="absolute right-0 top-0 bottom-0 w-12 sm:w-16 opacity-0 hover:opacity-100 bg-gradient-to-l from-black/40 to-transparent flex items-center justify-end pr-2 sm:pr-3 text-white transition-opacity cursor-pointer"
              :title="locale === 'en' ? 'Next Page' : 'Halaman Berikutnya'"
              :aria-label="locale === 'en' ? 'Next page' : 'Halaman berikutnya'"
            >
              <ChevronRight class="w-8 h-8 drop-shadow" />
            </button>
          </div>

          <div class="mt-3 text-xs text-slate-400 text-center">
            {{ locale === 'en' ? `Page ${currentPage} of ${totalPages}` : `Halaman ${currentPage} dari ${totalPages}` }}
            <span class="sm:hidden text-slate-600"> • {{ locale === 'en' ? 'swipe to turn page' : 'geser untuk ganti halaman' }}</span>
          </div>
        </div>

      </main>
    </div>

    <!-- MOBILE FLOATING BOTTOM CONTROLS BAR -->
    <div class="sm:hidden h-[calc(3.5rem+env(safe-area-inset-bottom))] pb-[env(safe-area-inset-bottom)] bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-3 flex items-center justify-between z-30 shrink-0">
      <button 
        type="button" 
        @click="toggleSidebar" 
        class="p-2.5 text-slate-300 hover:text-white cursor-pointer"
        :title="locale === 'en' ? 'Table of Contents' : 'Daftar Isi'"
        :aria-label="locale === 'en' ? 'Table of contents' : 'Daftar isi'"
      >
        <List class="w-5 h-5" />
      </button>

      <div class="flex items-center space-x-1.5">
        <button 
          type="button" 
          @click="prevPage" 
          :disabled="currentPage <= 1"
          class="p-2.5 text-slate-200 disabled:opacity-30 cursor-pointer"
          :aria-label="locale === 'en' ? 'Previous page' : 'Halaman sebelumnya'"
        >
          <ChevronLeft class="w-5 h-5" />
        </button>

        <span class="text-xs font-mono font-bold text-white bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
          {{ currentPage }} / {{ totalPages }}
        </span>

        <button 
          type="button" 
          @click="nextPage" 
          :disabled="currentPage >= totalPages"
          class="p-2.5 text-slate-200 disabled:opacity-30 cursor-pointer"
          :aria-label="locale === 'en' ? 'Next page' : 'Halaman berikutnya'"
        >
          <ChevronRight class="w-5 h-5" />
        </button>
      </div>

      <div class="flex items-center space-x-0.5">
        <button 
          type="button" 
          @click="zoomOut" 
          class="p-2.5 text-slate-300 cursor-pointer"
          :title="locale === 'en' ? 'Zoom Out' : 'Perkecil'"
          :aria-label="locale === 'en' ? 'Zoom out' : 'Perkecil'"
        >
          <Minus class="w-4 h-4" />
        </button>
        <button 
          type="button" 
          @click="zoomIn" 
          class="p-2.5 text-slate-300 cursor-pointer"
          :title="locale === 'en' ? 'Zoom In' : 'Perbesar'"
          :aria-label="locale === 'en' ? 'Zoom in' : 'Perbesar'"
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
            <h3 class="text-lg font-bold text-white">{{ locale === 'en' ? 'Share Kencana Catalog' : 'Bagikan Katalog Kencana' }}</h3>
            <p class="text-xs text-slate-400">{{ locale === 'en' ? 'Share the official lightweight steel and metal tile catalog with your colleagues.' : 'Bagikan katalog produk resmi baja ringan dan genteng metal ke rekan Anda.' }}</p>
          </div>

          <div class="space-y-2 pt-1">
            <a 
              :href="whatsappHref"
              target="_blank"
              rel="noopener"
              class="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 flex items-center justify-center space-x-2 transition-colors"
            >
              <span>{{ locale === 'en' ? 'Share via WhatsApp' : 'Bagikan via WhatsApp' }}</span>
            </a>
            <button 
              type="button"
              @click="copyShareLink"
              class="w-full py-3 px-4 rounded-xl text-xs font-bold text-slate-200 bg-slate-800 hover:bg-slate-700 flex items-center justify-center space-x-2 transition-colors cursor-pointer"
            >
              <Check v-if="copiedLink" class="w-4 h-4 text-emerald-400" />
              <Copy v-else class="w-4 h-4 text-slate-400" />
              <span>{{ copiedLink ? (locale === 'en' ? 'Link Copied Successfully!' : 'Tautan Berhasil Disalin!') : (locale === 'en' ? 'Copy Catalog Link' : 'Salin Tautan Katalog') }}</span>
            </button>
          </div>

          <button 
            type="button" 
            @click="isShareModalOpen = false"
            class="text-xs text-slate-500 hover:text-slate-300 font-medium cursor-pointer"
          >
            {{ locale === 'en' ? 'Close' : 'Tutup' }}
          </button>
        </div>
      </div>
    </Transition>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { 
  ArrowLeft, Menu, ChevronLeft, ChevronRight, BookOpen, FileText, 
  Minus, Plus, RotateCw, Volume2, VolumeX, Maximize2, 
  Minimize2, Share2, Download, List, Grid, X, AlertCircle, Copy, Check, Search 
} from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { CATALOG_PAGES } from '~/data/catalogPagesData'
import { useCatalogSearch, highlightSegments, type CatalogSearchResult } from '~/composables/useCatalogSearch'
import LanguageSwitcher from '~/components/LanguageSwitcher.vue'

const { t, locale } = useI18n()
const route = useRoute()

// Standalone full viewport PDF viewer layout
definePageMeta({
  layout: false
})

// PAGE HEAD SEO
useHead(() => ({
  title: locale.value === 'en' 
    ? 'Product Catalog KENCANA | Lightweight Steel & SNI Metal Tile Expert'
    : 'Katalog Produk KENCANA | Ahlinya Baja Ringan & Genteng Metal SNI',
  meta: [
    { 
      name: 'description', 
      content: locale.value === 'en'
        ? 'Official catalog and complete technical specifications for lightweight steel, metal tiles, truss, spandek, hollow ceiling, and doors by PT Kencana Maju Bersama.'
        : 'Katalog resmi dan spesifikasi teknis lengkap produk baja ringan, genteng metal, rangka atap truss, spandek, plafon hollow, dan pintu PT Kencana Maju Bersama.' 
    },
    { 
      property: 'og:title', 
      content: locale.value === 'en'
        ? 'Product Catalog KENCANA - Lightweight Steel Expert'
        : 'Katalog Produk KENCANA - Ahlinya Baja Ringan SNI' 
    },
    { 
      property: 'og:description', 
      content: locale.value === 'en'
        ? 'View and download the official Kencana Indonesia product catalog with interactive flipbook experience.'
        : 'Lihat dan unduh katalog resmi produk Kencana Indonesia dengan efek buka buku interaktif.' 
    },
    { property: 'og:image', content: '/images/kencana-logo.png' }
  ]
}))

// STATE VARIABLES
const pdfUrl = '/docs/KATALOG KENCANA 2026.pdf'
const totalPages = ref(61)
const currentPage = ref(1)
const pageInput = ref(1)
const zoomScale = ref(1.0)
const rotation = ref(0)
const viewMode = ref<'spread' | 'single'>('spread')
const isLoading = ref(false)
const progressText = ref('')
const renderError = ref<string | null>(null)

// Direct static WebP catalog page resolver (instant 0ms load)
const getPageUrl = (p: number) => `/katalog/page-${p}.webp`

// UI State
const isSidebarOpen = ref(false)
const sidebarTab = ref<'toc' | 'thumbs'>('toc')
const isSoundEnabled = ref(true)
const isFullscreen = ref(false)
const isShareModalOpen = ref(false)
const copiedLink = ref(false)

// Key to force re-mount the flipbook DOM when switching back to spread mode
const flipbookKey = ref(0)

// Refs
const viewerContainerRef = ref<HTMLElement | null>(null)
const canvasViewportRef = ref<HTMLElement | null>(null)
const bookContainerRef = ref<HTMLElement | null>(null)

// PageFlip instance
let pageFlipInstance: any = null

// MODE 1 HALAMAN: ukuran halaman mengikuti layar.
// 11.5rem = header + bar bawah + padding + keterangan halaman (dengan cadangan safe-area).
// Zoom mengalikan lebar, sehingga area baca bisa di-scroll saat diperbesar.
const singleStyle = computed(() => ({
  width: `calc(min(100%, (100dvh - 11.5rem) / 1.414) * ${zoomScale.value})`,
  transform: `rotate(${rotation.value}deg)`,
  transformOrigin: 'center center'
}))

// SHARE
const shareUrl = computed(() => (process.client ? window.location.href : ''))
const whatsappHref = computed(
  () => `https://wa.me/?text=${encodeURIComponent('Katalog Resmi PT Kencana Maju Bersama - Ahlinya Baja Ringan: ' + shareUrl.value)}`
)

// TABLE OF CONTENTS (Derived from unified 61-page catalog index)
const tableOfContents = computed(() =>
  CATALOG_PAGES.filter(item => item.isTocItem).map(item => ({
    page: item.page,
    title: locale.value === 'en' ? item.titleEn : item.titleId
  }))
)

// CATALOG FULL-TEXT SEARCH
const { searchQuery, searchResults, popularTags, clearSearch } = useCatalogSearch()
const searchBoxRef = ref<HTMLElement | null>(null)
const searchInputRef = ref<HTMLInputElement | null>(null)
const mobileSearchInputRef = ref<HTMLInputElement | null>(null)
const isSearchDropdownOpen = ref(false)
const isMobileSearchOpen = ref(false)
const highlightedResultIndex = ref(0)
const activeMatchIndex = ref(0)
let autoJumpTimer: ReturnType<typeof setTimeout> | null = null

const isPageVisible = (targetPage: number) => {
  if (viewMode.value === 'single') return currentPage.value === targetPage
  if (targetPage === 1) return currentPage.value === 1
  if (currentPage.value === targetPage) return true
  return currentPage.value % 2 === 0 && currentPage.value + 1 === targetPage
}

const openSearchDropdown = () => {
  isSearchDropdownOpen.value = true
}

const toggleMobileSearch = () => {
  isMobileSearchOpen.value = !isMobileSearchOpen.value
  if (isMobileSearchOpen.value) {
    nextTick(() => mobileSearchInputRef.value?.focus())
  }
}

const selectSearchResult = (item: CatalogSearchResult, idx = 0) => {
  if (autoJumpTimer) {
    clearTimeout(autoJumpTimer)
    autoJumpTimer = null
  }
  activeMatchIndex.value = idx
  highlightedResultIndex.value = idx
  isSearchDropdownOpen.value = false
  isMobileSearchOpen.value = false
  goToPage(item.page)
}

const applyQuickTag = (tag: string) => {
  searchQuery.value = tag
  highlightedResultIndex.value = 0
  activeMatchIndex.value = 0
  if (searchResults.value.length > 0) {
    selectSearchResult(searchResults.value[0], 0)
  }
}

const handleClearSearch = () => {
  if (autoJumpTimer) {
    clearTimeout(autoJumpTimer)
    autoJumpTimer = null
  }
  clearSearch()
  highlightedResultIndex.value = 0
  activeMatchIndex.value = 0
}

const nextSearchMatch = () => {
  if (searchResults.value.length <= 1) return
  const nextIdx = (activeMatchIndex.value + 1) % searchResults.value.length
  activeMatchIndex.value = nextIdx
  highlightedResultIndex.value = nextIdx
  goToPage(searchResults.value[nextIdx].page)
}

const prevSearchMatch = () => {
  if (searchResults.value.length <= 1) return
  const prevIdx = (activeMatchIndex.value - 1 + searchResults.value.length) % searchResults.value.length
  activeMatchIndex.value = prevIdx
  highlightedResultIndex.value = prevIdx
  goToPage(searchResults.value[prevIdx].page)
}

const reopenSearchList = () => {
  if (typeof window !== 'undefined' && window.innerWidth < 640) {
    isMobileSearchOpen.value = true
    nextTick(() => mobileSearchInputRef.value?.focus())
  } else {
    isSearchDropdownOpen.value = true
    nextTick(() => searchInputRef.value?.focus())
  }
}

const handleSearchKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    e.preventDefault()
    if (isSearchDropdownOpen.value) {
      isSearchDropdownOpen.value = false
    } else if (isMobileSearchOpen.value) {
      isMobileSearchOpen.value = false
    } else {
      handleClearSearch()
    }
    ;(e.target as HTMLElement)?.blur()
    return
  }

  if (searchResults.value.length === 0) return

  if (e.key === 'ArrowDown') {
    e.preventDefault()
    isSearchDropdownOpen.value = true
    highlightedResultIndex.value = (highlightedResultIndex.value + 1) % searchResults.value.length
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    isSearchDropdownOpen.value = true
    highlightedResultIndex.value =
      (highlightedResultIndex.value - 1 + searchResults.value.length) % searchResults.value.length
  } else if (e.key === 'Enter') {
    e.preventDefault()
    const target = searchResults.value[highlightedResultIndex.value] || searchResults.value[0]
    if (target) {
      selectSearchResult(target, highlightedResultIndex.value)
    }
  }
}

const handleDocumentClick = (e: MouseEvent) => {
  if (searchBoxRef.value && !searchBoxRef.value.contains(e.target as Node)) {
    isSearchDropdownOpen.value = false
  }
}

watch(searchQuery, (newVal) => {
  if (autoJumpTimer) {
    clearTimeout(autoJumpTimer)
    autoJumpTimer = null
  }
  highlightedResultIndex.value = 0
  activeMatchIndex.value = 0

  const trimmed = newVal.trim()
  if (trimmed.length >= 2 && searchResults.value.length > 0) {
    autoJumpTimer = setTimeout(() => {
      const topMatch = searchResults.value[0]
      if (topMatch && !isPageVisible(topMatch.page)) {
        goToPage(topMatch.page)
      }
    }, 420)
  }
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

// INITIALIZE STPAGEFLIP (3D Realistic Book Flip Engine)
const initPageFlip = async () => {
  if (!process.client || !bookContainerRef.value) return
  try {
    const pageFlipModule = await import('page-flip')
    const PageFlipConstructor = (pageFlipModule as any).default?.PageFlip || (pageFlipModule as any).PageFlip
    if (!PageFlipConstructor) return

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

    if (bookContainerRef.value) {
      bookContainerRef.value.style.width = `${pageWidth * 2}px`
      bookContainerRef.value.style.height = `${pageHeight}px`
    }

    if (pageFlipInstance) {
      try { pageFlipInstance.destroy() } catch {}
      pageFlipInstance = null
      await nextTick()
    }

    // Re-query page elements after DOM has settled
    const pageElements = bookContainerRef.value?.querySelectorAll('.book-page')
    if (!pageElements || pageElements.length === 0) return

    pageFlipInstance = new PageFlipConstructor(bookContainerRef.value, {
      width: pageWidth,
      height: pageHeight,
      size: 'fixed',
      minWidth: 200,
      maxWidth: 900,
      minHeight: 300,
      maxHeight: 1250,
      drawShadow: true,
      flippingTime: 700,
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

    // Listen to 3D flip events
    pageFlipInstance.on('flip', (e: any) => {
      currentPage.value = e.data + 1
      pageInput.value = currentPage.value
      playPaperSound()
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

  // Halaman baru: kembali ke posisi atas-kiri saat sedang diperbesar (mode 1 halaman)
  if (viewMode.value === 'single' && canvasViewportRef.value) {
    canvasViewportRef.value.scrollTo({ top: 0, left: 0 })
  }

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
    viewMode.value = mode
    flipbookKey.value++
    await nextTick()
    await new Promise(r => setTimeout(r, 60))
    await initPageFlip()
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
  if (!process.client) return
  try {
    await navigator.clipboard.writeText(shareUrl.value)
  } catch {
    // Fallback untuk browser yang menolak Clipboard API
    const el = document.createElement('textarea')
    el.value = shareUrl.value
    el.style.position = 'fixed'
    el.style.opacity = '0'
    document.body.appendChild(el)
    el.select()
    try { document.execCommand('copy') } catch {}
    document.body.removeChild(el)
  }
  copiedLink.value = true
  setTimeout(() => { copiedLink.value = false }, 2500)
}

// SWIPE (mobile, mode 1 halaman): geser kiri = berikutnya, geser kanan = sebelumnya.
// Dinonaktifkan saat diperbesar supaya tidak bentrok dengan menggeser halaman.
let touchStartX = 0
let touchStartY = 0

const onTouchStart = (e: TouchEvent) => {
  if (viewMode.value !== 'single' || zoomScale.value > 1.001 || e.touches.length !== 1) return
  touchStartX = e.touches[0].clientX
  touchStartY = e.touches[0].clientY
}

const onTouchEnd = (e: TouchEvent) => {
  if (viewMode.value !== 'single' || zoomScale.value > 1.001 || e.changedTouches.length !== 1) return
  const dx = e.changedTouches[0].clientX - touchStartX
  const dy = e.changedTouches[0].clientY - touchStartY
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    if (dx < 0) nextPage()
    else prevPage()
  }
}

// KEYBOARD SHORTCUTS
const focusCatalogSearch = () => {
  if (typeof window !== 'undefined' && window.innerWidth < 640) {
    isMobileSearchOpen.value = true
    nextTick(() => mobileSearchInputRef.value?.focus())
  } else {
    isSearchDropdownOpen.value = true
    nextTick(() => searchInputRef.value?.focus())
  }
}

const handleGlobalKeyDown = (e: KeyboardEvent) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    focusCatalogSearch()
  }
}

const handleKeyDown = (e: KeyboardEvent) => {
  if (e.target instanceof HTMLInputElement) return
  if (e.key === '/') {
    e.preventDefault()
    focusCatalogSearch()
    return
  }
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

const handleResize = () => {
  // Layar mengecil ke ukuran HP: pindah ke mode 1 halaman (dan bersihkan instance PageFlip)
  if (window.innerWidth < 768 && viewMode.value === 'spread') {
    setViewMode('single')
  }
}

const applyInitialTargetPage = (targetPage: number) => {
  const clamped = Math.min(Math.max(1, targetPage), totalPages.value)
  currentPage.value = clamped
  pageInput.value = clamped
  if (viewMode.value === 'spread' && pageFlipInstance && clamped > 1) {
    try {
      pageFlipInstance.turnToPage(clamped - 1)
    } catch {}
  }
}

onMounted(async () => {
  if (window.innerWidth < 768) {
    viewMode.value = 'single'
  } else {
    viewMode.value = 'spread'
    await nextTick()
    await initPageFlip()
  }

  // Support deep linking via ?q=keyword or ?page=N
  const initialQuery = typeof route.query.q === 'string' ? route.query.q.trim() : ''
  const initialPage = Number(route.query.page)
  if (initialQuery) {
    searchQuery.value = initialQuery
    await nextTick()
    if (searchResults.value.length > 0) {
      applyInitialTargetPage(searchResults.value[0].page)
    }
  } else if (!Number.isNaN(initialPage) && initialPage >= 1 && initialPage <= totalPages.value) {
    applyInitialTargetPage(initialPage)
  }

  window.addEventListener('resize', handleResize)
  window.addEventListener('keydown', handleGlobalKeyDown)
  document.addEventListener('click', handleDocumentClick)
})

onUnmounted(() => {
  if (autoJumpTimer) {
    clearTimeout(autoJumpTimer)
    autoJumpTimer = null
  }
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('keydown', handleGlobalKeyDown)
  document.removeEventListener('click', handleDocumentClick)
  if (pageFlipInstance) {
    try { pageFlipInstance.destroy() } catch {}
    pageFlipInstance = null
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

/* Prevent 62 pages from stacking vertically before PageFlip mounts */
.flip-book:not(.stf__parent) {
  position: relative;
  overflow: hidden;
  max-height: 80vh;
}
.flip-book:not(.stf__parent) .book-page:not(:first-child) {
  display: none !important;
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
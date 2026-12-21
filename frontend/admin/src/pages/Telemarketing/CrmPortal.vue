<template>
  <div class="p-4 md:p-6 space-y-5 bg-slate-50 min-h-screen">
    <!-- New Lead Toast Notification -->
    <div
      v-if="newLeadToast"
      class="fixed bottom-5 right-5 z-50 bg-slate-900 text-white rounded-xl shadow-lg border border-slate-700 px-4 py-3 flex items-center gap-3 max-w-sm animate-bounce"
      style="animation-iteration-count: 2;"
    >
      <div class="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0 animate-pulse"></div>
      <div class="text-xs flex-1 min-w-0">
        <div class="font-bold text-emerald-300">Lead Baru Masuk! ({{ newLeadToast.count }})</div>
        <div class="text-slate-200 truncate mt-0.5">{{ newLeadToast.name }} · {{ newLeadToast.source }}</div>
      </div>
      <button
        @click="activeTab = '/leads'; newLeadToast = null"
        class="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold shrink-0"
      >
        Lihat
      </button>
      <button
        @click="newLeadToast = null"
        class="text-slate-400 hover:text-white text-xs px-1"
        title="Tutup"
      >
        ✕
      </button>
    </div>

    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl md:text-2xl font-bold text-slate-800 flex items-center gap-2">
          <component :is="pageIcon" class="w-6 h-6 text-blue-700" />
          {{ pageTitle }}
        </h1>
        <p class="text-xs text-slate-500 mt-0.5">{{ pageSubtitle }}</p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          @click="openAddLeadModal"
          class="px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1.5"
        >
          + Tambah Lead
        </button>
        <button
          @click="loadData"
          :disabled="loading"
          class="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 disabled:opacity-50"
        >
          <Loader2 v-if="loading" class="w-3.5 h-3.5 animate-spin text-blue-600" />
          <RefreshCw v-else class="w-3.5 h-3.5" />
          {{ loading ? 'Memuat...' : 'Muat Ulang' }}
        </button>
        <button
          v-if="crmPath !== '/import' && crmPath !== '/regions'"
          type="button"
          @click="exportCurrentPageExcel"
          class="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 flex items-center gap-1.5"
        >
          <Download class="w-3.5 h-3.5" />
          Ekspor Excel
        </button>
      </div>
    </div>

    <!-- Navigation Tabs -->
    <div class="bg-white rounded-xl p-1.5 shadow-sm border border-slate-100 flex flex-wrap items-center justify-between gap-2">
      <div class="flex flex-wrap items-center gap-1">
        <button
          v-for="tab in MAIN_TABS"
          :key="tab.path"
          @click="activeTab = tab.path"
          :class="[
            'px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors',
            activeTab === tab.path
              ? 'bg-blue-700 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
          ]"
        >
          <component :is="tab.icon" class="w-3.5 h-3.5" />
          {{ tab.label }}
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-1 border-t sm:border-t-0 sm:border-l border-slate-200 pt-1.5 sm:pt-0 sm:pl-2">
        <button
          v-for="tab in UTILITY_TABS"
          :key="tab.path"
          @click="activeTab = tab.path"
          :class="[
            'px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors',
            activeTab === tab.path
              ? 'bg-slate-800 text-white shadow-sm'
              : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800',
          ]"
        >
          <component :is="tab.icon" class="w-3.5 h-3.5" />
          {{ tab.label }}
        </button>
      </div>
    </div>

    <!-- PIC Follow-up Notification Banner (3-Month Cycle) -->
    <div
      v-if="myDueFollowUps.length > 0"
      class="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2"
    >
      <div class="flex items-center gap-2">
        <span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-500 text-white font-bold text-[11px]">!</span>
        <span>
          <strong>Pengingat Follow-Up (Siklus 3 Bulan):</strong> Anda memiliki
          <strong>{{ myDueFollowUps.length }} lead</strong> yang perlu di-follow up hari ini / terlambat.
        </span>
      </div>
      <button
        v-if="crmPath !== '/'"
        @click="activeTab = '/'"
        class="px-3 py-1 rounded-lg bg-amber-600 text-white font-medium hover:bg-amber-700"
      >
        Lihat Antrean Harian
      </button>
    </div>

    <!-- Error Banner -->
    <div v-if="errorMsg" class="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs">
      {{ errorMsg }}
    </div>

    <!-- 0. LEMBAR REGION (customer lama per cabang, terpisah dari lead) -->
    <RegionSheet v-if="crmPath === '/regions'" />

    <!-- Loading Skeleton -->
    <div
      v-else-if="loading && !hasCurrentData"
      class="bg-white rounded-xl p-8 shadow-sm border border-slate-100 text-center text-xs text-slate-400"
    >
      Memuat data CRM...
    </div>

    <!-- 1. ANTREAN TELEMARKETING -->
    <template v-else-if="crmPath === '/' && queueData">
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-slate-600">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Call Hari Ini</div>
          <div class="text-xl font-bold text-slate-900 mt-1">
            {{ queueData.summary.callsToday }}
            <span class="text-xs font-normal text-slate-400">/ {{ queueData.summary.dailyCallTarget }}</span>
          </div>
        </div>
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-green-600">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Order Hari Ini</div>
          <div class="text-xl font-bold text-green-700 mt-1">{{ queueData.summary.ordersToday }}</div>
        </div>
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-red-500">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Terlambat</div>
          <div class="text-xl font-bold text-red-700 mt-1">{{ queueData.terlambat.length }}</div>
        </div>
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-blue-600">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Hari Ini &amp; Terjadwal</div>
          <div class="text-xl font-bold text-blue-700 mt-1">
            {{ queueData.hariIni.length + queueData.terjadwal.length }}
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl p-4 md:p-5 shadow-sm border border-slate-100 space-y-4">
        <!-- Timeless Underline Schedule Tabs -->
        <div class="flex flex-wrap items-center gap-5 border-b border-slate-200 -mx-4 md:-mx-5 px-4 md:px-5">
          <button
            v-for="tab in [
              { key: 'all', label: 'Semua', count: allQueueItems.length },
              { key: 'terlambat', label: 'Terlambat', count: queueData.terlambat.length },
              { key: 'hariIni', label: 'Hari Ini', count: queueData.hariIni.length },
              { key: 'terjadwal', label: 'Sudah Dijadwalkan', count: queueData.terjadwal.length },
            ]"
            :key="tab.key"
            @click="queueBucketFilter = tab.key as any"
            :class="[
              'pb-2.5 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 -mb-px',
              queueBucketFilter === tab.key
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-800',
            ]"
          >
            <span>{{ tab.label }}</span>
            <span
              :class="[
                'text-[10px] px-1.5 py-0.5 rounded-full font-semibold',
                queueBucketFilter === tab.key ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500',
              ]"
            >{{ tab.count }}</span>
          </button>
        </div>

        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div class="flex items-center gap-2 shrink-0">
            <h2 class="text-sm font-bold text-slate-800 whitespace-nowrap">Antrean Follow-Up</h2>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 whitespace-nowrap">
              {{ filteredQueueItems.length === allQueueItems.length ? `Total: ${allQueueItems.length} Lead` : `${filteredQueueItems.length} dari ${allQueueItems.length} Lead` }}
            </span>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 text-xs">
            <input
              v-model="queueSearch"
              type="text"
              placeholder="Cari nama / HP / kode..."
              class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 w-40 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              v-model="queueBucketFilter"
              class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700"
            >
              <option value="all">Semua Jadwal</option>
              <option value="terlambat">Terlambat ({{ queueData.terlambat.length }})</option>
              <option value="hariIni">Hari Ini ({{ queueData.hariIni.length }})</option>
              <option value="terjadwal">Terjadwal ({{ queueData.terjadwal.length }})</option>
            </select>
            <select
              v-model="queueYearFilter"
              class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700"
            >
              <option value="all">Semua Tahun</option>
              <option v-for="yr in queueYears" :key="yr" :value="yr">{{ yr }}</option>
            </select>
            <select
              v-model="queueSourceFilter"
              class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700"
            >
              <option value="all">Semua Source</option>
              <optgroup v-for="grp in groupedLeadSources" :key="grp.label" :label="grp.label">
                <option v-for="src in grp.items" :key="src" :value="src">{{ src }}</option>
              </optgroup>
            </select>
            <select
              v-model="queueStatusFilter"
              class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700"
            >
              <option value="all">Semua Status</option>
              <option v-for="opt in STATUS_OPTIONS" :key="opt" :value="opt">{{ opt }}</option>
            </select>
            <select
              v-model="queuePicFilter"
              class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700"
            >
              <option value="all">Semua PIC</option>
              <option v-for="pic in queuePics" :key="pic" :value="pic">{{ pic }}</option>
            </select>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse min-w-[820px]">
            <thead>
              <tr class="bg-slate-50 text-slate-600 border-b border-slate-200">
                <th class="p-2.5">Jadwal</th>
                <th class="p-2.5">Lead</th>
                <th class="p-2.5">No. HP</th>
                <th class="p-2.5">Kebutuhan</th>
                <th class="p-2.5">Source</th>
                <th class="p-2.5">PIC</th>
                <th class="p-2.5">Status</th>
                <th class="p-2.5">Order</th>
                <th class="p-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="filteredQueueItems.length === 0">
                <td colspan="9" class="text-center py-8 text-slate-400">Tidak ada lead yang sesuai filter.</td>
              </tr>
              <tr v-for="l in paginatedQueueItems" :key="l.id" class="border-b border-slate-100 hover:bg-slate-50">
                <td class="p-2.5">
                  <span :class="['px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap', l._bucketBadge]">
                    {{ l._bucketLabel }}<template v-if="l.next_follow_up_at"> · {{ formatShortDate(l.next_follow_up_at) }}</template>
                  </span>
                </td>
                <td class="p-2.5">
                  <div class="font-semibold text-slate-800">{{ l.name }}</div>
                  <div class="font-mono text-[10px] text-slate-400 mt-0.5">{{ l.leadCode }}</div>
                </td>
                <td class="p-2.5 text-slate-700">{{ l.phoneNormalized || '-' }}</td>
                <td
                  class="p-2.5 text-slate-600 max-w-[200px] truncate cursor-pointer hover:text-blue-600 hover:underline"
                  :title="l.need ? `${l.need} (Klik untuk lihat detail)` : ''"
                  @click="l.need && openDetailModal(l)"
                >{{ l.need || '-' }}</td>
                <td class="p-2.5 text-slate-600">{{ l.source?.name || '-' }}</td>
                <td class="p-2.5">
                  <button
                    v-if="l.pic?.name"
                    @click="unclaimLead(l)"
                    :disabled="updatingLeadId === l.id"
                    title="Klik untuk membatalkan ambil lead"
                    :class="['inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap cursor-pointer hover:opacity-80 disabled:opacity-50', picBadgeClass(l.pic.name)]"
                  >
                    {{ l.pic.name }}
                  </button>
                  <button
                    v-else
                    @click="claimLead(l)"
                    :disabled="updatingLeadId === l.id"
                    class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-600 hover:text-white transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    {{ updatingLeadId === l.id ? 'Mengambil...' : 'Ambil Lead' }}
                  </button>
                </td>
                <td class="p-2.5">
                  <select
                    :value="normalizeStatusForSelect(l)"
                    @change="updateLeadStatus(l, ($event.target as HTMLSelectElement).value)"
                    :disabled="updatingLeadId === l.id"
                    :class="['px-2 py-1 rounded-lg text-[11px] font-semibold border border-transparent cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50', statusBadge(l.status, l.isFinished)]"
                  >
                    <option v-for="opt in STATUS_OPTIONS" :key="opt" :value="opt" class="bg-white text-slate-800">
                      {{ opt }}
                    </option>
                  </select>
                </td>
                <td class="p-2.5 font-medium text-slate-700">{{ l.orderCount }}x</td>
                <td class="p-2.5 text-right">
                  <div class="inline-flex items-center gap-1.5">
                    <button
                      @click="openCallModal(l)"
                      title="Call"
                      aria-label="Call"
                      class="p-1.5 rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100"
                    >
                      <Phone class="w-4 h-4" />
                    </button>
                    <button
                      @click="openDetailModal(l)"
                      title="Detail"
                      aria-label="Detail"
                      class="p-1.5 rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200"
                    >
                      <Eye class="w-4 h-4" />
                    </button>
                    <button
                      @click="deleteLeadItem(l)"
                      title="Hapus"
                      aria-label="Hapus"
                      class="p-1.5 rounded-md bg-red-50 text-red-700 hover:bg-red-100"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tabel Lead Digital Marketing -->
      <div class="bg-white rounded-xl p-4 md:p-5 shadow-sm border border-slate-100 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-sm font-bold text-slate-800">Daftar Lead Digital Marketing</h2>
          <span class="text-xs text-slate-500">{{ dmLeads.length }} Lead</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse min-w-[820px]">
            <thead>
              <tr class="bg-slate-50 text-slate-600 border-b border-slate-200">
                <th class="p-2.5">Lead</th>
                <th class="p-2.5">Tanggal</th>
                <th class="p-2.5">No. HP</th>
                <th class="p-2.5">Lokasi</th>
                <th class="p-2.5">Kebutuhan</th>
                <th class="p-2.5">Source</th>
                <th class="p-2.5">PIC</th>
                <th class="p-2.5">Status</th>
                <th class="p-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!paginatedDmLeads.length">
                <td colspan="9" class="text-center py-8 text-slate-400">Belum ada data lead Digital Marketing.</td>
              </tr>
              <tr v-for="l in paginatedDmLeads" :key="l.id" class="border-b border-slate-100 hover:bg-slate-50">
                <td class="p-2.5">
                  <div class="font-semibold text-slate-800">{{ l.name }}</div>
                  <div class="font-mono text-[10px] text-slate-400 mt-0.5">{{ l.leadCode }}</div>
                </td>
                <td class="p-2.5 text-slate-500 whitespace-nowrap">
                  {{ (l.createdAt || l.created_at) ? new Date(l.createdAt || l.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-' }}
                </td>
                <td class="p-2.5 text-slate-700">
                  <span v-if="l.phoneNormalized">{{ l.phoneNormalized }}</span>
                  <span v-else class="inline-block px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-medium whitespace-nowrap">Perlu dilengkapi</span>
                </td>
                <td class="p-2.5 text-slate-600 max-w-[160px] truncate" :title="l.location || ''">{{ l.location || '-' }}</td>
                <td
                  class="p-2.5 text-slate-600 max-w-[200px] truncate cursor-pointer hover:text-blue-600 hover:underline"
                  :title="l.need ? `${l.need} (Klik untuk lihat detail)` : ''"
                  @click="l.need && openDetailModal(l)"
                >{{ l.need || '-' }}</td>
                <td class="p-2.5 text-slate-600">{{ l.source?.name || '-' }}</td>
                <td class="p-2.5">
                  <span v-if="l.pic?.name" :class="['inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap', picBadgeClass(l.pic.name)]">
                    {{ l.pic.name }}
                  </span>
                  <button
                    v-else
                    @click="claimLead(l)"
                    :disabled="updatingLeadId === l.id"
                    class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-600 hover:text-white transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    {{ updatingLeadId === l.id ? 'Mengambil...' : 'Ambil Lead' }}
                  </button>
                </td>
                <td class="p-2.5">
                  <span :class="['px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap', statusBadge(l.status, l.isFinished)]">
                    {{ normalizeStatusForSelect(l) }}
                  </span>
                </td>
                <td class="p-2.5 text-right whitespace-nowrap">
                  <button
                    @click="openDetailModal(l)"
                    class="px-2 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 text-[11px]"
                  >
                    Detail
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="dmLeads.length > LEAD_PAGE_SIZE" class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <div>
            Halaman <span class="font-semibold text-slate-700">{{ dmPage }}</span> dari
            <span class="font-semibold text-slate-700">{{ dmTotalPages }}</span>
            ({{ (dmPage - 1) * LEAD_PAGE_SIZE + 1 }}–{{ Math.min(dmPage * LEAD_PAGE_SIZE, dmLeads.length) }} dari {{ dmLeads.length }})
          </div>
          <div class="flex items-center gap-1.5">
            <button
              @click="dmPage = Math.max(1, dmPage - 1)"
              :disabled="dmPage <= 1"
              class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <button
              @click="dmPage = Math.min(dmTotalPages, dmPage + 1)"
              :disabled="dmPage >= dmTotalPages"
              class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

        <div
          v-if="filteredQueueItems.length > 0"
          class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs text-slate-600"
        >
          <div class="flex items-center gap-2">
            <span>
              Menampilkan
              <strong class="text-slate-800">{{ (queuePage - 1) * queuePageSize + 1 }}</strong>
              –
              <strong class="text-slate-800">{{ Math.min(queuePage * queuePageSize, filteredQueueItems.length) }}</strong>
              dari
              <strong class="text-slate-800">{{ filteredQueueItems.length }}</strong>
              Lead
            </span>
            <select
              v-model.number="queuePageSize"
              class="px-2 py-1 rounded border border-slate-200 bg-white text-slate-700 text-xs"
            >
              <option :value="25">25 / hal</option>
              <option :value="50">50 / hal</option>
              <option :value="100">100 / hal</option>
            </select>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              :disabled="queuePage <= 1"
              @click="queuePage--"
              class="px-3 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Sebelumnya
            </button>
            <span class="font-medium text-slate-700">
              Hal {{ queuePage }} / {{ queueTotalPages }}
            </span>
            <button
              type="button"
              :disabled="queuePage >= queueTotalPages"
              @click="queuePage++"
              class="px-3 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl p-5 shadow-sm border border-slate-100 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-bold text-slate-800">Upload File Excel / CSV Leads</h2>
            <p class="text-xs text-slate-500 mt-0.5">
              Pilih file .xlsx, .xls, atau .csv untuk pratinjau dan simpan ke database CRM.
            </p>
          </div>
          <label
            class="px-3.5 py-2 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload class="w-3.5 h-3.5" />
            Pilih File Excel / CSV
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              class="hidden"
              @change="handleImportFile"
            />
          </label>
        </div>

        <div v-if="importFileName" class="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
          <span class="font-medium text-slate-700">File: {{ importFileName }}</span>
          <template v-if="importSheetNames.length > 1">
            <span class="text-slate-400">|</span>
            <label class="flex items-center gap-1.5 text-slate-600">
              Sheet:
              <select
                v-model="importSelectedSheet"
                @change="parseSelectedImportSheet"
                class="px-2 py-1 rounded border border-slate-300 bg-white text-xs"
              >
                <option v-for="s in importSheetNames" :key="s" :value="s">{{ s }}</option>
              </select>
            </label>
          </template>
          <span v-if="importLoading" class="inline-flex items-center gap-1 text-blue-600">
            <Loader2 class="w-3.5 h-3.5 animate-spin" />
            Memproses...
          </span>
        </div>

        <div v-if="importError" class="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {{ importError }}
        </div>
        <div v-if="importSuccess" class="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          {{ importSuccess }}
        </div>

        <div v-if="importPreviewData" class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap gap-2 text-xs">
              <span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                Total: {{ importPreviewData.summary.total }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                Valid: {{ importPreviewData.summary.valid }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 font-medium">
                Duplikat: {{ importPreviewData.summary.duplicates }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-red-100 text-red-700 font-medium">
                Tidak Valid: {{ importPreviewData.summary.invalid }}
              </span>
            </div>
            <button
              type="button"
              @click="commitImport"
              :disabled="importCommitting || importPreviewData.valid.length === 0"
              class="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              <Loader2 v-if="importCommitting" class="w-3.5 h-3.5 animate-spin" />
              {{ importCommitting ? 'Menyimpan...' : `Simpan ${importPreviewData.valid.length} Lead Valid ke Database` }}
            </button>
          </div>

          <div v-if="importPreviewData.valid.length > 0" class="overflow-x-auto border border-slate-200 rounded-lg max-h-72 overflow-y-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0">
                <tr>
                  <th class="px-3 py-2">Baris</th>
                  <th class="px-3 py-2">Nama</th>
                  <th class="px-3 py-2">No. HP</th>
                  <th class="px-3 py-2">Lokasi</th>
                  <th class="px-3 py-2">Source</th>
                  <th class="px-3 py-2">Kebutuhan</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="r in importPreviewData.valid.slice(0, 50)" :key="r.row" class="hover:bg-slate-50">
                  <td class="px-3 py-1.5 text-slate-400">{{ r.row }}</td>
                  <td class="px-3 py-1.5 font-medium text-slate-800">{{ r.name }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.phone }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.location || '-' }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.source || '-' }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.need || '-' }}</td>
                </tr>
              </tbody>
            </table>
            <div v-if="importPreviewData.valid.length > 50" class="px-3 py-2 text-[11px] text-slate-500 bg-slate-50 border-t border-slate-200">
              Menampilkan 50 dari {{ importPreviewData.valid.length }} baris valid.
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- 2. DAFTAR LEAD CRM -->
    <template v-else-if="crmPath === '/leads' && leadsData">
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-slate-600">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Lead</div>
          <div class="text-xl font-bold text-slate-900 mt-1">{{ leadsData.leads.length }}</div>
        </div>
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-amber-500">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Follow Up</div>
          <div class="text-xl font-bold text-amber-700 mt-1">
            {{ leadsData.leads.filter((l: any) => l.status === 'Follow Up' && !l.isFinished).length }}
          </div>
        </div>
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-green-600">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Order / Selesai</div>
          <div class="text-xl font-bold text-green-700 mt-1">
            {{ leadsData.leads.filter((l: any) => l.orderCount > 0 || l.isFinished).length }}
          </div>
        </div>
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-blue-600">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Order</div>
          <div class="text-xl font-bold text-blue-700 mt-1">
            {{ leadsData.leads.reduce((s: number, l: any) => s + (l.orderCount || 0), 0) }}
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl p-4 md:p-5 shadow-sm border border-slate-100 space-y-3">
        <!-- Timeless Underline Quick Views -->
        <div class="flex flex-wrap items-center gap-5 border-b border-slate-200 -mx-4 md:-mx-5 px-4 md:px-5">
          <button
            v-for="view in [
              { key: 'ALL', label: 'Semua', count: leadViewCounts.all },
              { key: 'UNCLAIMED', label: 'Belum Diambil', count: leadViewCounts.unclaimed },
              { key: 'READY', label: 'Siap Dihubungi', count: leadViewCounts.ready },
              { key: 'INCOMPLETE', label: 'Perlu Dilengkapi', count: leadViewCounts.incomplete },
            ]"
            :key="view.key"
            @click="leadQuickView = view.key as any"
            :class="[
              'pb-2.5 text-xs font-medium border-b-2 transition-colors flex items-center gap-1.5 -mb-px',
              leadQuickView === view.key
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-800',
            ]"
          >
            <span>{{ view.label }}</span>
            <span
              :class="[
                'text-[10px] px-1.5 py-0.5 rounded-full font-semibold',
                leadQuickView === view.key ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500',
              ]"
            >{{ view.count }}</span>
          </button>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="text-xs text-slate-500">
            Menampilkan <span class="font-semibold text-slate-700">{{ filteredLeads.length }}</span> dari
            <span class="font-semibold text-slate-700">{{ leadsData.leads.length }}</span> lead
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <input
              v-model="leadSearch"
              type="search"
              placeholder="Cari kode / nama / HP / lokasi..."
              class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 w-52 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              v-model="leadLocationFilter"
              class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700"
            >
              <option value="ALL">Semua Kota / Region</option>
              <option v-for="loc in leadLocations" :key="loc" :value="loc">{{ loc }}</option>
            </select>
            <select
              v-model="leadSourceFilter"
              class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700"
            >
              <option value="ALL">Semua Source</option>
              <optgroup v-for="grp in groupedLeadSources" :key="grp.label" :label="grp.label">
                <option v-for="src in grp.items" :key="src" :value="src">{{ src }}</option>
              </optgroup>
            </select>
            <select
              v-model="leadPicFilter"
              class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700"
            >
              <option value="ALL">Semua PIC</option>
              <option v-for="pic in leadPics" :key="pic" :value="pic">{{ pic }}</option>
            </select>
            <select v-model="leadStatusFilter" class="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg">
              <option value="ALL">Semua Status</option>
              <option v-for="opt in STATUS_OPTIONS" :key="opt" :value="opt">{{ opt }}</option>
            </select>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse min-w-[960px]">
            <thead>
              <tr class="bg-slate-50 text-slate-600 border-b border-slate-200">
                <th class="p-2.5">Lead</th>
                <th class="p-2.5">Tanggal</th>
                <th class="p-2.5">No. HP</th>
                <th class="p-2.5">Lokasi</th>
                <th class="p-2.5">Kebutuhan</th>
                <th class="p-2.5">Source</th>
                <th class="p-2.5">PIC</th>
                <th class="p-2.5">Status</th>
                <th class="p-2.5">Order</th>
                <th class="p-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!filteredLeads.length">
                <td colspan="10" class="text-center py-8 text-slate-400">Tidak ada data lead yang cocok.</td>
              </tr>
              <tr v-for="l in paginatedLeads" :key="l.id" class="border-b border-slate-100 hover:bg-slate-50">
                <td class="p-2.5">
                  <div class="font-semibold text-slate-800">{{ l.name }}</div>
                  <div class="font-mono text-[10px] text-slate-400 mt-0.5">{{ l.leadCode }}</div>
                </td>
                <td class="p-2.5 text-slate-500 whitespace-nowrap">{{ (l.createdAt || l.created_at) ? new Date(l.createdAt || l.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-' }}</td>
                <td class="p-2.5 text-slate-700">
                  <span v-if="l.phoneNormalized">{{ l.phoneNormalized }}</span>
                  <span v-else class="inline-block px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-medium whitespace-nowrap">Perlu dilengkapi</span>
                </td>
                <td class="p-2.5 text-slate-600 max-w-[160px] truncate" :title="l.location || ''">{{ l.location || '-' }}</td>
                <td
                  class="p-2.5 text-slate-600 max-w-[200px] truncate cursor-pointer hover:text-blue-600 hover:underline"
                  :title="l.need ? `${l.need} (Klik untuk lihat detail)` : ''"
                  @click="l.need && openDetailModal(l)"
                >{{ l.need || '-' }}</td>
                <td class="p-2.5 text-slate-600">{{ l.source?.name || '-' }}</td>
                <td class="p-2.5">
                  <button
                    v-if="l.pic?.name"
                    @click="unclaimLead(l)"
                    :disabled="updatingLeadId === l.id"
                    title="Klik untuk membatalkan ambil lead"
                    :class="['inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap cursor-pointer hover:opacity-80 disabled:opacity-50', picBadgeClass(l.pic.name)]"
                  >
                    {{ l.pic.name }}
                  </button>
                  <button
                    v-else
                    @click="claimLead(l)"
                    :disabled="updatingLeadId === l.id"
                    class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-600 hover:text-white transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    {{ updatingLeadId === l.id ? 'Mengambil...' : 'Ambil Lead' }}
                  </button>
                </td>
                <td class="p-2.5">
                  <select
                    :value="normalizeStatusForSelect(l)"
                    @change="updateLeadStatus(l, ($event.target as HTMLSelectElement).value)"
                    :disabled="updatingLeadId === l.id"
                    :class="['px-2 py-1 rounded-lg text-[11px] font-semibold border border-transparent cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50', statusBadge(l.status, l.isFinished)]"
                  >
                    <option v-for="opt in STATUS_OPTIONS" :key="opt" :value="opt" class="bg-white text-slate-800">
                      {{ opt }}
                    </option>
                  </select>
                </td>
                <td class="p-2.5 font-medium text-slate-700">{{ l.orderCount }}x</td>
                <td class="p-2.5 text-right">
                  <div class="inline-flex items-center gap-1.5">
                    <button
                      @click="openCallModal(l)"
                      title="Call"
                      aria-label="Call"
                      class="p-1.5 rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100"
                    >
                      <Phone class="w-4 h-4" />
                    </button>
                    <button
                      @click="openDetailModal(l)"
                      title="Detail"
                      aria-label="Detail"
                      class="p-1.5 rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200"
                    >
                      <Eye class="w-4 h-4" />
                    </button>
                    <button
                      @click="deleteLeadItem(l)"
                      title="Hapus"
                      aria-label="Hapus"
                      class="p-1.5 rounded-md bg-red-50 text-red-700 hover:bg-red-100"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tabel Lead Digital Marketing -->
      <div class="bg-white rounded-xl p-4 md:p-5 shadow-sm border border-slate-100 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-sm font-bold text-slate-800">Daftar Lead Digital Marketing</h2>
          <span class="text-xs text-slate-500">{{ dmLeads.length }} Lead</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse min-w-[820px]">
            <thead>
              <tr class="bg-slate-50 text-slate-600 border-b border-slate-200">
                <th class="p-2.5">Lead</th>
                <th class="p-2.5">Tanggal</th>
                <th class="p-2.5">No. HP</th>
                <th class="p-2.5">Lokasi</th>
                <th class="p-2.5">Kebutuhan</th>
                <th class="p-2.5">Source</th>
                <th class="p-2.5">PIC</th>
                <th class="p-2.5">Status</th>
                <th class="p-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!paginatedDmLeads.length">
                <td colspan="9" class="text-center py-8 text-slate-400">Belum ada data lead Digital Marketing.</td>
              </tr>
              <tr v-for="l in paginatedDmLeads" :key="l.id" class="border-b border-slate-100 hover:bg-slate-50">
                <td class="p-2.5">
                  <div class="font-semibold text-slate-800">{{ l.name }}</div>
                  <div class="font-mono text-[10px] text-slate-400 mt-0.5">{{ l.leadCode }}</div>
                </td>
                <td class="p-2.5 text-slate-500 whitespace-nowrap">
                  {{ (l.createdAt || l.created_at) ? new Date(l.createdAt || l.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-' }}
                </td>
                <td class="p-2.5 text-slate-700">
                  <span v-if="l.phoneNormalized">{{ l.phoneNormalized }}</span>
                  <span v-else class="inline-block px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-medium whitespace-nowrap">Perlu dilengkapi</span>
                </td>
                <td class="p-2.5 text-slate-600 max-w-[160px] truncate" :title="l.location || ''">{{ l.location || '-' }}</td>
                <td
                  class="p-2.5 text-slate-600 max-w-[200px] truncate cursor-pointer hover:text-blue-600 hover:underline"
                  :title="l.need ? `${l.need} (Klik untuk lihat detail)` : ''"
                  @click="l.need && openDetailModal(l)"
                >{{ l.need || '-' }}</td>
                <td class="p-2.5 text-slate-600">{{ l.source?.name || '-' }}</td>
                <td class="p-2.5">
                  <span v-if="l.pic?.name" :class="['inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap', picBadgeClass(l.pic.name)]">
                    {{ l.pic.name }}
                  </span>
                  <button
                    v-else
                    @click="claimLead(l)"
                    :disabled="updatingLeadId === l.id"
                    class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-600 hover:text-white transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    {{ updatingLeadId === l.id ? 'Mengambil...' : 'Ambil Lead' }}
                  </button>
                </td>
                <td class="p-2.5">
                  <span :class="['px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap', statusBadge(l.status, l.isFinished)]">
                    {{ normalizeStatusForSelect(l) }}
                  </span>
                </td>
                <td class="p-2.5 text-right whitespace-nowrap">
                  <button
                    @click="openDetailModal(l)"
                    class="px-2 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 text-[11px]"
                  >
                    Detail
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="dmLeads.length > LEAD_PAGE_SIZE" class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <div>
            Halaman <span class="font-semibold text-slate-700">{{ dmPage }}</span> dari
            <span class="font-semibold text-slate-700">{{ dmTotalPages }}</span>
            ({{ (dmPage - 1) * LEAD_PAGE_SIZE + 1 }}–{{ Math.min(dmPage * LEAD_PAGE_SIZE, dmLeads.length) }} dari {{ dmLeads.length }})
          </div>
          <div class="flex items-center gap-1.5">
            <button
              @click="dmPage = Math.max(1, dmPage - 1)"
              :disabled="dmPage <= 1"
              class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <button
              @click="dmPage = Math.min(dmTotalPages, dmPage + 1)"
              :disabled="dmPage >= dmTotalPages"
              class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

        <div
          v-if="filteredQueueItems.length > 0"
          class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs text-slate-600"
        >
          <div class="flex items-center gap-2">
            <span>
              Menampilkan
              <strong class="text-slate-800">{{ (queuePage - 1) * queuePageSize + 1 }}</strong>
              –
              <strong class="text-slate-800">{{ Math.min(queuePage * queuePageSize, filteredQueueItems.length) }}</strong>
              dari
              <strong class="text-slate-800">{{ filteredQueueItems.length }}</strong>
              Lead
            </span>
            <select
              v-model.number="queuePageSize"
              class="px-2 py-1 rounded border border-slate-200 bg-white text-slate-700 text-xs"
            >
              <option :value="25">25 / hal</option>
              <option :value="50">50 / hal</option>
              <option :value="100">100 / hal</option>
            </select>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              :disabled="queuePage <= 1"
              @click="queuePage--"
              class="px-3 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Sebelumnya
            </button>
            <span class="font-medium text-slate-700">
              Hal {{ queuePage }} / {{ queueTotalPages }}
            </span>
            <button
              type="button"
              :disabled="queuePage >= queueTotalPages"
              @click="queuePage++"
              class="px-3 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl p-5 shadow-sm border border-slate-100 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-bold text-slate-800">Upload File Excel / CSV Leads</h2>
            <p class="text-xs text-slate-500 mt-0.5">
              Pilih file .xlsx, .xls, atau .csv untuk pratinjau dan simpan ke database CRM.
            </p>
          </div>
          <label
            class="px-3.5 py-2 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload class="w-3.5 h-3.5" />
            Pilih File Excel / CSV
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              class="hidden"
              @change="handleImportFile"
            />
          </label>
        </div>

        <div v-if="importFileName" class="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
          <span class="font-medium text-slate-700">File: {{ importFileName }}</span>
          <template v-if="importSheetNames.length > 1">
            <span class="text-slate-400">|</span>
            <label class="flex items-center gap-1.5 text-slate-600">
              Sheet:
              <select
                v-model="importSelectedSheet"
                @change="parseSelectedImportSheet"
                class="px-2 py-1 rounded border border-slate-300 bg-white text-xs"
              >
                <option v-for="s in importSheetNames" :key="s" :value="s">{{ s }}</option>
              </select>
            </label>
          </template>
          <span v-if="importLoading" class="inline-flex items-center gap-1 text-blue-600">
            <Loader2 class="w-3.5 h-3.5 animate-spin" />
            Memproses...
          </span>
        </div>

        <div v-if="importError" class="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {{ importError }}
        </div>
        <div v-if="importSuccess" class="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          {{ importSuccess }}
        </div>

        <div v-if="importPreviewData" class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap gap-2 text-xs">
              <span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                Total: {{ importPreviewData.summary.total }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                Valid: {{ importPreviewData.summary.valid }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 font-medium">
                Duplikat: {{ importPreviewData.summary.duplicates }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-red-100 text-red-700 font-medium">
                Tidak Valid: {{ importPreviewData.summary.invalid }}
              </span>
            </div>
            <button
              type="button"
              @click="commitImport"
              :disabled="importCommitting || importPreviewData.valid.length === 0"
              class="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              <Loader2 v-if="importCommitting" class="w-3.5 h-3.5 animate-spin" />
              {{ importCommitting ? 'Menyimpan...' : `Simpan ${importPreviewData.valid.length} Lead Valid ke Database` }}
            </button>
          </div>

          <div v-if="importPreviewData.valid.length > 0" class="overflow-x-auto border border-slate-200 rounded-lg max-h-72 overflow-y-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0">
                <tr>
                  <th class="px-3 py-2">Baris</th>
                  <th class="px-3 py-2">Nama</th>
                  <th class="px-3 py-2">No. HP</th>
                  <th class="px-3 py-2">Lokasi</th>
                  <th class="px-3 py-2">Source</th>
                  <th class="px-3 py-2">Kebutuhan</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="r in importPreviewData.valid.slice(0, 50)" :key="r.row" class="hover:bg-slate-50">
                  <td class="px-3 py-1.5 text-slate-400">{{ r.row }}</td>
                  <td class="px-3 py-1.5 font-medium text-slate-800">{{ r.name }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.phone }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.location || '-' }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.source || '-' }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.need || '-' }}</td>
                </tr>
              </tbody>
            </table>
            <div v-if="importPreviewData.valid.length > 50" class="px-3 py-2 text-[11px] text-slate-500 bg-slate-50 border-t border-slate-200">
              Menampilkan 50 dari {{ importPreviewData.valid.length }} baris valid.
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- 3. DASHBOARD DIGITAL MARKETING -->
    <template v-else-if="crmPath === '/dashboards/digital' && dmData">
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-blue-600">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Lead DM</div>
          <div class="text-xl font-bold text-slate-900 mt-1">
            {{ dmData.bySource.reduce((s: number, x: any) => s + Number(x.totalLeads || 0), 0) }}
          </div>
        </div>
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-emerald-600">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Order</div>
          <div class="text-xl font-bold text-emerald-700 mt-1">
            {{ dmData.bySource.reduce((s: number, x: any) => s + Number(x.totalOrders || 0), 0) }}
          </div>
        </div>
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-amber-500">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Omset</div>
          <div class="text-xl font-bold text-slate-900 mt-1">
            Rp {{ dmData.bySource.reduce((s: number, x: any) => s + Number(x.omset || 0), 0).toLocaleString('id-ID') }}
          </div>
        </div>
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-slate-600">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Channel Aktif</div>
          <div class="text-xl font-bold text-slate-900 mt-1">{{ dmData.bySource.length }}</div>
        </div>
      </div>

      <div class="bg-white rounded-xl p-4 md:p-5 shadow-sm border border-slate-100 space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-bold text-slate-800">Performa per Source Digital Marketing</h2>
          <span class="text-xs text-slate-500">{{ dmData.bySource.length }} Source</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse min-w-[680px]">
            <thead>
              <tr class="bg-slate-50 text-slate-600 border-b border-slate-200">
                <th class="p-2.5">Source</th>
                <th class="p-2.5 text-right">Total Lead</th>
                <th class="p-2.5 text-right">Total Order</th>
                <th class="p-2.5 text-right">Konversi</th>
                <th class="p-2.5 text-right">Omset (Rp)</th>
                <th class="p-2.5 w-40">Kontribusi Omset</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="s in dmData.bySource" :key="s.sourceId" class="border-b border-slate-100 hover:bg-slate-50">
                <td class="p-2.5 font-semibold text-slate-800">{{ s.sourceName }}</td>
                <td class="p-2.5 text-right text-slate-700">{{ s.totalLeads }}</td>
                <td class="p-2.5 text-right font-semibold text-emerald-700">{{ s.totalOrders }}</td>
                <td class="p-2.5 text-right text-slate-600">
                  {{ s.totalLeads > 0 ? ((s.totalOrders / s.totalLeads) * 100).toFixed(1) : '0.0' }}%
                </td>
                <td class="p-2.5 text-right font-semibold text-slate-900">
                  Rp {{ Number(s.omset || 0).toLocaleString('id-ID') }}
                </td>
                <td class="p-2.5">
                  <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      class="h-full bg-blue-600 rounded-full"
                      :style="{ width: `${maxDmOmset > 0 ? Math.max(4, (Number(s.omset) / maxDmOmset) * 100) : 0}%` }"
                    />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tabel Lead Digital Marketing -->
      <div class="bg-white rounded-xl p-4 md:p-5 shadow-sm border border-slate-100 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-sm font-bold text-slate-800">Daftar Lead Digital Marketing</h2>
          <span class="text-xs text-slate-500">{{ dmLeads.length }} Lead</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse min-w-[820px]">
            <thead>
              <tr class="bg-slate-50 text-slate-600 border-b border-slate-200">
                <th class="p-2.5">Lead</th>
                <th class="p-2.5">Tanggal</th>
                <th class="p-2.5">No. HP</th>
                <th class="p-2.5">Lokasi</th>
                <th class="p-2.5">Kebutuhan</th>
                <th class="p-2.5">Source</th>
                <th class="p-2.5">PIC</th>
                <th class="p-2.5">Status</th>
                <th class="p-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!paginatedDmLeads.length">
                <td colspan="9" class="text-center py-8 text-slate-400">Belum ada data lead Digital Marketing.</td>
              </tr>
              <tr v-for="l in paginatedDmLeads" :key="l.id" class="border-b border-slate-100 hover:bg-slate-50">
                <td class="p-2.5">
                  <div class="font-semibold text-slate-800">{{ l.name }}</div>
                  <div class="font-mono text-[10px] text-slate-400 mt-0.5">{{ l.leadCode }}</div>
                </td>
                <td class="p-2.5 text-slate-500 whitespace-nowrap">
                  {{ (l.createdAt || l.created_at) ? new Date(l.createdAt || l.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-' }}
                </td>
                <td class="p-2.5 text-slate-700">
                  <span v-if="l.phoneNormalized">{{ l.phoneNormalized }}</span>
                  <span v-else class="inline-block px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-medium whitespace-nowrap">Perlu dilengkapi</span>
                </td>
                <td class="p-2.5 text-slate-600 max-w-[160px] truncate" :title="l.location || ''">{{ l.location || '-' }}</td>
                <td
                  class="p-2.5 text-slate-600 max-w-[200px] truncate cursor-pointer hover:text-blue-600 hover:underline"
                  :title="l.need ? `${l.need} (Klik untuk lihat detail)` : ''"
                  @click="l.need && openDetailModal(l)"
                >{{ l.need || '-' }}</td>
                <td class="p-2.5 text-slate-600">{{ l.source?.name || '-' }}</td>
                <td class="p-2.5">
                  <span v-if="l.pic?.name" :class="['inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap', picBadgeClass(l.pic.name)]">
                    {{ l.pic.name }}
                  </span>
                  <button
                    v-else
                    @click="claimLead(l)"
                    :disabled="updatingLeadId === l.id"
                    class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-600 hover:text-white transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    {{ updatingLeadId === l.id ? 'Mengambil...' : 'Ambil Lead' }}
                  </button>
                </td>
                <td class="p-2.5">
                  <span :class="['px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap', statusBadge(l.status, l.isFinished)]">
                    {{ normalizeStatusForSelect(l) }}
                  </span>
                </td>
                <td class="p-2.5 text-right whitespace-nowrap">
                  <button
                    @click="openDetailModal(l)"
                    class="px-2 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 text-[11px]"
                  >
                    Detail
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="dmLeads.length > LEAD_PAGE_SIZE" class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <div>
            Halaman <span class="font-semibold text-slate-700">{{ dmPage }}</span> dari
            <span class="font-semibold text-slate-700">{{ dmTotalPages }}</span>
            ({{ (dmPage - 1) * LEAD_PAGE_SIZE + 1 }}–{{ Math.min(dmPage * LEAD_PAGE_SIZE, dmLeads.length) }} dari {{ dmLeads.length }})
          </div>
          <div class="flex items-center gap-1.5">
            <button
              @click="dmPage = Math.max(1, dmPage - 1)"
              :disabled="dmPage <= 1"
              class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <button
              @click="dmPage = Math.min(dmTotalPages, dmPage + 1)"
              :disabled="dmPage >= dmTotalPages"
              class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

        <div
          v-if="filteredQueueItems.length > 0"
          class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs text-slate-600"
        >
          <div class="flex items-center gap-2">
            <span>
              Menampilkan
              <strong class="text-slate-800">{{ (queuePage - 1) * queuePageSize + 1 }}</strong>
              –
              <strong class="text-slate-800">{{ Math.min(queuePage * queuePageSize, filteredQueueItems.length) }}</strong>
              dari
              <strong class="text-slate-800">{{ filteredQueueItems.length }}</strong>
              Lead
            </span>
            <select
              v-model.number="queuePageSize"
              class="px-2 py-1 rounded border border-slate-200 bg-white text-slate-700 text-xs"
            >
              <option :value="25">25 / hal</option>
              <option :value="50">50 / hal</option>
              <option :value="100">100 / hal</option>
            </select>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              :disabled="queuePage <= 1"
              @click="queuePage--"
              class="px-3 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Sebelumnya
            </button>
            <span class="font-medium text-slate-700">
              Hal {{ queuePage }} / {{ queueTotalPages }}
            </span>
            <button
              type="button"
              :disabled="queuePage >= queueTotalPages"
              @click="queuePage++"
              class="px-3 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl p-5 shadow-sm border border-slate-100 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-bold text-slate-800">Upload File Excel / CSV Leads</h2>
            <p class="text-xs text-slate-500 mt-0.5">
              Pilih file .xlsx, .xls, atau .csv untuk pratinjau dan simpan ke database CRM.
            </p>
          </div>
          <label
            class="px-3.5 py-2 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload class="w-3.5 h-3.5" />
            Pilih File Excel / CSV
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              class="hidden"
              @change="handleImportFile"
            />
          </label>
        </div>

        <div v-if="importFileName" class="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
          <span class="font-medium text-slate-700">File: {{ importFileName }}</span>
          <template v-if="importSheetNames.length > 1">
            <span class="text-slate-400">|</span>
            <label class="flex items-center gap-1.5 text-slate-600">
              Sheet:
              <select
                v-model="importSelectedSheet"
                @change="parseSelectedImportSheet"
                class="px-2 py-1 rounded border border-slate-300 bg-white text-xs"
              >
                <option v-for="s in importSheetNames" :key="s" :value="s">{{ s }}</option>
              </select>
            </label>
          </template>
          <span v-if="importLoading" class="inline-flex items-center gap-1 text-blue-600">
            <Loader2 class="w-3.5 h-3.5 animate-spin" />
            Memproses...
          </span>
        </div>

        <div v-if="importError" class="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {{ importError }}
        </div>
        <div v-if="importSuccess" class="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          {{ importSuccess }}
        </div>

        <div v-if="importPreviewData" class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap gap-2 text-xs">
              <span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                Total: {{ importPreviewData.summary.total }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                Valid: {{ importPreviewData.summary.valid }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 font-medium">
                Duplikat: {{ importPreviewData.summary.duplicates }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-red-100 text-red-700 font-medium">
                Tidak Valid: {{ importPreviewData.summary.invalid }}
              </span>
            </div>
            <button
              type="button"
              @click="commitImport"
              :disabled="importCommitting || importPreviewData.valid.length === 0"
              class="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              <Loader2 v-if="importCommitting" class="w-3.5 h-3.5 animate-spin" />
              {{ importCommitting ? 'Menyimpan...' : `Simpan ${importPreviewData.valid.length} Lead Valid ke Database` }}
            </button>
          </div>

          <div v-if="importPreviewData.valid.length > 0" class="overflow-x-auto border border-slate-200 rounded-lg max-h-72 overflow-y-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0">
                <tr>
                  <th class="px-3 py-2">Baris</th>
                  <th class="px-3 py-2">Nama</th>
                  <th class="px-3 py-2">No. HP</th>
                  <th class="px-3 py-2">Lokasi</th>
                  <th class="px-3 py-2">Source</th>
                  <th class="px-3 py-2">Kebutuhan</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="r in importPreviewData.valid.slice(0, 50)" :key="r.row" class="hover:bg-slate-50">
                  <td class="px-3 py-1.5 text-slate-400">{{ r.row }}</td>
                  <td class="px-3 py-1.5 font-medium text-slate-800">{{ r.name }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.phone }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.location || '-' }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.source || '-' }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.need || '-' }}</td>
                </tr>
              </tbody>
            </table>
            <div v-if="importPreviewData.valid.length > 50" class="px-3 py-2 text-[11px] text-slate-500 bg-slate-50 border-t border-slate-200">
              Menampilkan 50 dari {{ importPreviewData.valid.length }} baris valid.
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- 4. DASHBOARD EVENT -->
    <template v-else-if="crmPath === '/dashboards/event' && eventData">
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-slate-600">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Event</div>
          <div class="text-xl font-bold text-slate-900 mt-1">{{ eventData.events.length }}</div>
        </div>
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-blue-600">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Lead Event</div>
          <div class="text-xl font-bold text-blue-700 mt-1">
            {{ eventData.events.reduce((s: number, e: any) => s + Number(e.totalLeads || 0), 0) }}
          </div>
        </div>
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-amber-500">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Order</div>
          <div class="text-xl font-bold text-amber-700 mt-1">
            {{ eventData.events.reduce((s: number, e: any) => s + Number(e.totalOrders || 0), 0) }}
          </div>
        </div>
        <div class="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 border-l-4 border-l-green-600">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Omset Event</div>
          <div class="text-xl font-bold text-green-700 mt-1">
            Rp {{ eventData.events.reduce((s: number, e: any) => s + Number(e.omset || 0), 0).toLocaleString('id-ID') }}
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl p-4 md:p-5 shadow-sm border border-slate-100 space-y-3">
        <div class="text-xs text-slate-500">
          Menampilkan <span class="font-semibold text-slate-700">{{ eventData.events.length }}</span> event terdaftar
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse min-w-[700px]">
            <thead>
              <tr class="bg-slate-50 text-slate-600 border-b border-slate-200">
                <th class="p-2.5">Nama Event</th>
                <th class="p-2.5">Total Lead</th>
                <th class="p-2.5">Lead Order</th>
                <th class="p-2.5">Total Order</th>
                <th class="p-2.5">Omset (Rp)</th>
                <th class="p-2.5">Konversi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!eventData.events.length">
                <td colspan="6" class="text-center py-8 text-slate-400">Belum ada data event.</td>
              </tr>
              <tr v-for="ev in eventData.events" :key="ev.eventId" class="border-b border-slate-100 hover:bg-slate-50">
                <td class="p-2.5 font-semibold text-slate-800">{{ ev.eventName }}</td>
                <td class="p-2.5">{{ ev.totalLeads }}</td>
                <td class="p-2.5">{{ ev.orderedLeads }}</td>
                <td class="p-2.5">{{ ev.totalOrders }}</td>
                <td class="p-2.5 font-medium text-slate-800">Rp {{ Number(ev.omset).toLocaleString('id-ID') }}</td>
                <td class="p-2.5">
                  <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-700">
                    {{ ev.conversionRate }}%
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tabel Lead Digital Marketing -->
      <div class="bg-white rounded-xl p-4 md:p-5 shadow-sm border border-slate-100 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-sm font-bold text-slate-800">Daftar Lead Digital Marketing</h2>
          <span class="text-xs text-slate-500">{{ dmLeads.length }} Lead</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse min-w-[820px]">
            <thead>
              <tr class="bg-slate-50 text-slate-600 border-b border-slate-200">
                <th class="p-2.5">Lead</th>
                <th class="p-2.5">Tanggal</th>
                <th class="p-2.5">No. HP</th>
                <th class="p-2.5">Lokasi</th>
                <th class="p-2.5">Kebutuhan</th>
                <th class="p-2.5">Source</th>
                <th class="p-2.5">PIC</th>
                <th class="p-2.5">Status</th>
                <th class="p-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!paginatedDmLeads.length">
                <td colspan="9" class="text-center py-8 text-slate-400">Belum ada data lead Digital Marketing.</td>
              </tr>
              <tr v-for="l in paginatedDmLeads" :key="l.id" class="border-b border-slate-100 hover:bg-slate-50">
                <td class="p-2.5">
                  <div class="font-semibold text-slate-800">{{ l.name }}</div>
                  <div class="font-mono text-[10px] text-slate-400 mt-0.5">{{ l.leadCode }}</div>
                </td>
                <td class="p-2.5 text-slate-500 whitespace-nowrap">
                  {{ (l.createdAt || l.created_at) ? new Date(l.createdAt || l.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-' }}
                </td>
                <td class="p-2.5 text-slate-700">
                  <span v-if="l.phoneNormalized">{{ l.phoneNormalized }}</span>
                  <span v-else class="inline-block px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-medium whitespace-nowrap">Perlu dilengkapi</span>
                </td>
                <td class="p-2.5 text-slate-600 max-w-[160px] truncate" :title="l.location || ''">{{ l.location || '-' }}</td>
                <td
                  class="p-2.5 text-slate-600 max-w-[200px] truncate cursor-pointer hover:text-blue-600 hover:underline"
                  :title="l.need ? `${l.need} (Klik untuk lihat detail)` : ''"
                  @click="l.need && openDetailModal(l)"
                >{{ l.need || '-' }}</td>
                <td class="p-2.5 text-slate-600">{{ l.source?.name || '-' }}</td>
                <td class="p-2.5">
                  <span v-if="l.pic?.name" :class="['inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap', picBadgeClass(l.pic.name)]">
                    {{ l.pic.name }}
                  </span>
                  <button
                    v-else
                    @click="claimLead(l)"
                    :disabled="updatingLeadId === l.id"
                    class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-600 hover:text-white transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    {{ updatingLeadId === l.id ? 'Mengambil...' : 'Ambil Lead' }}
                  </button>
                </td>
                <td class="p-2.5">
                  <span :class="['px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap', statusBadge(l.status, l.isFinished)]">
                    {{ normalizeStatusForSelect(l) }}
                  </span>
                </td>
                <td class="p-2.5 text-right whitespace-nowrap">
                  <button
                    @click="openDetailModal(l)"
                    class="px-2 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 text-[11px]"
                  >
                    Detail
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="dmLeads.length > LEAD_PAGE_SIZE" class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <div>
            Halaman <span class="font-semibold text-slate-700">{{ dmPage }}</span> dari
            <span class="font-semibold text-slate-700">{{ dmTotalPages }}</span>
            ({{ (dmPage - 1) * LEAD_PAGE_SIZE + 1 }}–{{ Math.min(dmPage * LEAD_PAGE_SIZE, dmLeads.length) }} dari {{ dmLeads.length }})
          </div>
          <div class="flex items-center gap-1.5">
            <button
              @click="dmPage = Math.max(1, dmPage - 1)"
              :disabled="dmPage <= 1"
              class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <button
              @click="dmPage = Math.min(dmTotalPages, dmPage + 1)"
              :disabled="dmPage >= dmTotalPages"
              class="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

        <div
          v-if="filteredQueueItems.length > 0"
          class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs text-slate-600"
        >
          <div class="flex items-center gap-2">
            <span>
              Menampilkan
              <strong class="text-slate-800">{{ (queuePage - 1) * queuePageSize + 1 }}</strong>
              –
              <strong class="text-slate-800">{{ Math.min(queuePage * queuePageSize, filteredQueueItems.length) }}</strong>
              dari
              <strong class="text-slate-800">{{ filteredQueueItems.length }}</strong>
              Lead
            </span>
            <select
              v-model.number="queuePageSize"
              class="px-2 py-1 rounded border border-slate-200 bg-white text-slate-700 text-xs"
            >
              <option :value="25">25 / hal</option>
              <option :value="50">50 / hal</option>
              <option :value="100">100 / hal</option>
            </select>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              :disabled="queuePage <= 1"
              @click="queuePage--"
              class="px-3 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Sebelumnya
            </button>
            <span class="font-medium text-slate-700">
              Hal {{ queuePage }} / {{ queueTotalPages }}
            </span>
            <button
              type="button"
              :disabled="queuePage >= queueTotalPages"
              @click="queuePage++"
              class="px-3 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl p-5 shadow-sm border border-slate-100 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-bold text-slate-800">Upload File Excel / CSV Leads</h2>
            <p class="text-xs text-slate-500 mt-0.5">
              Pilih file .xlsx, .xls, atau .csv untuk pratinjau dan simpan ke database CRM.
            </p>
          </div>
          <label
            class="px-3.5 py-2 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload class="w-3.5 h-3.5" />
            Pilih File Excel / CSV
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              class="hidden"
              @change="handleImportFile"
            />
          </label>
        </div>

        <div v-if="importFileName" class="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
          <span class="font-medium text-slate-700">File: {{ importFileName }}</span>
          <template v-if="importSheetNames.length > 1">
            <span class="text-slate-400">|</span>
            <label class="flex items-center gap-1.5 text-slate-600">
              Sheet:
              <select
                v-model="importSelectedSheet"
                @change="parseSelectedImportSheet"
                class="px-2 py-1 rounded border border-slate-300 bg-white text-xs"
              >
                <option v-for="s in importSheetNames" :key="s" :value="s">{{ s }}</option>
              </select>
            </label>
          </template>
          <span v-if="importLoading" class="inline-flex items-center gap-1 text-blue-600">
            <Loader2 class="w-3.5 h-3.5 animate-spin" />
            Memproses...
          </span>
        </div>

        <div v-if="importError" class="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {{ importError }}
        </div>
        <div v-if="importSuccess" class="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          {{ importSuccess }}
        </div>

        <div v-if="importPreviewData" class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap gap-2 text-xs">
              <span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                Total: {{ importPreviewData.summary.total }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                Valid: {{ importPreviewData.summary.valid }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 font-medium">
                Duplikat: {{ importPreviewData.summary.duplicates }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-red-100 text-red-700 font-medium">
                Tidak Valid: {{ importPreviewData.summary.invalid }}
              </span>
            </div>
            <button
              type="button"
              @click="commitImport"
              :disabled="importCommitting || importPreviewData.valid.length === 0"
              class="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              <Loader2 v-if="importCommitting" class="w-3.5 h-3.5 animate-spin" />
              {{ importCommitting ? 'Menyimpan...' : `Simpan ${importPreviewData.valid.length} Lead Valid ke Database` }}
            </button>
          </div>

          <div v-if="importPreviewData.valid.length > 0" class="overflow-x-auto border border-slate-200 rounded-lg max-h-72 overflow-y-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0">
                <tr>
                  <th class="px-3 py-2">Baris</th>
                  <th class="px-3 py-2">Nama</th>
                  <th class="px-3 py-2">No. HP</th>
                  <th class="px-3 py-2">Lokasi</th>
                  <th class="px-3 py-2">Source</th>
                  <th class="px-3 py-2">Kebutuhan</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="r in importPreviewData.valid.slice(0, 50)" :key="r.row" class="hover:bg-slate-50">
                  <td class="px-3 py-1.5 text-slate-400">{{ r.row }}</td>
                  <td class="px-3 py-1.5 font-medium text-slate-800">{{ r.name }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.phone }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.location || '-' }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.source || '-' }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.need || '-' }}</td>
                </tr>
              </tbody>
            </table>
            <div v-if="importPreviewData.valid.length > 50" class="px-3 py-2 text-[11px] text-slate-500 bg-slate-50 border-t border-slate-200">
              Menampilkan 50 dari {{ importPreviewData.valid.length }} baris valid.
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- 5. KPI & INSENTIF -->
    <template v-else-if="crmPath === '/kpi' && kpiData">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex items-start justify-between">
          <div>
            <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Realisasi Sales</div>
            <div class="text-xl font-bold text-slate-900 mt-1.5 tabular-nums">
              Rp {{ activeKpiRows.reduce((s: number, r: any) => s + Number(r.salesRealization || 0), 0).toLocaleString('id-ID') }}
            </div>
            <div class="text-[11px] text-slate-500 mt-1">Target Rp 150.000.000 / PIC</div>
          </div>
          <div class="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <TrendingUp class="w-4 h-4" />
          </div>
        </div>

        <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex items-start justify-between">
          <div>
            <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Call</div>
            <div class="text-xl font-bold text-slate-900 mt-1.5 tabular-nums">
              {{ activeKpiRows.reduce((s: number, r: any) => s + Number(r.callRealization || 0), 0).toLocaleString('id-ID') }}
            </div>
            <div class="text-[11px] text-slate-500 mt-1">Target 2.500 call / PIC</div>
          </div>
          <div class="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
            <PhoneCall class="w-4 h-4" />
          </div>
        </div>

        <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex items-start justify-between">
          <div>
            <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Rata-rata Poin</div>
            <div class="text-xl font-bold text-amber-600 mt-1.5 tabular-nums">{{ avgKpiPoin }}</div>
            <div class="text-[11px] text-slate-500 mt-1">Minimal 85 poin untuk insentif</div>
          </div>
          <div class="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Award class="w-4 h-4" />
          </div>
        </div>

        <div class="bg-white rounded-2xl p-4 shadow-sm border border-emerald-200/80 bg-gradient-to-br from-white to-emerald-50/40 flex items-start justify-between">
          <div>
            <div class="text-[11px] font-semibold uppercase tracking-wider text-emerald-700/80">Total Insentif</div>
            <div class="text-xl font-bold text-emerald-700 mt-1.5 tabular-nums">
              Rp {{ activeKpiRows.reduce((s: number, r: any) => s + Number(r.incentiveAmount || 0), 0).toLocaleString('id-ID') }}
            </div>
            <div class="text-[11px] text-emerald-600/80 mt-1">Estimasi pencairan periode ini</div>
          </div>
          <div class="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <Award class="w-4 h-4" />
          </div>
        </div>
      </div>

      <div class="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div class="p-4 md:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-bold text-slate-800">KPI Telemarketing 2026</h2>
            <p class="text-xs text-slate-500 mt-0.5">
              Jabatan: <strong class="text-slate-700">Telemarketing</strong> • Masa Evaluasi Scheme KPI Per Semester • Indeks Insentif: <strong class="text-emerald-700">0.10%</strong>
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select
              v-if="kpiImportedMonths.length"
              v-model="kpiSourceMode"
              class="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-50 border border-slate-200 text-slate-700"
            >
              <option value="imported">Data Import Excel</option>
              <option value="live">Live CRM</option>
            </select>
            <select
              v-if="kpiSourceMode === 'imported' && kpiImportedMonths.length"
              v-model="kpiMonthFilter"
              class="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-50 border border-slate-200 text-slate-700"
            >
              <option value="ALL">Semua Bulan (2026)</option>
              <option v-for="m in kpiImportedMonths" :key="m.month" :value="m.month">
                {{ m.monthLabel }}
              </option>
            </select>
            <input
              ref="kpiFileInput"
              type="file"
              accept=".xlsx,.xls"
              class="hidden"
              @change="handleKpiExcelUpload"
            />
            <button
              type="button"
              :disabled="!activeKpiRows.length"
              @click="exportKpiExcel"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50"
            >
              <Download class="w-3.5 h-3.5" />
              Ekspor Excel
            </button>
            <button
              type="button"
              :disabled="kpiImporting"
              @click="kpiFileInput?.click()"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors disabled:opacity-50"
            >
              <Upload class="w-3.5 h-3.5" />
              {{ kpiImporting ? 'Mengimpor...' : 'Import KPI Excel' }}
            </button>
            <span class="px-3 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
              {{ activeKpiRows.length }} PIC
            </span>
          </div>
        </div>

        <div class="px-4 md:px-5 py-3 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center gap-2 text-[11px]">
          <span class="font-semibold text-slate-600 mr-1">Ketentuan:</span>
          <span class="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
            Syarat AR Sales min <strong>85%</strong> (di bawah <strong>70%</strong> insentif Rp 0)
          </span>
          <span class="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
            Maksimal Poin Pencapaian: <strong>100</strong>
          </span>
          <span class="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
            Bobot: <strong>50% Sales / 50% Call</strong>
          </span>
        </div>

        <div v-if="!activeKpiRows.length" class="text-center py-10 text-xs text-slate-400">
          Belum ada data KPI.
        </div>

        <div v-else class="p-4 md:p-5 space-y-4">
          <div
            v-for="r in activeKpiRows"
            :key="r.picId || r.picName"
            class="rounded-xl border border-slate-200 overflow-hidden bg-white"
          >
            <div class="px-4 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <div class="w-7 h-7 rounded-full bg-white/15 text-white font-bold text-xs flex items-center justify-center">
                  {{ (r.picName || '?').charAt(0).toUpperCase() }}
                </div>
                <div>
                  <div class="text-xs font-bold">{{ r.picName }}</div>
                  <div class="text-[10px] text-slate-300">Telemarketing</div>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <span
                  :class="[
                    'px-2.5 py-0.5 rounded-full text-[11px] font-semibold',
                    Number(r.incentiveAmount) > 0
                      ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                      : 'bg-white/10 text-slate-200 border border-white/15',
                  ]"
                >
                  {{ Number(r.incentiveAmount) > 0 ? 'Layak Insentif' : 'Belum Memenuhi' }}
                </span>
                <span class="text-xs font-bold text-emerald-300 tabular-nums">
                  Insentif: Rp {{ Number(r.incentiveAmount).toLocaleString('id-ID') }}
                </span>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left border-collapse min-w-[680px]">
                <thead>
                  <tr class="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-semibold border-b border-slate-200">
                    <th class="px-4 py-2.5">Performance</th>
                    <th class="px-4 py-2.5 text-right">Target</th>
                    <th class="px-4 py-2.5 text-right">Realisasi</th>
                    <th class="px-4 py-2.5 text-right">Target AchRasio (AR)</th>
                    <th class="px-4 py-2.5 text-center">Bobot (%)</th>
                    <th class="px-4 py-2.5 text-right">Poin</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr>
                    <td class="px-4 py-3 font-medium text-slate-800">Total Sales Revenue (Rp)</td>
                    <td class="px-4 py-3 text-right text-slate-500 tabular-nums">Rp {{ Number(r.salesTarget).toLocaleString('id-ID') }}</td>
                    <td class="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums">Rp {{ Number(r.salesRealization).toLocaleString('id-ID') }}</td>
                    <td class="px-4 py-3 text-right font-semibold text-blue-700 tabular-nums">{{ r.arSales }}%</td>
                    <td class="px-4 py-3 text-center text-slate-600 tabular-nums">50%</td>
                    <td class="px-4 py-3 text-right font-bold text-slate-800 tabular-nums">{{ Math.round(r.arSales * 0.5) }}</td>
                  </tr>
                  <tr>
                    <td class="px-4 py-3 font-medium text-slate-800">Aktif Call / Hari</td>
                    <td class="px-4 py-3 text-right text-slate-500 tabular-nums">{{ Number(r.callTarget).toLocaleString('id-ID') }}</td>
                    <td class="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums">{{ Number(r.callRealization).toLocaleString('id-ID') }}</td>
                    <td class="px-4 py-3 text-right font-semibold text-amber-700 tabular-nums">{{ r.arCall }}%</td>
                    <td class="px-4 py-3 text-center text-slate-600 tabular-nums">50%</td>
                    <td class="px-4 py-3 text-right font-bold text-slate-800 tabular-nums">{{ Math.round(r.arCall * 0.5) }}</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr class="bg-slate-50/90 border-t border-slate-200 font-bold text-slate-900">
                    <td colspan="5" class="px-4 py-2.5 text-right uppercase text-[11px] tracking-wider text-slate-600">Jumlah Poin (Maks. 100)</td>
                    <td class="px-4 py-2.5 text-right text-sm text-blue-700 tabular-nums">{{ r.poin }}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl p-5 shadow-sm border border-slate-100 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-bold text-slate-800">Upload File Excel / CSV Leads</h2>
            <p class="text-xs text-slate-500 mt-0.5">
              Pilih file .xlsx, .xls, atau .csv untuk pratinjau dan simpan ke database CRM.
            </p>
          </div>
          <label
            class="px-3.5 py-2 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload class="w-3.5 h-3.5" />
            Pilih File Excel / CSV
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              class="hidden"
              @change="handleImportFile"
            />
          </label>
        </div>

        <div v-if="importFileName" class="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
          <span class="font-medium text-slate-700">File: {{ importFileName }}</span>
          <template v-if="importSheetNames.length > 1">
            <span class="text-slate-400">|</span>
            <label class="flex items-center gap-1.5 text-slate-600">
              Sheet:
              <select
                v-model="importSelectedSheet"
                @change="parseSelectedImportSheet"
                class="px-2 py-1 rounded border border-slate-300 bg-white text-xs"
              >
                <option v-for="s in importSheetNames" :key="s" :value="s">{{ s }}</option>
              </select>
            </label>
          </template>
          <span v-if="importLoading" class="inline-flex items-center gap-1 text-blue-600">
            <Loader2 class="w-3.5 h-3.5 animate-spin" />
            Memproses...
          </span>
        </div>

        <div v-if="importError" class="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {{ importError }}
        </div>
        <div v-if="importSuccess" class="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          {{ importSuccess }}
        </div>

        <div v-if="importPreviewData" class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap gap-2 text-xs">
              <span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                Total: {{ importPreviewData.summary.total }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                Valid: {{ importPreviewData.summary.valid }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 font-medium">
                Duplikat: {{ importPreviewData.summary.duplicates }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-red-100 text-red-700 font-medium">
                Tidak Valid: {{ importPreviewData.summary.invalid }}
              </span>
            </div>
            <button
              type="button"
              @click="commitImport"
              :disabled="importCommitting || importPreviewData.valid.length === 0"
              class="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              <Loader2 v-if="importCommitting" class="w-3.5 h-3.5 animate-spin" />
              {{ importCommitting ? 'Menyimpan...' : `Simpan ${importPreviewData.valid.length} Lead Valid ke Database` }}
            </button>
          </div>

          <div v-if="importPreviewData.valid.length > 0" class="overflow-x-auto border border-slate-200 rounded-lg max-h-72 overflow-y-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0">
                <tr>
                  <th class="px-3 py-2">Baris</th>
                  <th class="px-3 py-2">Nama</th>
                  <th class="px-3 py-2">No. HP</th>
                  <th class="px-3 py-2">Lokasi</th>
                  <th class="px-3 py-2">Source</th>
                  <th class="px-3 py-2">Kebutuhan</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="r in importPreviewData.valid.slice(0, 50)" :key="r.row" class="hover:bg-slate-50">
                  <td class="px-3 py-1.5 text-slate-400">{{ r.row }}</td>
                  <td class="px-3 py-1.5 font-medium text-slate-800">{{ r.name }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.phone }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.location || '-' }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.source || '-' }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.need || '-' }}</td>
                </tr>
              </tbody>
            </table>
            <div v-if="importPreviewData.valid.length > 50" class="px-3 py-2 text-[11px] text-slate-500 bg-slate-50 border-t border-slate-200">
              Menampilkan 50 dari {{ importPreviewData.valid.length }} baris valid.
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- 6. IMPORT EXCEL -->
    <template v-else-if="crmPath === '/import'">
      <div class="bg-white rounded-xl p-5 shadow-sm border border-slate-100 space-y-4">
        <div>
          <h2 class="text-sm font-bold text-slate-800">Unduh Template Excel (.xlsx)</h2>
          <p class="text-xs text-slate-500 mt-0.5">
            Gunakan template resmi untuk mengunggah data prospek Digital Marketing atau Event.
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            @click="downloadTemplate('DM')"
            class="px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 inline-flex items-center gap-1.5"
          >
            <Download class="w-3.5 h-3.5" />
            Unduh Template DM (.csv)
          </button>
          <button
            type="button"
            @click="downloadTemplate('EVENT')"
            class="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1.5"
          >
            <Download class="w-3.5 h-3.5" />
            Unduh Template Event (.csv)
          </button>
        </div>
      </div>

      <div class="bg-white rounded-xl p-5 shadow-sm border border-slate-100 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-bold text-slate-800">Upload File Excel / CSV Leads</h2>
            <p class="text-xs text-slate-500 mt-0.5">
              Pilih file .xlsx, .xls, atau .csv untuk pratinjau dan simpan ke database CRM.
            </p>
          </div>
          <label
            class="px-3.5 py-2 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload class="w-3.5 h-3.5" />
            Pilih File Excel / CSV
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              class="hidden"
              @change="handleImportFile"
            />
          </label>
        </div>

        <div v-if="importFileName" class="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
          <span class="font-medium text-slate-700">File: {{ importFileName }}</span>
          <template v-if="importSheetNames.length > 1">
            <span class="text-slate-400">|</span>
            <label class="flex items-center gap-1.5 text-slate-600">
              Sheet:
              <select
                v-model="importSelectedSheet"
                @change="parseSelectedImportSheet"
                class="px-2 py-1 rounded border border-slate-300 bg-white text-xs"
              >
                <option v-for="s in importSheetNames" :key="s" :value="s">{{ s }}</option>
              </select>
            </label>
          </template>
          <span v-if="importLoading" class="inline-flex items-center gap-1 text-blue-600">
            <Loader2 class="w-3.5 h-3.5 animate-spin" />
            Memproses...
          </span>
        </div>

        <div v-if="importError" class="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {{ importError }}
        </div>
        <div v-if="importSuccess" class="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          {{ importSuccess }}
        </div>

        <div v-if="importPreviewData" class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap gap-2 text-xs">
              <span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                Total: {{ importPreviewData.summary.total }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                Valid: {{ importPreviewData.summary.valid }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 font-medium">
                Duplikat: {{ importPreviewData.summary.duplicates }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-red-100 text-red-700 font-medium">
                Tidak Valid: {{ importPreviewData.summary.invalid }}
              </span>
            </div>
            <button
              type="button"
              @click="commitImport"
              :disabled="importCommitting || importPreviewData.valid.length === 0"
              class="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              <Loader2 v-if="importCommitting" class="w-3.5 h-3.5 animate-spin" />
              {{ importCommitting ? 'Menyimpan...' : `Simpan ${importPreviewData.valid.length} Lead Valid ke Database` }}
            </button>
          </div>

          <div v-if="importPreviewData.valid.length > 0" class="overflow-x-auto border border-slate-200 rounded-lg max-h-72 overflow-y-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0">
                <tr>
                  <th class="px-3 py-2">Baris</th>
                  <th class="px-3 py-2">Nama</th>
                  <th class="px-3 py-2">No. HP</th>
                  <th class="px-3 py-2">Lokasi</th>
                  <th class="px-3 py-2">Source</th>
                  <th class="px-3 py-2">Kebutuhan</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="r in importPreviewData.valid.slice(0, 50)" :key="r.row" class="hover:bg-slate-50">
                  <td class="px-3 py-1.5 text-slate-400">{{ r.row }}</td>
                  <td class="px-3 py-1.5 font-medium text-slate-800">{{ r.name }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.phone }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.location || '-' }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.source || '-' }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.need || '-' }}</td>
                </tr>
              </tbody>
            </table>
            <div v-if="importPreviewData.valid.length > 50" class="px-3 py-2 text-[11px] text-slate-500 bg-slate-50 border-t border-slate-200">
              Menampilkan 50 dari {{ importPreviewData.valid.length }} baris valid.
            </div>
          </div>
        </div>
      </div>
    </template>

    <template v-else-if="crmPath === '/integrations'">
      <MetaLeadIntegrationPanel />
    </template>

    <template v-else-if="crmPath === '/settings'">
      <div class="bg-white rounded-xl p-5 shadow-sm border border-slate-100 space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-sm font-bold text-slate-800">Pengaturan Parameter Bisnis & KPI</h2>
            <p class="text-xs text-slate-500 mt-0.5">
              Semua target dan aturan follow-up disimpan di server tanpa hardcode.
            </p>
          </div>
          <button
            @click="saveSettings"
            :disabled="settingsSaving"
            class="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50"
          >
            {{ settingsSaving ? 'Menyimpan...' : 'Simpan Pengaturan' }}
          </button>
        </div>

        <div v-if="settingsMsg" class="text-xs px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
          {{ settingsMsg }}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label class="block font-medium text-slate-700 mb-1">Target Sales Bulanan (Rp)</label>
            <input v-model.number="settingsForm.monthly_sales_target" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-200" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Target Call Bulanan</label>
            <input v-model.number="settingsForm.monthly_call_target" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-200" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Target Call Harian</label>
            <input v-model.number="settingsForm.daily_call_target" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-200" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Siklus Follow-Up (Bulan)</label>
            <input v-model.number="settingsForm.follow_up_interval_months" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-200" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Maksimal Order Sebelum Selesai</label>
            <input v-model.number="settingsForm.max_orders_before_stop" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-200" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Batas Wajar Omset Order (Rp)</label>
            <input v-model.number="settingsForm.max_reasonable_order_amount" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-200" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Bobot KPI Sales (%)</label>
            <input v-model.number="settingsForm.kpi_weight_sales" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-200" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Bobot KPI Call (%)</label>
            <input v-model.number="settingsForm.kpi_weight_call" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-200" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Min. Poin Insentif</label>
            <input v-model.number="settingsForm.incentive_min_ar" type="number" step="0.1" class="w-full px-3 py-2 rounded-lg border border-slate-200" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Batas Bawah AR Sales (%)</label>
            <input v-model.number="settingsForm.incentive_zero_below" type="number" step="0.1" class="w-full px-3 py-2 rounded-lg border border-slate-200" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Indeks Insentif (%)</label>
            <input v-model.number="settingsForm.incentive_index" @blur="settingsForm.incentive_index = Math.round((Number(settingsForm.incentive_index) || 0) * 100) / 100" type="number" step="0.01" class="w-full px-3 py-2 rounded-lg border border-slate-200" />
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl p-5 shadow-sm border border-slate-100 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-bold text-slate-800">Upload File Excel / CSV Leads</h2>
            <p class="text-xs text-slate-500 mt-0.5">
              Pilih file .xlsx, .xls, atau .csv untuk pratinjau dan simpan ke database CRM.
            </p>
          </div>
          <label
            class="px-3.5 py-2 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload class="w-3.5 h-3.5" />
            Pilih File Excel / CSV
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              class="hidden"
              @change="handleImportFile"
            />
          </label>
        </div>

        <div v-if="importFileName" class="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
          <span class="font-medium text-slate-700">File: {{ importFileName }}</span>
          <template v-if="importSheetNames.length > 1">
            <span class="text-slate-400">|</span>
            <label class="flex items-center gap-1.5 text-slate-600">
              Sheet:
              <select
                v-model="importSelectedSheet"
                @change="parseSelectedImportSheet"
                class="px-2 py-1 rounded border border-slate-300 bg-white text-xs"
              >
                <option v-for="s in importSheetNames" :key="s" :value="s">{{ s }}</option>
              </select>
            </label>
          </template>
          <span v-if="importLoading" class="inline-flex items-center gap-1 text-blue-600">
            <Loader2 class="w-3.5 h-3.5 animate-spin" />
            Memproses...
          </span>
        </div>

        <div v-if="importError" class="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {{ importError }}
        </div>
        <div v-if="importSuccess" class="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          {{ importSuccess }}
        </div>

        <div v-if="importPreviewData" class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap gap-2 text-xs">
              <span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                Total: {{ importPreviewData.summary.total }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                Valid: {{ importPreviewData.summary.valid }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 font-medium">
                Duplikat: {{ importPreviewData.summary.duplicates }}
              </span>
              <span class="px-2.5 py-1 rounded-full bg-red-100 text-red-700 font-medium">
                Tidak Valid: {{ importPreviewData.summary.invalid }}
              </span>
            </div>
            <button
              type="button"
              @click="commitImport"
              :disabled="importCommitting || importPreviewData.valid.length === 0"
              class="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              <Loader2 v-if="importCommitting" class="w-3.5 h-3.5 animate-spin" />
              {{ importCommitting ? 'Menyimpan...' : `Simpan ${importPreviewData.valid.length} Lead Valid ke Database` }}
            </button>
          </div>

          <div v-if="importPreviewData.valid.length > 0" class="overflow-x-auto border border-slate-200 rounded-lg max-h-72 overflow-y-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0">
                <tr>
                  <th class="px-3 py-2">Baris</th>
                  <th class="px-3 py-2">Nama</th>
                  <th class="px-3 py-2">No. HP</th>
                  <th class="px-3 py-2">Lokasi</th>
                  <th class="px-3 py-2">Source</th>
                  <th class="px-3 py-2">Kebutuhan</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="r in importPreviewData.valid.slice(0, 50)" :key="r.row" class="hover:bg-slate-50">
                  <td class="px-3 py-1.5 text-slate-400">{{ r.row }}</td>
                  <td class="px-3 py-1.5 font-medium text-slate-800">{{ r.name }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.phone }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.location || '-' }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.source || '-' }}</td>
                  <td class="px-3 py-1.5 text-slate-600">{{ r.need || '-' }}</td>
                </tr>
              </tbody>
            </table>
            <div v-if="importPreviewData.valid.length > 50" class="px-3 py-2 text-[11px] text-slate-500 bg-slate-50 border-t border-slate-200">
              Menampilkan 50 dari {{ importPreviewData.valid.length }} baris valid.
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- MODAL CATAT CALL -->
    <!-- Edit Lead Modal -->
    <div v-if="editLeadTarget" class="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md p-5 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-slate-800">Edit Lead — {{ editLeadTarget.name }}</h3>
          <button @click="editLeadTarget = null" class="text-xs text-slate-400 hover:text-slate-600">Tutup</button>
        </div>
        <div v-if="modalError" class="bg-red-50 border border-red-200 text-red-700 rounded-lg p-2.5 text-xs">
          {{ modalError }}
        </div>
        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-medium text-slate-700 mb-1">Nama Customer (Wajib)</label>
            <input v-model="editLeadForm.name" type="text" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">No. HP / WhatsApp (Wajib)</label>
            <input v-model="editLeadForm.phone" type="text" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
          </div>
          <div class="relative">
            <label class="block font-medium text-slate-700 mb-1">Lokasi / Kota</label>
            <input
              v-model="editLeadForm.location"
              type="text"
              placeholder="Ketik untuk mencari kota/kabupaten..."
              autocomplete="off"
              class="w-full px-3 py-2 border border-slate-300 rounded-lg"
              @focus="showEditCityDropdown = true"
              @input="showEditCityDropdown = true"
              @blur="closeCityDropdownDelayed('edit')"
            />
            <ul
              v-if="showEditCityDropdown && filterCities(editLeadForm.location).length"
              class="absolute z-50 mt-1 w-full max-h-48 overflow-y-auto bg-white border border-slate-200 rounded-lg shadow-lg text-sm divide-y divide-slate-100"
            >
              <li
                v-for="city in filterCities(editLeadForm.location)"
                :key="city"
                class="px-3 py-2 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
                @mousedown.prevent="editLeadForm.location = city; showEditCityDropdown = false"
              >
                {{ city }}
              </li>
            </ul>
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Source</label>
            <select v-model="editLeadForm.sourceName" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
              <option v-for="src in addLeadSourceOptions" :key="src" :value="src">{{ src }}</option>
            </select>
          </div>
        </div>
        <div class="flex justify-end gap-2">
          <button @click="editLeadTarget = null" class="px-3 py-1.5 text-xs rounded-lg border border-slate-300 text-slate-700">
            Batal
          </button>
          <button
            @click="submitEditLead"
            :disabled="addingLead"
            class="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50"
          >
            {{ addingLead ? 'Menyimpan...' : 'Simpan Perubahan' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Add Lead Modal -->
    <div v-if="showAddLeadModal" class="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md p-5 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-slate-800">Tambah Lead Baru</h3>
          <button @click="showAddLeadModal = false" class="text-xs text-slate-400 hover:text-slate-600">Tutup</button>
        </div>
        <div v-if="modalError" class="bg-red-50 border border-red-200 text-red-700 rounded-lg p-2.5 text-xs">
          {{ modalError }}
        </div>
        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-medium text-slate-700 mb-1">Nama Customer (Wajib)</label>
            <input v-model="addLeadForm.name" type="text" placeholder="Contoh: Budi Santoso" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">No. HP / WhatsApp (Wajib)</label>
            <input v-model="addLeadForm.phone" type="text" placeholder="Contoh: 081234567890" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
          </div>
          <div class="relative">
            <label class="block font-medium text-slate-700 mb-1">Lokasi / Kota</label>
            <input
              v-model="addLeadForm.location"
              type="text"
              placeholder="Ketik untuk mencari kota/kabupaten (contoh: Surabaya)..."
              autocomplete="off"
              class="w-full px-3 py-2 border border-slate-300 rounded-lg"
              @focus="showAddCityDropdown = true"
              @input="showAddCityDropdown = true"
              @blur="closeCityDropdownDelayed('add')"
            />
            <ul
              v-if="showAddCityDropdown && filterCities(addLeadForm.location).length"
              class="absolute z-50 mt-1 w-full max-h-48 overflow-y-auto bg-white border border-slate-200 rounded-lg shadow-lg text-sm divide-y divide-slate-100"
            >
              <li
                v-for="city in filterCities(addLeadForm.location)"
                :key="city"
                class="px-3 py-2 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
                @mousedown.prevent="addLeadForm.location = city; showAddCityDropdown = false"
              >
                {{ city }}
              </li>
            </ul>
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Kebutuhan</label>
            <textarea
              v-model="addLeadForm.need"
              rows="2"
              placeholder="Contoh: Kanal C 0.75mm, Reng, Spandek..."
              class="w-full px-3 py-2 border border-slate-300 rounded-lg"
            ></textarea>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block font-medium text-slate-700 mb-1">Source</label>
              <select v-model="addLeadForm.sourceName" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
                <option v-for="src in addLeadSourceOptions" :key="src" :value="src">{{ src }}</option>
                <option value="__CUSTOM__">+ Tambah Source Baru...</option>
              </select>
              <input
                v-if="addLeadForm.sourceName === '__CUSTOM__'"
                v-model="customSourceName"
                type="text"
                placeholder="Ketik nama source baru..."
                class="w-full mt-1.5 px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label class="block font-medium text-slate-700 mb-1">Status Awal</label>
              <select v-model="addLeadForm.status" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
                <option v-for="opt in STATUS_OPTIONS" :key="opt" :value="opt">{{ opt }}</option>
              </select>
            </div>
          </div>
          <div
            v-if="String(addLeadForm.sourceName || '').toLowerCase() === 'launcher'"
            class="pt-1"
          >
            <label class="block font-medium text-slate-700 mb-1">Customer ID (Launcher)</label>
            <input
              v-model="addLeadForm.customerIdText"
              type="text"
              placeholder="Contoh: 01052388"
              class="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <label class="inline-flex items-center gap-2 text-slate-700 cursor-pointer pt-1">
            <input v-model="addLeadForm.claimSelf" type="checkbox" class="rounded border-slate-300" />
            <span>Langsung klaim ke akun saya (PIC)</span>
          </label>
        </div>
        <div class="flex justify-end gap-2">
          <button @click="showAddLeadModal = false" class="px-3 py-1.5 text-xs rounded-lg border border-slate-300 text-slate-700">
            Batal
          </button>
          <button
            @click="submitNewLead"
            :disabled="addingLead"
            class="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {{ addingLead ? 'Menyimpan...' : 'Simpan Lead' }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="confirmModal.open" class="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-sm p-5 space-y-4">
        <div class="flex items-start gap-3">
          <div class="w-9 h-9 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M10.29 3.86l-7.4 12.82A2 2 0 004.62 20h14.76a2 2 0 001.73-3.32l-7.4-12.82a2 2 0 00-3.42 0z" />
            </svg>
          </div>
          <div class="space-y-1">
            <h3 class="text-sm font-bold text-slate-800">{{ confirmModal.title }}</h3>
            <p class="text-xs text-slate-600 leading-relaxed">{{ confirmModal.message }}</p>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-1">
          <button
            @click="closeConfirmModal"
            :disabled="confirmModal.loading"
            class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            @click="executeConfirmModal"
            :disabled="confirmModal.loading"
            :class="[
              'px-3.5 py-1.5 text-xs font-medium rounded-lg text-white disabled:opacity-50',
              confirmModal.variant === 'danger'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-amber-600 hover:bg-amber-700'
            ]"
          >
            {{ confirmModal.loading ? 'Memproses...' : confirmModal.confirmText }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="callModalLead" class="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md p-5 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-slate-800">Catat Call — {{ callModalLead.name }}</h3>
          <button @click="callModalLead = null" class="text-xs text-slate-400 hover:text-slate-600">Tutup</button>
        </div>
        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-medium text-slate-700 mb-1">Hasil Call</label>
            <select v-model="callForm.result" @change="onCallResultChange" class="w-full px-3 py-2 border border-slate-300 rounded-lg">
              <option v-for="opt in STATUS_OPTIONS" :key="opt" :value="opt">{{ opt }}</option>
            </select>
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Catatan</label>
            <textarea
              v-model="callForm.note"
              rows="3"
              placeholder="Ringkasan hasil pembicaraan..."
              class="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
        </div>
        <div class="flex justify-end gap-2">
          <button @click="callModalLead = null" class="px-3 py-1.5 text-xs rounded-lg border border-slate-300 text-slate-700">
            Batal
          </button>
          <button
            @click="submitCall"
            :disabled="submittingModal"
            class="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50"
          >
            {{ submittingModal ? 'Menyimpan...' : 'Simpan Call' }}
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL CATAT ORDER -->
    <div v-if="orderModalLead" class="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md p-5 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-slate-800">Catat Order — {{ orderModalLead.name }}</h3>
          <button @click="orderModalLead = null" class="text-xs text-slate-400 hover:text-slate-600">Tutup</button>
        </div>
        <div v-if="modalError" class="bg-red-50 border border-red-200 text-red-700 rounded-lg p-2.5 text-xs">
          {{ modalError }}
        </div>
        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-medium text-slate-700 mb-1">No. SP (Wajib &amp; Unik)</label>
            <input v-model="orderForm.spNumber" type="text" placeholder="Contoh: SP-2026-0099" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Omset (Rp)</label>
            <input v-model.number="orderForm.amount" type="number" min="1" placeholder="Contoh: 25000000" class="w-full px-3 py-2 border border-slate-300 rounded-lg" />
          </div>
          <div class="relative">
            <label class="block font-medium text-slate-700 mb-1">Kebutuhan / Produk</label>
            <input
              v-model="orderForm.need"
              type="text"
              @focus="showProductDropdown = true"
              @input="showProductDropdown = true"
              @blur="closeProductDropdownDelayed"
              placeholder="Ketik untuk mencari produk Kencana..."
              class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            <div
              v-if="showProductDropdown && filteredKencanaProducts.length"
              class="absolute z-50 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-44 overflow-y-auto py-1"
            >
              <button
                v-for="prod in filteredKencanaProducts"
                :key="prod"
                type="button"
                @mousedown.prevent="selectKencanaProduct(prod)"
                class="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors"
              >
                {{ prod }}
              </button>
            </div>
          </div>
        </div>
        <div class="flex justify-end gap-2">
          <button @click="orderModalLead = null" class="px-3 py-1.5 text-xs rounded-lg border border-slate-300 text-slate-700">
            Batal
          </button>
          <button
            @click="submitOrder"
            :disabled="submittingModal"
            class="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-green-700 text-white hover:bg-green-800 disabled:opacity-50"
          >
            {{ submittingModal ? 'Menyimpan...' : 'Simpan Order' }}
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL DETAIL RIWAYAT -->
    <div v-if="detailModalLead" class="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-2xl p-5 space-y-4 max-h-[85vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 class="text-sm font-bold text-slate-800">{{ detailModalLead.name }}</h3>
            <p class="text-[11px] text-slate-500">{{ detailModalLead.leadCode }} • {{ detailModalLead.phoneNormalized || '-' }}</p>
          </div>
          <button @click="detailModalLead = null" class="text-xs text-slate-400 hover:text-slate-600">Tutup</button>
        </div>

        <div v-if="detailLoading" class="text-center py-6 text-xs text-slate-400">Memuat riwayat...</div>
        <div v-else-if="detailData" class="space-y-4 text-xs">
          <div v-if="detailData.isPenawaran || detailModalLead.isPenawaran" class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <h4 class="font-bold text-slate-700">Detail Form Penawaran</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <span class="text-[11px] text-slate-400 block">Nama</span>
                <span class="font-semibold text-slate-800">{{ detailData.lead?.name || detailModalLead.name || '-' }}</span>
              </div>
              <div>
                <span class="text-[11px] text-slate-400 block">Nomor Telepon</span>
                <span class="font-semibold text-slate-800">{{ detailData.lead?.phone || detailModalLead.phoneNormalized || '-' }}</span>
              </div>
              <div>
                <span class="text-[11px] text-slate-400 block">E-mail</span>
                <span class="font-semibold text-slate-800">{{ detailData.lead?.email || '-' }}</span>
              </div>
              <div>
                <span class="text-[11px] text-slate-400 block">Kota</span>
                <span class="font-semibold text-slate-800">{{ detailData.lead?.city || detailModalLead.location || '-' }}</span>
              </div>
              <div class="sm:col-span-2">
                <span class="text-[11px] text-slate-400 block">Produk yang dibutuhkan</span>
                <span class="font-semibold text-slate-800">{{ detailData.lead?.product || detailModalLead.need || '-' }}</span>
              </div>
            </div>
          </div>

          <div v-if="detailData.lead?.need" class="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <h4 class="font-bold text-slate-700 mb-1">Kebutuhan</h4>
            <p class="text-slate-700 whitespace-pre-wrap leading-relaxed">{{ detailData.lead.need }}</p>
          </div>

          <div>
            <h4 class="font-bold text-slate-700 mb-2">Riwayat Order ({{ detailData.orders.length }})</h4>
            <div v-if="!detailData.orders.length" class="text-slate-400">Belum ada order.</div>
            <div v-else class="overflow-x-auto rounded-lg border border-slate-200">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th class="px-3 py-2">Tanggal</th>
                    <th class="px-3 py-2">No. SP</th>
                    <th class="px-3 py-2">Apa yang Dibeli</th>
                    <th class="px-3 py-2 text-right">Omset</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr v-for="o in detailData.orders" :key="o.id" class="hover:bg-slate-50">
                    <td class="px-3 py-2 text-slate-500 whitespace-nowrap">{{ o.order_date || '-' }}</td>
                    <td class="px-3 py-2 font-mono font-semibold text-slate-800 whitespace-nowrap">{{ o.sp_number || '-' }}</td>
                    <td class="px-3 py-2 text-slate-700">{{ o.need || '-' }}</td>
                    <td class="px-3 py-2 text-right font-bold text-green-700 whitespace-nowrap">Rp {{ Number(o.amount || 0).toLocaleString('id-ID') }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h4 class="font-bold text-slate-700 mb-2">Riwayat Call ({{ detailData.contactLogs.length }})</h4>
            <div v-if="!detailData.contactLogs.length" class="text-slate-400">Belum ada riwayat call.</div>
            <div v-else class="space-y-1.5">
              <div v-for="c in detailData.contactLogs" :key="c.id" class="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <div class="flex justify-between font-semibold text-slate-700">
                  <span>{{ c.result }}</span>
                  <span class="text-slate-400">{{ c.call_date }}</span>
                </div>
                <p v-if="c.note" class="text-slate-600 mt-1">{{ c.note }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { useRoute } from 'vue-router'
import { INDONESIA_CITIES } from '@/data/indonesiaCities'
import ExcelJS from 'exceljs'
import {
  Award,
  Calendar,
  Download,
  Eye,
  Loader2,
  MapPin,
  Megaphone,
  Phone,
  PhoneCall,
  RefreshCw,
  ShoppingCart,
  Trash2,
  Upload,
  Users,
  Settings,
  TrendingUp,
} from 'lucide-vue-next'
import { crmExportUrl, crmFetch, crmTemplateUrl } from '@/services/crmApi'
import RegionSheet from './RegionSheet.vue'
import MetaLeadIntegrationPanel from './MetaLeadIntegrationPanel.vue'
import * as XLSX from 'xlsx'

const route = useRoute()
const MAIN_TABS = [
  { path: '/', label: 'Antrean Harian', icon: PhoneCall },
  { path: '/leads', label: 'Daftar Lead', icon: Users },
  { path: '/regions', label: 'Lembar Region', icon: MapPin },
  { path: '/dashboards/digital', label: 'Digital Marketing', icon: Megaphone },
  { path: '/dashboards/event', label: 'Event', icon: Calendar },
  { path: '/kpi', label: 'KPI & Insentif', icon: Award },
]
const UTILITY_TABS = [
  { path: '/import', label: 'Import Excel', icon: Upload },
  { path: '/integrations', label: 'Lead Integration', icon: Megaphone },
  { path: '/settings', label: 'Pengaturan', icon: Settings },
]
const activeTab = ref(
  (route.meta?.crmPath as string) || sessionStorage.getItem('crm_active_tab') || '/'
)
watch(activeTab, (val) => {
  if (val) sessionStorage.setItem('crm_active_tab', val)
})
watch(
  () => route.meta?.crmPath,
  (val) => {
    if (val) activeTab.value = val as string
  }
)
const crmPath = computed(() => activeTab.value)
const pageTitle = computed(() => 'Manajemen Leads & CRM')

const pageIcon = computed(() => {
  switch (crmPath.value) {
    case '/leads':
      return Users
    case '/dashboards/digital':
      return Megaphone
    case '/dashboards/event':
      return Calendar
    case '/kpi':
      return Award
    case '/import':
      return Upload
    default:
      return PhoneCall
  }
})

const pageSubtitle = computed(() => {
  switch (crmPath.value) {
    case '/leads':
      return 'Daftar seluruh prospek CRM beserta nomor ternormalisasi, PIC, dan riwayat order'
    case '/dashboards/digital':
      return 'Ringkasan performa lead, order, dan omset per source Digital Marketing'
    case '/dashboards/event':
      return 'Performa lead, konversi, dan omset per event offline'
    case '/kpi':
      return 'Perhitungan AR Sales, AR Call, poin KPI, dan estimasi insentif telemarketing'
    case '/import':
      return 'Unduh template dan kelola impor data prospek dari file Excel'
    case '/integrations':
      return 'Monitoring sinkronisasi Meta Lead Ads Webhook, Google Sheets fallback, dan log integrasi'
    default:
      return 'Antrean follow-up harian berdasarkan jadwal terlambat, hari ini, dan terjadwal'
  }
})

const exportUrl = computed(() => {
  const base = crmExportUrl()
  if (crmPath.value !== '/leads') return base
  const params = new URLSearchParams()
  if (leadLocationFilter.value !== 'ALL') params.set('lokasi', leadLocationFilter.value)
  if (leadSourceFilter.value !== 'ALL') params.set('source', leadSourceFilter.value)
  if (leadPicFilter.value !== 'ALL') params.set('pic', leadPicFilter.value)
  if (leadStatusFilter.value !== 'ALL') params.set('status', leadStatusFilter.value)
  if (leadSearch.value.trim()) params.set('search', leadSearch.value.trim())
  const qs = params.toString()
  return qs ? `${base}?${qs}` : base
})
function downloadTemplate(type: 'DM' | 'EVENT') {
  const headers =
    type === 'DM'
      ? ['Tanggal', 'Nama', 'No. HP', 'Lokasi', 'Sumber / Campaign', 'Kebutuhan']
      : ['Tanggal', 'Nama', 'No. HP', 'Lokasi', 'Nama Event', 'Kebutuhan']
  const sample =
    type === 'DM'
      ? ['2026-12-16', 'Contoh Customer', '081234567890', 'Surabaya', 'Instagram Ads', 'Rangka Atap']
      : ['2026-12-16', 'Contoh Customer', '081234567890', 'Sidoarjo', 'Pameran Kencana', 'Genteng Metal']
  const csv = [headers.join(','), sample.join(',')].join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = type === 'DM' ? 'Template_Import_DM.csv' : 'Template_Import_Event.csv'
  a.click()
  URL.revokeObjectURL(url)
}

const loading = ref(true)
const errorMsg = ref('')

const queueData = ref<any>(null)
const leadsData = ref<any>(null)
const dmData = ref<any>(null)
const eventData = ref<any>(null)
const kpiData = ref<any>(null)

const leadSearch = ref('')
const leadStatusFilter = ref('ALL')
const updatingLeadId = ref<number | null>(null)
// Disamakan dengan dropdown Status di sheet "DATABASE CALL & ORDER"
const STATUS_OPTIONS = ['Follow Up', 'Tanya Harga', 'Order', 'Invalid']
// Status lama (sebelum disamakan dengan sheet) dipetakan ke opsi terdekat
const LEGACY_STATUS_MAP: Record<string, string> = {
  'no order': 'Follow Up',
  waiting: 'Follow Up',
  visit: 'Follow Up',
  baru: 'Follow Up',
  baddebt: 'Invalid',
  selesai: 'Order',
}

function normalizeStatusForSelect(l: any): string {
  if (l?.isFinished) return 'Order'
  const raw = String(l?.status || '').trim()
  if (!raw) return 'Follow Up'
  const match = STATUS_OPTIONS.find((opt) => opt.toLowerCase() === raw.toLowerCase())
  return match || LEGACY_STATUS_MAP[raw.toLowerCase()] || raw
}

const callModalLead = ref<any>(null)
const KENCANA_PRODUCTS = [
  'Rangka Atap Baja Ringan (Truss)',
  'Canal C / C-Channel',
  'Reng Baja Ringan',
  'Genteng Metal',
  'Genteng Metal Pasir (Stone Coated)',
  'Atap Spandek / Galvalum',
  'Atap Spandek Pasir',
  'Bondek / Decking',
  'Wiremesh',
  'Hollow Plafon',
  'Furing Plafon',
  'Plafon PVC / Para-Para',
  'Pagar BRC',
  'Insulasi / Aluminium Foil',
  'Nok / Bubungan',
  'Talang Jurai',
  'Sekrup & Aksesoris Baja Ringan',
]
const productOptions = ref<string[]>([...KENCANA_PRODUCTS])
const showProductDropdown = ref(false)
const filteredKencanaProducts = computed(() => {
  const q = (orderForm.value.need || '').toLowerCase().trim()
  if (!q) return productOptions.value
  return productOptions.value.filter((p) => p.toLowerCase().includes(q))
})
async function loadAdminProducts() {
  try {
    const res = await fetch('/api-laravel/api/v1/public/products?per_page=200')
    if (!res.ok) return
    const json = await res.json()
    const items = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : []
    const names = items
      .map((p: any) => String(p?.name || p?.title || '').trim())
      .filter((n: string) => n.length > 0)
    if (names.length) {
      productOptions.value = Array.from(new Set([...names, ...KENCANA_PRODUCTS]))
    }
  } catch {
    // keep fallback list
  }
}
function selectKencanaProduct(prod: string) {
  orderForm.value.need = prod
  showProductDropdown.value = false
}
function closeProductDropdownDelayed() {
  window.setTimeout(() => {
    showProductDropdown.value = false
  }, 150)
}

const showAddCityDropdown = ref(false)
const showEditCityDropdown = ref(false)
function filterCities(query: string): string[] {
  const q = (query || '').toLowerCase().trim()
  if (!q) return INDONESIA_CITIES.slice(0, 50)
  return INDONESIA_CITIES.filter((c) => c.toLowerCase().includes(q)).slice(0, 50)
}
function closeCityDropdownDelayed(target: 'add' | 'edit') {
  window.setTimeout(() => {
    if (target === 'add') showAddCityDropdown.value = false
    else showEditCityDropdown.value = false
  }, 150)
}

// Disamakan dengan dropdown Sumber di sheet "DATABASE CALL & ORDER"
const SOURCE_OPTIONS = [
  'Instagram Ads',
  'Organic Social Media',
  'Event Offline',
  'Customer Walk In',
  'Launcher',
  'Customer Umum',
  'Tiktok DM',
  'Tiktok Live',
  'Facebook',
  'Kalkulator Website',
  'Chatbot',
  'Google Ads',
]
const SHEET_SOURCES = [
  'Chatbot',
  'Customer Umum',
  'Customer Walk In',
  'Database Kencana',
  'Digital Marketing',
  'Event Marketing',
  'Event Offline',
  'Facebook Ads',
  'Google Ads',
  'Instagram Ads',
  'Kalkulator Website',
  'Launcher',
  'Organic Social Media',
  'Penawaran',
  'Tiktok DM',
  'Tiktok Live',
  'Website',
]
const addLeadSourceOptions = computed(() => {
  const set = new Set<string>([...SOURCE_OPTIONS, ...SHEET_SOURCES])
  for (const l of leadsData.value?.leads || []) {
    if (l.source?.name) set.add(l.source.name)
  }
  const current = editLeadTarget.value?.source?.name
  if (current) set.add(current)
  return Array.from(set).sort((a, b) => a.localeCompare(b))
})

const authStore = useAuthStore()
const myDueFollowUps = computed(() => {
  const due = [...(queueData.value?.terlambat || []), ...(queueData.value?.hariIni || [])]
  const myId = authStore.user?.id
  const myName = (authStore.user?.name || '').toLowerCase().trim()
  return due.filter((l: any) => {
    if (myId && l.pic?.id === myId) return true
    if (myName && (l.pic?.name || '').toLowerCase().trim() === myName) return true
    return false
  })
})

function formatShortDate(val: string) {
  if (!val) return ''
  const d = new Date(val)
  if (isNaN(d.getTime())) return String(val).slice(0, 10)
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

const editLeadTarget = ref<any>(null)
const editLeadForm = ref({ name: '', phone: '', location: '', sourceName: 'Customer Umum' })
function openEditLeadModal(l: any) {
  modalError.value = ''
  editLeadTarget.value = l
  editLeadForm.value = {
    name: l.name || '',
    phone: l.phoneNormalized || l.phone_raw || '',
    location: l.location || '',
    sourceName: l.source?.name || 'Customer Umum',
  }
}
async function submitEditLead() {
  if (!editLeadTarget.value) return
  if (!editLeadForm.value.name.trim() || !editLeadForm.value.phone.trim()) {
    modalError.value = 'Nama dan No. HP wajib diisi.'
    return
  }
  addingLead.value = true
  modalError.value = ''
  const r = await crmFetch(`/leads/${editLeadTarget.value.id}`, {
    method: 'PUT',
    body: JSON.stringify(editLeadForm.value),
  })
  addingLead.value = false
  if (r.ok) {
    editLeadTarget.value = null
    await loadData()
  } else {
    modalError.value = (r.data as any)?.error || (r.data as any)?.message || 'Gagal mengubah lead'
  }
}
const confirmModal = ref<{
  open: boolean
  title: string
  message: string
  confirmText: string
  variant: 'warning' | 'danger'
  loading: boolean
  onConfirm: (() => Promise<void>) | null
}>({
  open: false,
  title: '',
  message: '',
  confirmText: 'Ya, Lanjutkan',
  variant: 'warning',
  loading: false,
  onConfirm: null,
})

function openConfirmModal(opts: {
  title: string
  message: string
  confirmText?: string
  variant?: 'warning' | 'danger'
  onConfirm: () => Promise<void>
}) {
  confirmModal.value = {
    open: true,
    title: opts.title,
    message: opts.message,
    confirmText: opts.confirmText || 'Ya, Lanjutkan',
    variant: opts.variant || 'warning',
    loading: false,
    onConfirm: opts.onConfirm,
  }
}

function closeConfirmModal() {
  if (confirmModal.value.loading) return
  confirmModal.value.open = false
  confirmModal.value.onConfirm = null
}

async function executeConfirmModal() {
  if (!confirmModal.value.onConfirm || confirmModal.value.loading) return
  confirmModal.value.loading = true
  try {
    await confirmModal.value.onConfirm()
    confirmModal.value.open = false
    confirmModal.value.onConfirm = null
  } finally {
    confirmModal.value.loading = false
  }
}

function deleteLeadItem(l: any) {
  openConfirmModal({
    title: 'Hapus Lead',
    message: `Apakah Anda yakin ingin menghapus lead "${l.name}"?`,
    confirmText: 'Hapus',
    variant: 'danger',
    onConfirm: async () => {
      const r = await crmFetch(`/leads/${l.id}`, { method: 'DELETE' })
      if (r.ok) {
        await loadData()
      } else {
        errorMsg.value = (r.data as any)?.error || 'Gagal menghapus lead'
      }
    },
  })
}

const showAddLeadModal = ref(false)
const customSourceName = ref('')
const addingLead = ref(false)
const addLeadForm = ref({
  name: '',
  phone: '',
  location: '',
  need: '',
  sourceName: 'Customer Umum',
  status: 'Follow Up',
  customerIdText: '',
  claimSelf: true,
})
function openAddLeadModal() {
  modalError.value = ''
  customSourceName.value = ''
  addLeadForm.value = {
    name: '',
    phone: '',
    location: '',
    need: '',
    sourceName: 'Customer Umum',
    status: 'Follow Up',
    customerIdText: '',
    claimSelf: true,
  }
  showAddLeadModal.value = true
}
async function submitNewLead() {
  if (!addLeadForm.value.name.trim() || !addLeadForm.value.phone.trim()) {
    modalError.value = 'Nama dan No. HP wajib diisi.'
    return
  }
  const finalSource =
    addLeadForm.value.sourceName === '__CUSTOM__'
      ? customSourceName.value.trim()
      : addLeadForm.value.sourceName
  if (!finalSource) {
    modalError.value = 'Nama source baru wajib diisi.'
    return
  }
  addingLead.value = true
  modalError.value = ''
  const r = await crmFetch('/leads', {
    method: 'POST',
    body: JSON.stringify({ ...addLeadForm.value, sourceName: finalSource }),
  })
  addingLead.value = false
  if (r.ok) {
    showAddLeadModal.value = false
    await loadData()
  } else {
    modalError.value = (r.data as any)?.error || (r.data as any)?.message || 'Gagal menambah lead'
  }
}

const callForm = ref({ result: 'Follow Up', note: '' })
const orderModalLead = ref<any>(null)
const orderForm = ref({ spNumber: '', amount: 0, need: '' })
const detailModalLead = ref<any>(null)
const detailData = ref<any>(null)
const detailLoading = ref(false)
const submittingModal = ref(false)
const modalError = ref('')

const hasCurrentData = computed(() => {
  switch (crmPath.value) {
    case '/':
      return !!queueData.value
    case '/leads':
      return !!leadsData.value
    case '/dashboards/digital':
      return !!dmData.value
    case '/dashboards/event':
      return !!eventData.value
    case '/kpi':
      return !!kpiData.value
    default:
      return true
  }
})

const maxDmOmset = computed(() => {
  const list = dmData.value?.bySource || []
  return list.reduce((m: number, s: any) => Math.max(m, Number(s.omset || 0)), 0)
})

const kpiSourceMode = ref<'imported' | 'live'>('imported')
const kpiMonthFilter = ref<number | 'ALL'>('ALL')
const kpiImporting = ref(false)
const kpiFileInput = ref<HTMLInputElement | null>(null)

const kpiImportedMonths = computed(() => {
  const list = kpiData.value?.importedRows || []
  const map = new Map<number, string>()
  for (const r of list) {
    if (!map.has(r.month)) map.set(r.month, r.monthLabel)
  }
  return Array.from(map.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([month, monthLabel]) => ({ month, monthLabel }))
})

const activeKpiRows = computed(() => {
  const imported = kpiData.value?.importedRows || []
  if (kpiSourceMode.value === 'imported' && imported.length) {
    if (kpiMonthFilter.value !== 'ALL') {
      return imported.filter((r: any) => Number(r.month) === Number(kpiMonthFilter.value))
    }
    const byPic = new Map<string, any>()
    for (const r of imported) {
      const key = r.picName
      if (!byPic.has(key)) {
        byPic.set(key, {
          picId: key,
          picName: key,
          salesRealization: 0,
          salesTarget: 150000000,
          arSalesSum: 0,
          callRealization: 0,
          callTarget: 2500,
          arCallSum: 0,
          poinSum: 0,
          incentiveAmount: 0,
          count: 0,
        })
      }
      const acc = byPic.get(key)
      acc.salesRealization += Number(r.salesRealization || 0)
      acc.arSalesSum += Number(r.arSales || 0)
      acc.callRealization += Number(r.callRealization || 0)
      acc.arCallSum += Number(r.arCall || 0)
      acc.poinSum += Number(r.poin || 0)
      acc.incentiveAmount += Number(r.incentiveAmount || 0)
      acc.count += 1
    }
    return Array.from(byPic.values()).map((acc) => ({
      picId: acc.picId,
      picName: acc.picName,
      salesRealization: acc.salesRealization,
      salesTarget: acc.salesTarget * acc.count,
      arSales: acc.count ? Number((acc.arSalesSum / acc.count).toFixed(1)) : 0,
      callRealization: acc.callRealization,
      callTarget: acc.callTarget * acc.count,
      arCall: acc.count ? Number((acc.arCallSum / acc.count).toFixed(1)) : 0,
      poin: acc.count ? Number((acc.poinSum / acc.count).toFixed(1)) : 0,
      incentiveAmount: acc.incentiveAmount,
    }))
  }
  return kpiData.value?.rows || []
})

function exportKpiExcel() {
  const rows = activeKpiRows.value
  if (!rows.length) return
  const periodLabel =
    kpiSourceMode.value === 'imported'
      ? kpiMonthFilter.value === 'ALL'
        ? 'Semua_Bulan_2026'
        : (kpiImportedMonths.value.find((m) => m.month === Number(kpiMonthFilter.value))?.monthLabel || 'Bulan').replace(/\s+/g, '_')
      : 'Live_CRM'

  const sheetData = rows.map((r: any) => ({
    'Nama PIC': r.picName,
    'Target Sales (Rp)': Number(r.salesTarget || 0),
    'Realisasi Sales (Rp)': Number(r.salesRealization || 0),
    'AR Sales (%)': Number(r.arSales || 0),
    'Target Call': Number(r.callTarget || 0),
    'Realisasi Call': Number(r.callRealization || 0),
    'AR Call (%)': Number(r.arCall || 0),
    'Poin': Number(r.poin || 0),
    'Insentif (Rp)': Number(r.incentiveAmount || 0),
  }))

  const ws = XLSX.utils.json_to_sheet(sheetData)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'KPI Telemarketing')
  XLSX.writeFile(wb, `KPI_Telemarketing_${periodLabel}.xlsx`)
}

async function handleKpiExcelUpload(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  kpiImporting.value = true
  try {
    const buf = await file.arrayBuffer()
    const wb = XLSX.read(buf, { type: 'array' })
    const sheetName = wb.SheetNames.find(
      (n) => n.trim().toUpperCase() === 'LAPORAN CAPAIAN TELEMARKETING'
    )
    if (!sheetName) {
      errorMsg.value = 'Sheet "LAPORAN CAPAIAN TELEMARKETING" tidak ditemukan di file Excel.'
      return
    }
    const ws = wb.Sheets[sheetName]
    const aoa: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: 0 })
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ]
    const blockRows = [3, 9, 15, 21]
    const blockCols = [1, 6, 11]
    const parsedRows: any[] = []

    blockRows.forEach((rIdx, br) => {
      blockCols.forEach((cIdx, bc) => {
        const monthNum = br * 3 + bc + 1
        const rawMonth = String(aoa[rIdx]?.[cIdx] || '').trim()
        const monthLabel = rawMonth || `${monthNames[monthNum - 1]} 2026`
        const nextBlockRow = blockRows[br + 1] ?? aoa.length
        for (let r = rIdx + 2; r < nextBlockRow; r++) {
          const row = aoa[r] || []
          const picName = String(row[0] || '').trim()
          if (!picName || picName === '0' || /^(total|jumlah|grand\s*total)/i.test(picName)) continue
          const salesRealization = Number(row[cIdx] || 0) || 0
          let arSales = Number(row[cIdx + 1] || 0) || 0
          if (arSales > 0 && arSales <= 2) arSales = Number((arSales * 100).toFixed(2))
          const callRealization = Math.round(Number(row[cIdx + 2] || 0) || 0)
          let arCall = Number(row[cIdx + 3] || 0) || 0
          if (arCall > 0 && arCall <= 2) arCall = Number((arCall * 100).toFixed(2))
          const poin = Number(row[cIdx + 4] || 0) || 0
          parsedRows.push({
            month: monthNum,
            monthLabel,
            picName,
            salesRealization,
            arSales,
            callRealization,
            arCall,
            poin,
          })
        }
      })
    })

    if (!parsedRows.length) {
      errorMsg.value = 'Tidak ada data KPI yang dapat dibaca dari sheet tersebut.'
      return
    }

    const res = await crmFetch('/kpi/import', {
      method: 'POST',
      body: JSON.stringify({ year: 2026, rows: parsedRows }),
    })
    if (!res.ok) {
      errorMsg.value = 'Gagal menyimpan data KPI ke server.'
      return
    }
    errorMsg.value = ''
    kpiSourceMode.value = 'imported'
    const kpiRes = await crmFetch('/kpi')
    if (kpiRes.ok) kpiData.value = kpiRes.data
  } catch (err) {
    console.error(err)
    errorMsg.value = 'Gagal membaca file Excel KPI.'
  } finally {
    kpiImporting.value = false
    input.value = ''
  }
}

const avgKpiPoin = computed(() => {
  const rows = activeKpiRows.value
  if (!rows.length) return 0
  const total = rows.reduce((s: number, r: any) => s + Number(r.poin || 0), 0)
  return (total / rows.length).toFixed(1)
})

const leadLocationFilter = ref('ALL')
const leadSourceFilter = ref('ALL')
const leadPicFilter = ref('ALL')

const DM_SOURCE_NAMES = new Set([
  'Digital Marketing',
  'Facebook',
  'Facebook Ads',
  'Instagram',
  'Instagram Ads',
  'Google Ads',
  'Website',
  'Organic',
  'Sosmed',
])
const dmPage = ref(1)
const dmLeads = computed(() => {
  const list = leadsData.value?.leads || []
  return list.filter((l: any) => DM_SOURCE_NAMES.has(l.source?.name || ''))
})
const dmTotalPages = computed(() => Math.max(1, Math.ceil(dmLeads.value.length / LEAD_PAGE_SIZE)))
const paginatedDmLeads = computed(() => {
  const start = (dmPage.value - 1) * LEAD_PAGE_SIZE
  return dmLeads.value.slice(start, start + LEAD_PAGE_SIZE)
})

const leadTotalPages = computed(() => Math.max(1, Math.ceil(filteredLeads.value.length / LEAD_PAGE_SIZE)))

const paginatedLeads = computed(() => {
  const start = (leadPage.value - 1) * LEAD_PAGE_SIZE
  return filteredLeads.value.slice(start, start + LEAD_PAGE_SIZE)
})

const leadLocations = computed(() => {
  const set = new Set<string>()
  for (const l of leadsData.value?.leads || []) {
    const loc = (l.location || '').trim()
    if (loc && loc !== '-') set.add(loc)
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b))
})

const leadSources = computed(() => {
  const set = new Set<string>(SHEET_SOURCES)
  for (const l of leadsData.value?.leads || []) {
    if (l.source?.name) set.add(l.source.name)
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b))
})

const groupedLeadSources = computed(() => {
  const groups: Record<string, string[]> = {
    'Ads & Digital': [],
    'Social Media': [],
    'Website & Tools': [],
    'Event & Offline': [],
    'Lainnya': [],
  }
  for (const src of leadSources.value) {
    const s = src.toLowerCase()
    if (s.includes('ads') || s.includes('digital')) {
      groups['Ads & Digital'].push(src)
    } else if (s.includes('tiktok') || s.includes('instagram') || s.includes('facebook') || s.includes('social')) {
      groups['Social Media'].push(src)
    } else if (s.includes('website') || s.includes('chatbot') || s.includes('kalkulator') || s.includes('launcher') || s.includes('penawaran')) {
      groups['Website & Tools'].push(src)
    } else if (s.includes('event') || s.includes('walk in') || s.includes('database') || s.includes('customer')) {
      groups['Event & Offline'].push(src)
    } else {
      groups['Lainnya'].push(src)
    }
  }
  return Object.entries(groups)
    .filter(([, items]) => items.length > 0)
    .map(([label, items]) => ({ label, items }))
})

const leadPics = computed(() => {
  const set = new Set<string>()
  for (const l of leadsData.value?.leads || []) {
    if (l.pic?.name) set.add(l.pic.name)
  }
  return Array.from(set).sort()
})

const leadQuickView = ref<'ALL' | 'UNCLAIMED' | 'READY' | 'INCOMPLETE'>('ALL')
const leadPage = ref(1)
const LEAD_PAGE_SIZE = 25

watch([leadQuickView, leadSearch, leadLocationFilter, leadSourceFilter, leadPicFilter, leadStatusFilter], () => {
  leadPage.value = 1
})

const leadViewCounts = computed(() => {
  const list = leadsData.value?.leads || []
  let unclaimed = 0
  let ready = 0
  let incomplete = 0
  for (const l of list) {
    if (!l.pic?.name) unclaimed++
    if (l.phoneNormalized) ready++
    else incomplete++
  }
  return { all: list.length, unclaimed, ready, incomplete }
})

const filteredLeads = computed(() => {
  const list = leadsData.value?.leads || []
  const q = leadSearch.value.trim().toLowerCase()
  return list.filter((l: any) => {
    if (leadQuickView.value === 'UNCLAIMED' && l.pic?.name) return false
    if (leadQuickView.value === 'READY' && !l.phoneNormalized) return false
    if (leadQuickView.value === 'INCOMPLETE' && l.phoneNormalized) return false
    const statusText = l.status || (l.isFinished ? 'Selesai' : '')
    if (leadStatusFilter.value !== 'ALL') {
      if (leadStatusFilter.value === 'Order') {
        if (statusText !== 'Order' && !l.isFinished && !(l.orderCount > 0)) return false
      } else if (statusText !== leadStatusFilter.value) {
        return false
      }
    }
    if (leadLocationFilter.value !== 'ALL' && (l.location || '').trim() !== leadLocationFilter.value) {
      return false
    }
    if (leadSourceFilter.value !== 'ALL' && (l.source?.name || '-') !== leadSourceFilter.value) {
      return false
    }
    if (leadPicFilter.value !== 'ALL' && (l.pic?.name || '-') !== leadPicFilter.value) {
      return false
    }
    if (!q) return true
    return (
      (l.leadCode || '').toLowerCase().includes(q) ||
      (l.name || '').toLowerCase().includes(q) ||
      (l.phoneNormalized || '').toLowerCase().includes(q) ||
      (l.location || '').toLowerCase().includes(q) ||
      (l.source?.name || '').toLowerCase().includes(q)
    )
  })
})

function statusBadge(status: string, isFinished?: boolean) {
  if (isFinished) return 'bg-green-100 text-green-700'
  switch ((status || '').toUpperCase()) {
    case 'ORDER':
      return 'bg-green-100 text-green-700'
    case 'NO ORDER':
      return 'bg-slate-100 text-slate-700'
    case 'FOLLOW UP':
    case 'WAITING':
      return 'bg-amber-100 text-amber-700'
    case 'TANYA HARGA':
      return 'bg-purple-100 text-purple-700'
    case 'VISIT':
    case 'VALID':
      return 'bg-blue-100 text-blue-700'
    case 'INVALID':
    case 'BADDEBT':
      return 'bg-red-100 text-red-700'
    default:
      return 'bg-slate-100 text-slate-700'
  }
}

async function updateLeadStatus(lead: any, newStatus: string) {
  updatingLeadId.value = lead.id
  errorMsg.value = ''
  const r = await crmFetch(`/leads/${lead.id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status: newStatus }),
  })
  if (r.ok && r.data) {
    lead.status = (r.data as any).status
    lead.isFinished = (r.data as any).isFinished
    lead.isInvalid = (r.data as any).isInvalid
  } else {
    errorMsg.value = (r.data as any)?.error || 'Gagal mengubah status lead'
  }
  updatingLeadId.value = null
}

function openCallModal(lead: any) {
  callModalLead.value = lead
  callForm.value = { result: 'Follow Up', note: '' }
}

async function submitCall() {
  if (!callModalLead.value) return
  submittingModal.value = true
  const r = await crmFetch(`/leads/${callModalLead.value.id}/call`, {
    method: 'POST',
    body: JSON.stringify(callForm.value),
  })
  submittingModal.value = false
  if (r.ok) {
    callModalLead.value = null
    await loadData()
  } else {
    errorMsg.value = (r.data as any)?.error || 'Gagal mencatat call'
  }
}

function onCallResultChange() {
  if (callForm.value.result?.toUpperCase() === 'ORDER' && callModalLead.value) {
    const lead = callModalLead.value
    callModalLead.value = null
    openOrderModal(lead)
  }
}
function openOrderModal(lead: any) {
  orderModalLead.value = lead
  modalError.value = ''
  orderForm.value = { spNumber: '', amount: 0, need: lead.need || '' }
}

async function submitOrder() {
  if (!orderModalLead.value) return
  submittingModal.value = true
  modalError.value = ''
  const r = await crmFetch(`/leads/${orderModalLead.value.id}/order`, {
    method: 'POST',
    body: JSON.stringify(orderForm.value),
  })
  submittingModal.value = false
  if (r.ok) {
    orderModalLead.value = null
    await loadData()
  } else {
    modalError.value = (r.data as any)?.error || 'Gagal mencatat order'
  }
}

async function openDetailModal(lead: any) {
  detailModalLead.value = lead
  detailData.value = null
  detailLoading.value = true
  const r = await crmFetch(`/leads/${lead.id}`)
  detailLoading.value = false
  if (r.ok) {
    detailData.value = r.data
  }
}

async function loadData() {
  if (!hasCurrentData.value) {
    loading.value = true
  }
  errorMsg.value = ''

  const path = crmPath.value
  if (path === '/') {
    const r = await crmFetch('/telemarketing/queue')
    if (r.ok) queueData.value = r.data
    else errorMsg.value = (r.data as any)?.error || 'Gagal memuat antrean'
  } else if (path === '/leads') {
    const r = await crmFetch('/leads?page=1&pageSize=5000')
    if (r.ok) leadsData.value = r.data
    else errorMsg.value = (r.data as any)?.error || 'Gagal memuat daftar lead'
  } else if (path === '/dashboards/digital') {
    const r = await crmFetch('/dashboards/digital')
    if (r.ok) dmData.value = r.data
    else errorMsg.value = (r.data as any)?.error || 'Gagal memuat dashboard DM'
  } else if (path === '/dashboards/event') {
    const r = await crmFetch('/dashboards/event')
    if (r.ok) eventData.value = r.data
    else errorMsg.value = (r.data as any)?.error || 'Gagal memuat dashboard Event'
  } else if (path === '/kpi') {
    const r = await crmFetch('/kpi')
    if (r.ok) kpiData.value = r.data
    else errorMsg.value = (r.data as any)?.error || 'Gagal memuat KPI'
  } else if (path === '/settings') {
    const r = await crmFetch('/settings')
    if (r.ok && (r.data as any)?.settings) {
      settingsForm.value = { ...settingsForm.value, ...(r.data as any).settings }
    } else {
      errorMsg.value = (r.data as any)?.error || 'Gagal memuat pengaturan'
    }
  }

  loading.value = false
}

const settingsForm = ref({
  follow_up_interval_months: 3,
  max_orders_before_stop: 3,
  daily_call_target: 100,
  monthly_call_target: 2500,
  monthly_sales_target: 150000000,
  kpi_weight_sales: 50,
  kpi_weight_call: 50,
  incentive_min_ar: 85,
  incentive_zero_below: 70,
  incentive_index: 0.10,
  max_reasonable_order_amount: 5000000000,
})
const settingsSaving = ref(false)
const settingsMsg = ref('')

async function saveSettings() {
  settingsSaving.value = true
  settingsMsg.value = ''
  const r = await crmFetch('/settings', {
    method: 'PUT',
    body: JSON.stringify(settingsForm.value),
  })
  settingsSaving.value = false
  if (r.ok) {
    settingsMsg.value = 'Pengaturan berhasil disimpan.'
  } else {
    errorMsg.value = (r.data as any)?.error || 'Gagal menyimpan pengaturan'
  }
}

const queueSearch = ref('')
const queueYearFilter = ref('all')
const queuePage = ref(1)
const queuePageSize = ref(25)
const queueBucketFilter = ref<'all' | 'terlambat' | 'hariIni' | 'terjadwal'>('all')
const queueSourceFilter = ref('all')
const queueStatusFilter = ref('all')
const queuePicFilter = ref('all')

const getLeadPicName = (l: any): string => {
  return l.telemarketer?.name || (typeof l.pic === 'object' ? l.pic?.name : l.pic) || '-'
}

const queuePics = computed(() => {
  const set = new Set<string>()
  for (const l of allQueueItems.value) {
    const pic = getLeadPicName(l)
    if (pic && pic !== '-') set.add(pic)
  }
  return Array.from(set).sort()
})

const allQueueItems = computed(() => {
  if (!queueData.value) return []
  return [
    ...queueData.value.terlambat.map((l: any) => ({
      ...l,
      _bucket: 'terlambat',
      _bucketLabel: 'Terlambat',
      _bucketBadge: 'bg-red-100 text-red-700',
    })),
    ...queueData.value.hariIni.map((l: any) => ({
      ...l,
      _bucket: 'hariIni',
      _bucketLabel: 'Hari Ini',
      _bucketBadge: 'bg-amber-100 text-amber-700',
    })),
    ...queueData.value.terjadwal.map((l: any) => ({
      ...l,
      _bucket: 'terjadwal',
      _bucketLabel: 'Terjadwal',
      _bucketBadge: 'bg-blue-100 text-blue-700',
    })),
  ]
})

const queueSources = computed(() => {
  const set = new Set<string>(SHEET_SOURCES)
  for (const item of allQueueItems.value) {
    if (item.source?.name) set.add(item.source.name)
  }
  return Array.from(set).sort()
})

const queueYears = computed(() => {
  const set = new Set<string>()
  for (const item of allQueueItems.value) {
    const raw = item.nextFollowUpAt || item.leadDate || item.createdAt || ''
    const yr = String(raw).slice(0, 4)
    if (/^\d{4}$/.test(yr)) set.add(yr)
  }
  return Array.from(set).sort((a, b) => b.localeCompare(a))
})

const filteredQueueItems = computed(() => {
  const q = queueSearch.value.trim().toLowerCase()
  return allQueueItems.value.filter((l: any) => {
    if (queueBucketFilter.value !== 'all' && l._bucket !== queueBucketFilter.value) return false
    if (queueYearFilter.value !== 'all') {
      const raw = l.nextFollowUpAt || l.leadDate || l.createdAt || ''
      if (String(raw).slice(0, 4) !== queueYearFilter.value) return false
    }
    if (queueSourceFilter.value !== 'all' && (l.source?.name || '-') !== queueSourceFilter.value) return false
    if (queuePicFilter.value !== 'all' && getLeadPicName(l) !== queuePicFilter.value) return false
    const st = l.status || (l.isFinished ? 'Selesai' : '')
    if (queueStatusFilter.value !== 'all') {
      if (queueStatusFilter.value === 'Order') {
        if (st !== 'Order' && !l.isFinished && !(l.orderCount > 0)) return false
      } else if (st !== queueStatusFilter.value) {
        return false
      }
    }
    if (q) {
      const hay = `${l.leadCode || ''} ${l.name || ''} ${l.phoneNormalized || ''}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

const queueTotalPages = computed(() => Math.max(1, Math.ceil(filteredQueueItems.value.length / queuePageSize.value)))

const paginatedQueueItems = computed(() => {
  const start = (queuePage.value - 1) * queuePageSize.value
  return filteredQueueItems.value.slice(start, start + queuePageSize.value)
})

watch([queueSearch, queueBucketFilter, queueYearFilter, queueSourceFilter, queueStatusFilter, queuePicFilter, queuePageSize], () => {
  queuePage.value = 1
})

const PIC_BADGE_COLORS = [
  'bg-blue-100 text-blue-800 border-blue-200',
  'bg-pink-100 text-pink-800 border-pink-200',
  'bg-purple-100 text-purple-800 border-purple-200',
  'bg-emerald-100 text-emerald-800 border-emerald-200',
  'bg-cyan-100 text-cyan-800 border-cyan-200',
  'bg-amber-100 text-amber-800 border-amber-200',
  'bg-teal-100 text-teal-800 border-teal-200',
  'bg-orange-100 text-orange-800 border-orange-200',
]

function picBadgeClass(name?: string | null) {
  if (!name) return PIC_BADGE_COLORS[0]
  const lower = name.toLowerCase()
  if (lower.includes('adel')) return PIC_BADGE_COLORS[0]
  if (lower.includes('wawa')) return PIC_BADGE_COLORS[1]
  if (lower.includes('acha')) return PIC_BADGE_COLORS[2]
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  }
  return PIC_BADGE_COLORS[hash % PIC_BADGE_COLORS.length]
}

async function claimLead(lead: any) {
  updatingLeadId.value = lead.id
  errorMsg.value = ''
  const r = await crmFetch(`/leads/${lead.id}/claim`, {
    method: 'POST',
  })
  updatingLeadId.value = null
  if (r.ok) {
    lead.pic = (r.data as any)?.pic || null
  } else {
    errorMsg.value = (r.data as any)?.error || 'Gagal mengambil lead'
    await loadData()
  }
}

function unclaimLead(lead: any) {
  openConfirmModal({
    title: 'Batalkan Ambil Lead',
    message: `Apakah Anda yakin tidak jadi mengambil lead "${lead.name}"?`,
    confirmText: 'Ya, Batalkan',
    variant: 'warning',
    onConfirm: async () => {
      await updateLeadPic(lead, '')
    },
  })
}

async function updateLeadPic(lead: any, picIdStr: string) {
  updatingLeadId.value = lead.id
  errorMsg.value = ''
  const pic_id = picIdStr ? Number(picIdStr) : null
  const r = await crmFetch(`/leads/${lead.id}/pic`, {
    method: 'PATCH',
    body: JSON.stringify({ pic_id }),
  })
  updatingLeadId.value = null
  if (r.ok) {
    lead.pic = (r.data as any)?.pic || null
  } else {
    errorMsg.value = (r.data as any)?.error || 'Gagal memperbarui PIC lead'
  }
}

const importFileName = ref('')
const importSheetNames = ref<string[]>([])
const importSelectedSheet = ref('')
const importWorkbook = ref<XLSX.WorkBook | null>(null)
const importLoading = ref(false)
const importCommitting = ref(false)
const importError = ref('')
const importSuccess = ref('')
const importPreviewData = ref<{
  summary: { total: number; valid: number; duplicates: number; invalid: number }
  valid: Array<{ row: number; name: string; phone: string; location: string; need: string; source?: string }>
  duplicates: Array<{ row: number; name: string; phone: string; reason: string }>
  invalid: Array<{ row: number; name: string; phone: string; reason: string }>
} | null>(null)

function pickField(row: Record<string, any>, candidates: string[]): string {
  for (const key of Object.keys(row)) {
    const norm = key.trim().toLowerCase().replace(/[\s._-]+/g, '')
    if (candidates.includes(norm)) {
      const val = row[key]
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        return String(val).trim()
      }
    }
  }
  return ''
}

async function parseSelectedImportSheet() {
  if (!importWorkbook.value || !importSelectedSheet.value) return
  importLoading.value = true
  importError.value = ''
  importSuccess.value = ''
  importPreviewData.value = null

  try {
    const sheet = importWorkbook.value.Sheets[importSelectedSheet.value]
    const matrix = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1, defval: '' })
    let headerRowIdx = 0
    for (let i = 0; i < Math.min(matrix.length, 10); i++) {
      const cells = (matrix[i] || []).map((c: any) =>
        String(c ?? '').trim().toLowerCase().replace(/[\s._-]+/g, '')
      )
      if (
        cells.some((c) => ['namacustomer', 'nama', 'name'].includes(c)) &&
        cells.some((c) => ['contact', 'kontak', 'nohp', 'phone', 'telepon', 'nomortelepon', 'hp', 'wa'].includes(c))
      ) {
        headerRowIdx = i
        break
      }
    }
    const rawRows = XLSX.utils.sheet_to_json<Record<string, any>>(sheet, {
      defval: '',
      range: headerRowIdx,
    })
    const mappedRows = rawRows
      .map((r) => ({
        name: pickField(r, ['nama', 'name', 'namacustomer', 'customer', 'prospek', 'namalengkap']),
        phone: pickField(r, ['contact', 'kontak', 'nohp', 'phone', 'telepon', 'nomortelepon', 'hp', 'wa', 'whatsapp', 'nowa', 'telp']),
        location: pickField(r, ['lokasi', 'kota', 'location', 'city', 'kabupaten', 'daerah', 'alamat']),
        need: pickField(r, ['kebutuhan', 'need', 'produk', 'keterangan', 'catatan', 'notes']),
        customer_type: pickField(r, ['customertype', 'tipepelanggan', 'jeniscustomer', 'kategori']),
        prospek_type: pickField(r, ['prospektype', 'tipeprospek', 'source', 'sumber', 'channel', 'media']),
        tanggal: pickField(r, ['tanggal', 'date', 'tgl', 'entrydate', 'tanggalmasuk']),
        bulan: pickField(r, ['bulan', 'month']),
        sales: pickField(r, ['sales', 'pic', 'telemarketing', 'agent', 'cs']),
        status: pickField(r, ['status', 'statuslead', 'stage']),
        jenis_event: pickField(r, ['jenisevent', 'event', 'namaevent', 'acara']),
        next_follow_up_at: pickField(r, ['jadwalfollowupberikutnya', 'jadwalfollowup', 'nextfollowup', 'followupberikutnya']),
        omset: pickField(r, ['omset', 'nominal', 'nilai', 'revenue', 'amount']),
      }))
      .filter((r) => r.name !== '' || r.phone !== '')

    if (mappedRows.length === 0) {
      importError.value = 'Tidak ada data yang terbaca pada sheet ini. Pastikan terdapat kolom Nama dan No HP / Telepon.'
      return
    }

    const res = await crmFetch('/import/preview', {
      method: 'POST',
      body: JSON.stringify({ rows: mappedRows }),
    })
    if (!res.ok) {
      importError.value = (res.data as any)?.error || 'Gagal memproses pratinjau import'
      return
    }
    importPreviewData.value = res.data as any
  } catch (err: any) {
    importError.value = err?.message || 'Gagal membaca file Excel'
  } finally {
    importLoading.value = false
  }
}

async function handleImportFile(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  importFileName.value = file.name
  importError.value = ''
  importSuccess.value = ''
  importPreviewData.value = null

  try {
    const buf = await file.arrayBuffer()
    const wb = XLSX.read(buf, { type: 'array' })
    importWorkbook.value = wb
    importSheetNames.value = wb.SheetNames
    importSelectedSheet.value = wb.SheetNames[0] || ''
    await parseSelectedImportSheet()
  } catch (err: any) {
    importError.value = err?.message || 'File tidak dapat dibaca sebagai Excel/CSV'
  } finally {
    input.value = ''
  }
}

async function commitImport() {
  if (!importPreviewData.value || importPreviewData.value.valid.length === 0) return
  importCommitting.value = true
  importError.value = ''
  importSuccess.value = ''
  try {
    const res = await crmFetch('/import/commit', {
      method: 'POST',
      body: JSON.stringify({ rows: importPreviewData.value.valid }),
    })
    if (!res.ok) {
      importError.value = (res.data as any)?.error || 'Gagal menyimpan data import'
      return
    }
    const inserted = (res.data as any)?.inserted ?? importPreviewData.value.valid.length
    importSuccess.value = `Berhasil mengimpor ${inserted} lead ke database.`
    importPreviewData.value = null
    await loadData()
  } catch (err: any) {
    importError.value = err?.message || 'Gagal menyimpan data import'
  } finally {
    importCommitting.value = false
  }
}

async function exportCurrentPageExcel() {
  const wb = new ExcelJS.Workbook()
  const dateStr = new Date().toISOString().slice(0, 10)
  let sheetName = 'Data CRM'
  let fileName = `CRM_${dateStr}.xlsx`
  let headers: string[] = []
  let rows: any[][] = []

  if (crmPath.value === '/queue') {
    sheetName = 'Antrean Harian'
    fileName = `ANTREAN_HARIAN_${dateStr}.xlsx`
    headers = ['Kode', 'Nama', 'No. HP', 'Source', 'PIC', 'Status', 'Order', 'Jadwal Follow Up']
    rows = filteredQueueItems.value.map((l: any) => [
      l.leadCode || '',
      l.name || '',
      l.phoneRaw || '',
      l.sourceName || '',
      l.pic?.name || '-',
      l.status || '',
      `${l.orderCount || 0}x`,
      l.nextFollowUpAt || '',
    ])
  } else if (crmPath.value === '/leads') {
    sheetName = 'Daftar Lead'
    fileName = `DAFTAR_LEAD_${dateStr}.xlsx`
    headers = ['Kode', 'Tanggal', 'Nama', 'No. HP', 'Lokasi', 'Source', 'PIC', 'Status', 'Order']
    rows = filteredLeads.value.map((l: any) => [
      l.leadCode || '',
      l.createdAt ? String(l.createdAt).slice(0, 10) : '',
      l.name || '',
      l.phoneRaw || '',
      l.location || '',
      l.sourceName || '',
      l.pic?.name || '-',
      l.status || '',
      `${l.orderCount || 0}x`,
    ])
  } else {
    sheetName = 'Ringkasan CRM'
    fileName = `RINGKASAN_CRM_${dateStr}.xlsx`
    headers = ['Kode', 'Nama', 'No. HP', 'Source', 'PIC', 'Status', 'Order']
    rows = filteredLeads.value.map((l: any) => [
      l.leadCode || '',
      l.name || '',
      l.phoneRaw || '',
      l.sourceName || '',
      l.pic?.name || '-',
      l.status || '',
      `${l.orderCount || 0}x`,
    ])
  }

  const ws = wb.addWorksheet(sheetName)
  const headerRow = ws.addRow(headers)
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } }
  for (const r of rows) ws.addRow(r)
  ws.columns.forEach((col) => {
    let maxLen = 12
    col.eachCell?.({ includeEmpty: true }, (cell) => {
      const len = String(cell.value ?? '').length
      if (len + 3 > maxLen) maxLen = Math.min(len + 3, 45)
    })
    col.width = maxLen
  })

  const buf = await wb.xlsx.writeBuffer()
  const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.click()
  URL.revokeObjectURL(url)
}

const newLeadToast = ref<{ count: number; name: string; source: string } | null>(null)
let knownLeadIds = new Set<string>()
let leadPollTimer: ReturnType<typeof setInterval> | null = null

async function pollNewLeads() {
  try {
    const r = await crmFetch('/leads')
    const list: any[] = (r.data as any)?.leads || []
    if (!list.length) return
    if (knownLeadIds.size === 0) {
      knownLeadIds = new Set(list.map((l) => String(l.id)))
      return
    }
    const incoming = list.filter((l) => !knownLeadIds.has(String(l.id)))
    if (incoming.length > 0) {
      for (const l of incoming) knownLeadIds.add(String(l.id))
      const latest = incoming[0]
      newLeadToast.value = {
        count: incoming.length,
        name: latest.name || 'Lead Baru',
        source: latest.source?.name || 'Website / CRM',
      }
      if (crmPath.value === '/leads' || crmPath.value === '/') {
        loadData()
      }
    }
  } catch {
    // ignore silent poll errors
  }
}

onMounted(() => {
  loadData()
  loadAdminProducts()
  pollNewLeads()
  leadPollTimer = setInterval(pollNewLeads, 30000)
})
onUnmounted(() => {
  if (leadPollTimer) clearInterval(leadPollTimer)
})
watch(crmPath, loadData)
</script>

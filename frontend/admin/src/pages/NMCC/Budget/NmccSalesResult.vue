<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-2">
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Sales Result &amp; Spend vs Sales</h1>
          <span class="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">P0 MVP</span>
        </div>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Pencatatan hasil penjualan bulanan per cabang (tonase &amp; nilai Rp via import Excel) sebagai pembanding belanja media.
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button
          @click="handleDownloadTemplate"
          class="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
        >
          <Download class="w-4 h-4" />
          Download Template Excel
        </button>
        <button
          @click="exportComparisonExcel"
          :disabled="!spendVsSales.branches?.length"
          class="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-zinc-800 disabled:opacity-50 transition-colors"
        >
          <FileSpreadsheet class="w-4 h-4 text-emerald-600" />
          Export Perbandingan
        </button>
        <button
          v-if="authStore.canNmccWrite"
          @click="openImportModal"
          class="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#E30613] text-white hover:bg-[#c20510] shadow-sm transition-colors"
        >
          <Upload class="w-4 h-4" />
          Import Excel Sales Result
        </button>
        <span
          v-else
          class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
        >
          <Lock class="w-3.5 h-3.5" />
          Mode Read-Only ({{ authStore.isNmccManagement ? 'Management' : 'IT Admin' }})
        </span>
      </div>
    </div>

    <!-- Correlation Disclaimer (BRD 4.12) -->
    <div class="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-200">
      <AlertCircle class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
      <div>
        <p class="font-semibold">Catatan Interpretasi Data (BRD v1.3 Bagian 4.12):</p>
        <p class="mt-0.5 text-amber-800 dark:text-amber-300">
          {{ spendVsSales.disclaimer || 'Angka Spend vs Sales Result bersifat korelasi/perbandingan antara biaya media aktual dan hasil penjualan periode berjalan, bukan atribusi sebab-akibat langsung. Input hanya melalui import Excel berkala dari sistem penjualan/Finance.' }}
        </p>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div>
          <label class="block text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">Tahun</label>
          <select v-model="filters.year" @change="fetchData" class="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white">
            <option v-for="y in yearOptions" :key="y" :value="y">{{ y }}</option>
          </select>
        </div>
        <div>
          <label class="block text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">Bulan</label>
          <select v-model="filters.month" @change="fetchData" class="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white">
            <option :value="undefined">Semua Bulan (YTD)</option>
            <option v-for="m in monthOptions" :key="m.value" :value="m.value">{{ m.label }}</option>
          </select>
        </div>
        <div>
          <label class="block text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">Jenis Media</label>
          <select v-model="filters.media_type" @change="fetchData" class="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white">
            <option value="">Semua Media P0</option>
            <option v-for="mt in mediaTypes" :key="mt.code" :value="mt.code">{{ mt.label }}</option>
          </select>
        </div>
        <div>
          <label class="block text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">Provinsi</label>
          <select v-model="filters.province" @change="fetchData" class="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white">
            <option value="">Semua Provinsi</option>
            <option v-for="prov in provinces" :key="prov" :value="prov">{{ prov }}</option>
          </select>
        </div>
        <div>
          <label class="block text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">Cabang</label>
          <select v-model="filters.branch_id" @change="fetchData" class="w-full px-3 py-2 text-xs rounded-lg border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white">
            <option :value="undefined">Semua Cabang</option>
            <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.code }} - {{ b.name }}</option>
          </select>
        </div>
        <div class="flex items-end">
          <button @click="resetFilters" class="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-zinc-800">
            Reset Filter
          </button>
        </div>
      </div>
    </div>

    <!-- KPI Summary Strip -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
      <div class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-4">
        <p class="text-[11px] font-semibold text-gray-500 uppercase">Actual Media Spend</p>
        <p class="text-lg font-bold text-gray-900 dark:text-white mt-1">{{ formatCurrency(summary.actual_media_rp) }}</p>
        <p class="text-[11px] text-gray-400 mt-0.5">Cabang + Nasional</p>
      </div>
      <div class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-4">
        <p class="text-[11px] font-semibold text-gray-500 uppercase">Total Tonase Penjualan</p>
        <p class="text-lg font-bold text-gray-900 dark:text-white mt-1">{{ formatNumber(summary.tonnage_ton, 2) }} ton</p>
        <p class="text-[11px] text-gray-400 mt-0.5">{{ records.length }} baris periode terdata</p>
      </div>
      <div class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-4">
        <p class="text-[11px] font-semibold text-gray-500 uppercase">Total Nilai Penjualan</p>
        <p class="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">{{ formatCurrency(summary.sales_amount_rp) }}</p>
        <p class="text-[11px] text-gray-400 mt-0.5">Sumber: import Excel</p>
      </div>
      <div class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-4">
        <p class="text-[11px] font-semibold text-gray-500 uppercase">Cost per Ton</p>
        <p class="text-lg font-bold text-gray-900 dark:text-white mt-1">
          {{ summary.cost_per_ton !== null && summary.cost_per_ton !== undefined ? formatCurrency(summary.cost_per_ton) : 'Tidak dapat dihitung' }}
        </p>
        <p class="text-[11px] text-gray-400 mt-0.5">Actual Media / Tonase</p>
      </div>
      <div class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-4">
        <p class="text-[11px] font-semibold text-gray-500 uppercase">Media-to-Sales Ratio</p>
        <p class="text-lg font-bold text-blue-600 dark:text-blue-400 mt-1">
          {{ summary.media_to_sales_ratio_pct !== null && summary.media_to_sales_ratio_pct !== undefined ? `${summary.media_to_sales_ratio_pct}%` : 'Tidak dapat dihitung' }}
        </p>
        <p class="text-[11px] text-gray-400 mt-0.5">(Actual / Penjualan) × 100%</p>
      </div>
      <div class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-4">
        <p class="text-[11px] font-semibold text-gray-500 uppercase">Unallocated "Nasional"</p>
        <p class="text-lg font-bold text-amber-600 dark:text-amber-400 mt-1">{{ formatCurrency(unallocatedNational.actual_media_rp || 0) }}</p>
        <p class="text-[11px] text-gray-400 mt-0.5">Media multi-cabang belum dialokasi</p>
      </div>
    </div>

    <!-- Tabs -->
    <div class="flex items-center gap-2 border-b border-gray-200 dark:border-zinc-800">
      <button
        @click="activeTab = 'comparison'"
        class="px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors"
        :class="activeTab === 'comparison' ? 'border-[#E30613] text-[#E30613]' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'"
      >
        Spend vs Sales Result per Cabang ({{ spendVsSales.branches?.length || 0 }})
      </button>
      <button
        @click="activeTab = 'records'"
        class="px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors"
        :class="activeTab === 'records' ? 'border-[#E30613] text-[#E30613]' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'"
      >
        Data Bulanan Terimport ({{ records.length }})
      </button>
      <button
        @click="activeTab = 'batches'"
        class="px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors"
        :class="activeTab === 'batches' ? 'border-[#E30613] text-[#E30613]' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'"
      >
        Riwayat Batch Import ({{ batches.length }})
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="p-12 text-center bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800">
      <div class="w-8 h-8 border-2 border-[#E30613] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
      <p class="text-xs text-gray-500">Memuat data Spend vs Sales Result...</p>
    </div>

    <!-- Tab 1: Comparison Table -->
    <div v-else-if="activeTab === 'comparison'" class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-gray-50 dark:bg-zinc-800/60 text-gray-500 dark:text-gray-400 font-semibold border-b border-gray-200 dark:border-zinc-800">
            <tr>
              <th class="px-4 py-3">Cabang / Grup</th>
              <th class="px-4 py-3">Provinsi</th>
              <th class="px-4 py-3 text-right">Actual Media (Rp)</th>
              <th class="px-4 py-3 text-right">Tonase (ton)</th>
              <th class="px-4 py-3 text-right">Penjualan (Rp)</th>
              <th class="px-4 py-3 text-right">Cost per Ton</th>
              <th class="px-4 py-3 text-right">Media-to-Sales Ratio</th>
              <th class="px-4 py-3 text-right">Sales / Rp 1 Media</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-zinc-800">
            <tr v-for="row in spendVsSales.branches || []" :key="row.branch_id" class="hover:bg-gray-50/70 dark:hover:bg-zinc-800/40">
              <td class="px-4 py-3">
                <div class="font-semibold text-gray-900 dark:text-white">{{ row.branch_name }}</div>
                <div class="text-[11px] text-gray-400">{{ row.branch_code }}</div>
              </td>
              <td class="px-4 py-3 text-gray-600 dark:text-gray-300">{{ row.province || '-' }}</td>
              <td class="px-4 py-3 text-right font-medium text-gray-900 dark:text-white">{{ formatCurrency(row.actual_media_rp) }}</td>
              <td class="px-4 py-3 text-right text-gray-700 dark:text-gray-300">{{ formatNumber(row.tonnage_ton, 2) }}</td>
              <td class="px-4 py-3 text-right font-medium text-emerald-700 dark:text-emerald-400">{{ formatCurrency(row.sales_amount_rp) }}</td>
              <td class="px-4 py-3 text-right">
                <span v-if="row.cost_per_ton !== null && row.cost_per_ton !== undefined" class="font-semibold text-gray-900 dark:text-white">
                  {{ formatCurrency(row.cost_per_ton) }}
                </span>
                <span v-else class="text-[11px] italic text-gray-400">{{ row.cost_per_ton_label || 'tidak dapat dihitung' }}</span>
              </td>
              <td class="px-4 py-3 text-right">
                <span v-if="row.media_to_sales_ratio_pct !== null && row.media_to_sales_ratio_pct !== undefined" class="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-semibold">
                  {{ row.media_to_sales_ratio_pct }}%
                </span>
                <span v-else class="text-[11px] italic text-gray-400">{{ row.media_to_sales_ratio_label || 'tidak dapat dihitung' }}</span>
              </td>
              <td class="px-4 py-3 text-right text-gray-600 dark:text-gray-300">
                {{ row.sales_per_rp1_media !== null && row.sales_per_rp1_media !== undefined ? `Rp ${formatNumber(row.sales_per_rp1_media, 2)}` : 'tidak dapat dihitung' }}
              </td>
            </tr>
            <!-- Unallocated National row -->
            <tr v-if="(unallocatedNational.actual_media_rp || 0) > 0" class="bg-amber-50/50 dark:bg-amber-950/20 font-medium">
              <td class="px-4 py-3">
                <div class="font-bold text-amber-800 dark:text-amber-300">Nasional (Belum Dialokasikan ke Cabang)</div>
                <div class="text-[11px] text-amber-600 dark:text-amber-400">Media TV / Radio / Portal / Kontrak Multi-Cabang</div>
              </td>
              <td class="px-4 py-3 text-amber-700 dark:text-amber-400">Nasional</td>
              <td class="px-4 py-3 text-right font-bold text-amber-900 dark:text-amber-200">{{ formatCurrency(unallocatedNational.actual_media_rp) }}</td>
              <td class="px-4 py-3 text-right text-gray-400">-</td>
              <td class="px-4 py-3 text-right text-gray-400">-</td>
              <td class="px-4 py-3 text-right text-[11px] italic text-gray-400">tidak dapat dihitung</td>
              <td class="px-4 py-3 text-right text-[11px] italic text-gray-400">tidak dapat dihitung</td>
              <td class="px-4 py-3 text-right text-[11px] italic text-gray-400">tidak dapat dihitung</td>
            </tr>
            <tr v-if="!(spendVsSales.branches || []).length && (unallocatedNational.actual_media_rp || 0) === 0">
              <td colspan="8" class="px-4 py-12 text-center text-gray-400">
                Belum ada data Sales Result maupun Actual Media pada filter periode ini. Silakan import Excel Sales Result atau catat realisasi media.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Tab 2: Imported Sales Result Monthly Records -->
    <div v-else-if="activeTab === 'records'" class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-gray-50 dark:bg-zinc-800/60 text-gray-500 dark:text-gray-400 font-semibold border-b border-gray-200 dark:border-zinc-800">
            <tr>
              <th class="px-4 py-3">Periode</th>
              <th class="px-4 py-3">Cabang</th>
              <th class="px-4 py-3 text-right">Tonase (ton)</th>
              <th class="px-4 py-3 text-right">Nilai Penjualan (Rp)</th>
              <th class="px-4 py-3">Sumber / Batch</th>
              <th class="px-4 py-3">Terakhir Update</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-zinc-800">
            <tr v-for="rec in records" :key="rec.id" class="hover:bg-gray-50/70 dark:hover:bg-zinc-800/40">
              <td class="px-4 py-3 font-semibold text-gray-900 dark:text-white">{{ formatPeriod(rec.year, rec.month) }}</td>
              <td class="px-4 py-3">
                <span class="font-medium text-gray-900 dark:text-white">{{ rec.branch?.name || rec.branch_code }}</span>
                <span class="text-[11px] text-gray-400 ml-1">({{ rec.branch?.code || rec.branch_code }})</span>
              </td>
              <td class="px-4 py-3 text-right font-medium text-gray-800 dark:text-gray-200">{{ formatNumber(rec.tonnage_ton, 2) }} ton</td>
              <td class="px-4 py-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">{{ formatCurrency(rec.sales_amount_rp) }}</td>
              <td class="px-4 py-3 text-gray-500 dark:text-gray-400">{{ rec.batch?.source_system || 'Excel Import' }}</td>
              <td class="px-4 py-3 text-gray-400">{{ formatDateTime(rec.updated_at) }}</td>
            </tr>
            <tr v-if="!records.length">
              <td colspan="6" class="px-4 py-12 text-center text-gray-400">Belum ada record Sales Result untuk filter terpilih.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Tab 3: Import Batches -->
    <div v-else class="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-gray-50 dark:bg-zinc-800/60 text-gray-500 dark:text-gray-400 font-semibold border-b border-gray-200 dark:border-zinc-800">
            <tr>
              <th class="px-4 py-3">Waktu Import</th>
              <th class="px-4 py-3">Nama File</th>
              <th class="px-4 py-3">Sistem Sumber &amp; Waktu Tarik</th>
              <th class="px-4 py-3 text-right">Baris Masuk</th>
              <th class="px-4 py-3 text-right">Baris Ditolak</th>
              <th class="px-4 py-3">PIC Marketing</th>
              <th class="px-4 py-3">Detail Error</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-zinc-800">
            <tr v-for="b in batches" :key="b.id">
              <td class="px-4 py-3 text-gray-700 dark:text-gray-300">{{ formatDateTime(b.created_at) }}</td>
              <td class="px-4 py-3 font-medium text-gray-900 dark:text-white">{{ b.file_name }}</td>
              <td class="px-4 py-3 text-gray-500 dark:text-gray-400">
                <div>{{ b.source_system || '-' }}</div>
                <div class="text-[11px] text-gray-400">{{ b.pulled_at ? formatDateTime(b.pulled_at) : '-' }}</div>
              </td>
              <td class="px-4 py-3 text-right font-semibold text-emerald-600">{{ b.imported_rows }}</td>
              <td class="px-4 py-3 text-right font-semibold" :class="b.rejected_rows > 0 ? 'text-red-600' : 'text-gray-400'">{{ b.rejected_rows }}</td>
              <td class="px-4 py-3 text-gray-600 dark:text-gray-300">{{ b.importer?.name || '-' }}</td>
              <td class="px-4 py-3">
                <button
                  v-if="b.rejected_rows > 0 && b.error_summary?.length"
                  @click="selectedBatchErrors = b.error_summary; showBatchErrorModal = true"
                  class="text-[11px] font-semibold text-red-600 hover:underline"
                >
                  Lihat {{ b.rejected_rows }} Baris Ditolak
                </button>
                <span v-else class="text-[11px] text-gray-400">Semua valid</span>
              </td>
            </tr>
            <tr v-if="!batches.length">
              <td colspan="7" class="px-4 py-12 text-center text-gray-400">Belum ada riwayat import Excel Sales Result.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Import Excel Modal -->
    <div v-if="showImportModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        <div class="px-6 py-4 border-b border-gray-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <h3 class="text-base font-bold text-gray-900 dark:text-white">Import Excel Sales Result Bulanan</h3>
            <p class="text-xs text-gray-500 mt-0.5">Format wajib: kode/nama cabang, periode (YYYY-MM atau tahun &amp; bulan), tonase (ton), dan nilai penjualan (Rp).</p>
          </div>
          <button @click="showImportModal = false" class="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-zinc-800">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-6 overflow-y-auto space-y-4 text-xs">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Sistem Sumber Data *</label>
              <input v-model="importMeta.source_system" type="text" placeholder="Contoh: ERP Penjualan / Laporan Finance" class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white" />
            </div>
            <div>
              <label class="block font-semibold text-gray-700 dark:text-gray-300 mb-1">Tanggal &amp; Jam Penarikan Data *</label>
              <input v-model="importMeta.pulled_at" type="datetime-local" class="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white" />
            </div>
          </div>

          <div class="border-2 border-dashed border-gray-300 dark:border-zinc-700 rounded-xl p-5 text-center">
            <input ref="fileInputRef" type="file" accept=".xlsx,.xls,.csv" @change="handleFileSelect" class="hidden" />
            <Upload class="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p class="font-semibold text-gray-700 dark:text-gray-200">
              {{ selectedFileName || 'Pilih file Excel (.xlsx / .xls / .csv)' }}
            </p>
            <p class="text-[11px] text-gray-400 mt-1">
              Validasi server menolak kode cabang tidak dikenal, periode kosong/duplikat/terkunci, angka negatif, atau non-numerik.
            </p>
            <button @click="fileInputRef?.click()" type="button" class="mt-3 px-4 py-1.5 rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 font-semibold text-gray-700 dark:text-gray-200">
              Pilih File Excel
            </button>
          </div>

          <!-- Preview Parsed Rows -->
          <div v-if="parsedRows.length" class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="font-semibold text-gray-700 dark:text-gray-300">Preview {{ parsedRows.length }} baris terbaca (menampilkan maks. 10 baris)</span>
              <span class="text-[11px] text-gray-400">Siap divalidasi &amp; disimpan ke database</span>
            </div>
            <div class="border border-gray-200 dark:border-zinc-800 rounded-lg overflow-x-auto max-h-48">
              <table class="w-full text-left text-[11px]">
                <thead class="bg-gray-50 dark:bg-zinc-800 text-gray-500">
                  <tr>
                    <th class="px-3 py-2">#</th>
                    <th class="px-3 py-2">Cabang</th>
                    <th class="px-3 py-2">Periode</th>
                    <th class="px-3 py-2 text-right">Tonase</th>
                    <th class="px-3 py-2 text-right">Penjualan (Rp)</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100 dark:divide-zinc-800">
                  <tr v-for="r in parsedRows.slice(0, 10)" :key="r.row_number">
                    <td class="px-3 py-1.5 text-gray-400">{{ r.row_number }}</td>
                    <td class="px-3 py-1.5 font-medium">{{ r.branch_code || r.branch_name || '-' }}</td>
                    <td class="px-3 py-1.5">{{ r.period || `${r.year || ''}-${r.month || ''}` }}</td>
                    <td class="px-3 py-1.5 text-right">{{ r.tonnage }}</td>
                    <td class="px-3 py-1.5 text-right">{{ r.sales_value }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Import Result Feedback -->
          <div v-if="importResult" class="p-4 rounded-xl border" :class="importResult.rejected_count > 0 ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800' : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'">
            <p class="font-bold text-gray-900 dark:text-white">
              Hasil Import: {{ importResult.imported_count }} baris berhasil disimpan, {{ importResult.rejected_count }} baris ditolak.
            </p>
            <div v-if="importResult.rejected_rows?.length" class="mt-2 max-h-36 overflow-y-auto space-y-1 text-[11px] text-red-700 dark:text-red-300">
              <div v-for="(err, idx) in importResult.rejected_rows" :key="idx">
                • Baris {{ err.row_number }} ({{ err.branch_code || err.period || '-' }}): {{ (err.reasons || []).join('; ') }}
              </div>
            </div>
          </div>
        </div>

        <div class="px-6 py-4 border-t border-gray-200 dark:border-zinc-800 flex justify-end gap-2">
          <button @click="showImportModal = false" class="px-4 py-2 text-xs font-semibold rounded-lg border border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-300">
            Tutup
          </button>
          <button
            @click="submitImport"
            :disabled="!parsedRows.length || importing"
            class="px-4 py-2 text-xs font-semibold rounded-lg bg-[#E30613] text-white hover:bg-[#c20510] disabled:opacity-50"
          >
            {{ importing ? 'Memvalidasi & Mengimport...' : `Import ${parsedRows.length} Baris` }}
          </button>
        </div>
      </div>
    </div>

    <!-- Batch Errors Modal -->
    <div v-if="showBatchErrorModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 max-w-xl w-full p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-gray-900 dark:text-white">Detail Baris Ditolak</h3>
          <button @click="showBatchErrorModal = false" class="text-gray-400 hover:text-gray-600"><X class="w-4 h-4" /></button>
        </div>
        <div class="max-h-72 overflow-y-auto space-y-2 text-xs">
          <div v-for="(err, i) in selectedBatchErrors" :key="i" class="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-800 dark:text-red-300">
            <span class="font-bold">Baris {{ err.row_number }}</span> — {{ err.branch_code || '-' }} ({{ err.period || '-' }}):
            <span>{{ (err.reasons || []).join('; ') }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import * as XLSX from 'xlsx'
import { Download, FileSpreadsheet, Upload, AlertCircle, Lock, X } from 'lucide-vue-next'
import { nmccService } from '@/services/nmccService'
import { useAuthStore } from '@/stores/authStore'
import { useToast } from 'primevue/usetoast'

const authStore = useAuthStore()
const toast = useToast()

const currentYear = new Date().getFullYear()
const yearOptions = [currentYear - 1, currentYear, currentYear + 1]
const monthOptions = [
  { value: 1, label: 'Januari' }, { value: 2, label: 'Februari' }, { value: 3, label: 'Maret' },
  { value: 4, label: 'April' }, { value: 5, label: 'Mei' }, { value: 6, label: 'Juni' },
  { value: 7, label: 'Juli' }, { value: 8, label: 'Agustus' }, { value: 9, label: 'September' },
  { value: 10, label: 'Oktober' }, { value: 11, label: 'November' }, { value: 12, label: 'Desember' },
]

const filters = ref<{
  year: number
  month?: number
  media_type: string
  province: string
  branch_id?: number
}>({
  year: currentYear,
  month: undefined,
  media_type: '',
  province: '',
  branch_id: undefined,
})

const loading = ref(false)
const activeTab = ref<'comparison' | 'records' | 'batches'>('comparison')
const branches = ref<any[]>([])
const provinces = ref<string[]>([])
const mediaTypes = ref<Array<{ code: string; label: string }>>([])
const records = ref<any[]>([])
const batches = ref<any[]>([])
const spendVsSales = ref<any>({ national: {}, branches: [], national_unallocated_group: {}, disclaimer: '' })

const summary = computed(() => spendVsSales.value?.national || {})
const unallocatedNational = computed(() => spendVsSales.value?.national_unallocated_group || {})

// Import Modal state
const showImportModal = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)
const selectedFileName = ref('')
const parsedRows = ref<any[]>([])
const importing = ref(false)
const importResult = ref<any>(null)
const importMeta = ref({
  source_system: 'ERP Penjualan / Finance',
  pulled_at: new Date().toISOString().slice(0, 16),
})

const showBatchErrorModal = ref(false)
const selectedBatchErrors = ref<any[]>([])

async function loadOptions() {
  try {
    const [branchList, options] = await Promise.all([
      nmccService.getBranches(),
      nmccService.getMasterOptions(),
    ])
    branches.value = branchList
    provinces.value = options?.provinces || []
    mediaTypes.value = (options?.media_types || []).filter((m: any) => m.phase === 'P0')
  } catch (e) {
    console.error(e)
  }
}

async function fetchData() {
  loading.value = true
  try {
    const data = await nmccService.getSalesResults({
      year: filters.value.year,
      month: filters.value.month,
      media_type: filters.value.media_type || undefined,
      province: filters.value.province || undefined,
      branch_id: filters.value.branch_id,
    })
    records.value = data.records || []
    batches.value = data.batches || []
    spendVsSales.value = data.spend_vs_sales || { summary: {}, branches: [], unallocated_national: {} }
  } catch (e: any) {
    toast.add({ severity: 'error', summary: 'Gagal Memuat', detail: e?.response?.data?.message || 'Gagal memuat Sales Result', life: 3500 })
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  filters.value = { year: currentYear, month: undefined, media_type: '', province: '', branch_id: undefined }
  fetchData()
}

function openImportModal() {
  selectedFileName.value = ''
  parsedRows.value = []
  importResult.value = null
  showImportModal.value = true
}

function handleDownloadTemplate() {
  nmccService.downloadSalesResultTemplate(branches.value)
}

function handleFileSelect(ev: Event) {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  selectedFileName.value = file.name
  importResult.value = null

  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const wb = XLSX.read(e.target?.result, { type: 'array' })
      const firstSheet = wb.Sheets[wb.SheetNames[0]]
      const rawRows: any[] = XLSX.utils.sheet_to_json(firstSheet, { defval: '' })

      parsedRows.value = rawRows.map((row, index) => {
        const normalized: Record<string, any> = {}
        Object.keys(row).forEach((k) => {
          normalized[k.trim().toLowerCase().replace(/\s+/g, '_')] = row[k]
        })

        return {
          row_number: index + 2,
          branch_code: String(normalized.kode_cabang || normalized.branch_code || normalized.kode || '').trim(),
          branch_name: String(normalized.nama_cabang || normalized.branch_name || normalized.cabang || '').trim(),
          period: String(normalized.periode || normalized.period || '').trim(),
          year: normalized.tahun || normalized.year || undefined,
          month: normalized.bulan || normalized.month || undefined,
          tonnage: normalized.tonase ?? normalized.tonnage ?? normalized['tonase_(ton)'] ?? '',
          sales_value: normalized.nilai_penjualan ?? normalized.sales_value ?? normalized.penjualan ?? normalized['nilai_penjualan_(rp)'] ?? '',
          notes: String(normalized.catatan || normalized.notes || '').trim(),
        }
      })
    } catch (err) {
      toast.add({ severity: 'error', summary: 'File Tidak Valid', detail: 'Gagal membaca file Excel.', life: 3500 })
    }
  }
  reader.readAsArrayBuffer(file)
}

async function submitImport() {
  if (!parsedRows.value.length) return
  importing.value = true
  try {
    const res = await nmccService.importSalesResults({
      file_name: selectedFileName.value || 'sales_result.xlsx',
      source_system: importMeta.value.source_system,
      pulled_at: importMeta.value.pulled_at,
      rows: parsedRows.value,
    })
    importResult.value = res.data
    toast.add({
      severity: res.data?.rejected_count > 0 ? 'warn' : 'success',
      summary: 'Import Selesai',
      detail: res.message,
      life: 4000,
    })
    await fetchData()
  } catch (e: any) {
    toast.add({ severity: 'error', summary: 'Import Gagal', detail: e?.response?.data?.message || 'Terjadi kesalahan saat import.', life: 4000 })
  } finally {
    importing.value = false
  }
}

function exportComparisonExcel() {
  const rows = (spendVsSales.value?.branches || []).map((b: any) => ({
    Kode_Cabang: b.branch_code,
    Nama_Cabang: b.branch_name,
    Provinsi: b.province || '-',
    Actual_Media_Rp: b.actual_media_rp,
    Tonase_Ton: b.tonnage_ton,
    Nilai_Penjualan_Rp: b.sales_amount_rp,
    Cost_Per_Ton: b.cost_per_ton ?? 'tidak dapat dihitung',
    Media_to_Sales_Ratio_Pct: b.media_to_sales_ratio_pct ?? 'tidak dapat dihitung',
    Sales_Per_Rp1_Media: b.sales_per_rp1_media ?? 'tidak dapat dihitung',
  }))
  if ((unallocatedNational.value?.actual_media_rp || 0) > 0) {
    rows.push({
      Kode_Cabang: 'NASIONAL',
      Nama_Cabang: 'Nasional (Belum Dialokasikan ke Cabang)',
      Provinsi: 'Nasional',
      Actual_Media_Rp: unallocatedNational.value.actual_media_rp,
      Tonase_Ton: 0,
      Nilai_Penjualan_Rp: 0,
      Cost_Per_Ton: 'tidak dapat dihitung',
      Media_to_Sales_Ratio_Pct: 'tidak dapat dihitung',
      Sales_Per_Rp1_Media: 'tidak dapat dihitung',
    })
  }
  const ws = XLSX.utils.json_to_sheet(rows)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Spend vs Sales')
  XLSX.writeFile(wb, `NMCC_Spend_vs_Sales_${filters.value.year}${filters.value.month ? `_${String(filters.value.month).padStart(2, '0')}` : ''}.xlsx`)
}

function formatCurrency(val: number | null | undefined) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(val || 0))
}

function formatNumber(val: number | null | undefined, digits = 0) {
  return new Intl.NumberFormat('id-ID', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(Number(val || 0))
}

function formatPeriod(y: number, m: number) {
  const monthLabel = monthOptions.find((o) => o.value === m)?.label || String(m).padStart(2, '0')
  return `${monthLabel} ${y}`
}

function formatDateTime(dt?: string | null) {
  if (!dt) return '-'
  return new Date(dt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
}

onMounted(async () => {
  await loadOptions()
  await fetchData()
})
</script>

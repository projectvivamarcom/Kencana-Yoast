<template>
  <div class="p-6 space-y-6">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Pengajuan Papan Nama Toko (PNT) — PIC Cabang</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400">
          Pengajuan PNT Baru & Revisualisasi PNT (papan nama rusak) sesuai Form PNT 2026 & ketentuan omzet cabang.
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          @click="openCreateModal('pnt_baru')"
          class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold flex items-center gap-2 shadow-sm"
        >
          <span>+ Ajukan PNT Baru</span>
        </button>
        <button
          @click="openCreateModal('revisualisasi')"
          class="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-semibold flex items-center gap-2 shadow-sm"
        >
          <span>+ Ajukan Revisualisasi PNT</span>
        </button>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-5 gap-3">
      <input
        v-model="filters.search"
        @input="fetchItems"
        type="text"
        placeholder="Cari kode, nama toko, kota..."
        class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
      />
      <select v-model="filters.submission_type" @change="fetchItems" class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
        <option value="all">Semua Jenis Pengajuan</option>
        <option value="pnt_baru">PNT Baru</option>
        <option value="revisualisasi">Revisualisasi PNT</option>
      </select>
      <select v-model="filters.branch_id" @change="fetchItems" class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
        <option value="">Semua Cabang</option>
        <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }}</option>
      </select>
      <select v-model="filters.status" @change="fetchItems" class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
        <option value="all">Semua Status</option>
        <option v-for="(label, key) in statusLabels" :key="key" :value="key">{{ label }}</option>
      </select>
      <input
        v-model="filters.date_from"
        @change="fetchItems"
        type="date"
        class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
      />
    </div>

    <!-- Table -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 uppercase text-xs">
            <tr>
              <th class="px-4 py-3">Kode & Tgl</th>
              <th class="px-4 py-3">Jenis</th>
              <th class="px-4 py-3">Toko & Cabang</th>
              <th class="px-4 py-3">Ukuran PNT</th>
              <th class="px-4 py-3">Omzet 2 Thn</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-slate-800">
            <tr v-if="loading">
              <td colspan="7" class="px-4 py-8 text-center text-slate-400">Memuat data pengajuan PNT...</td>
            </tr>
            <tr v-else-if="items.length === 0">
              <td colspan="7" class="px-4 py-8 text-center text-slate-400">Belum ada pengajuan PNT.</td>
            </tr>
            <tr v-for="item in items" :key="item.id" class="hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <td class="px-4 py-3">
                <div class="font-semibold text-slate-900 dark:text-white">{{ item.pnt_code }}</div>
                <div class="text-xs text-slate-500">{{ item.request_date ? item.request_date.slice(0, 10) : '-' }}</div>
              </td>
              <td class="px-4 py-3">
                <span
                  :class="item.submission_type === 'revisualisasi' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'"
                  class="px-2 py-0.5 rounded-full text-xs font-medium"
                >
                  {{ item.submission_type === 'revisualisasi' ? 'Revisualisasi PNT' : 'PNT Baru' }}
                </span>
              </td>
              <td class="px-4 py-3">
                <div class="font-medium text-slate-900 dark:text-white">{{ item.store_name }}</div>
                <div class="text-xs text-slate-500">{{ item.branch?.name || '-' }} • Sales: {{ item.sales_name || '-' }}</div>
                <a v-if="item.location_url" :href="item.location_url" target="_blank" class="text-xs text-blue-600 hover:underline">
                  Buka Lokasi Maps ↗
                </a>
              </td>
              <td class="px-4 py-3">{{ item.width_m || 3 }}m × {{ item.height_m || 1 }}m</td>
              <td class="px-4 py-3 text-xs">
                <div v-if="item.turnover_year_1">{{ item.turnover_year_1 }}: {{ formatRp(item.turnover_amount_1) }}</div>
                <div v-if="item.turnover_year_2">{{ item.turnover_year_2 }}: {{ formatRp(item.turnover_amount_2) }}</div>
              </td>
              <td class="px-4 py-3">
                <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                  {{ statusLabels[item.status] || item.status }}
                </span>
              </td>
              <td class="px-4 py-3 text-right space-x-2">
                <button @click="openComplaintModal(item)" class="text-xs px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                  Komplain ({{ item.complaints?.length || 0 }})
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Pengajuan PNT Baru / Revisualisasi -->
    <div v-if="showModal" class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-xl">
        <div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <h2 class="text-lg font-bold text-slate-900 dark:text-white">
            {{ form.submission_type === 'revisualisasi' ? 'Form Pengajuan Revisualisasi PNT (Papan Rusak)' : 'Form Pengajuan PNT Baru (2026)' }}
          </h2>
          <button @click="showModal = false" class="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>

        <form @submit.prevent="submitForm" class="space-y-6">
          <!-- Informasi Pengajuan -->
          <div>
            <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase mb-3">1. Informasi Pengajuan</h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <label class="block font-medium mb-1">Tanggal Pengajuan *</label>
                <input v-model="form.request_date" type="date" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label class="block font-medium mb-1">Cabang *</label>
                <select v-model="form.branch_id" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                  <option value="">-- Pilih Cabang --</option>
                  <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }}</option>
                </select>
              </div>
              <div>
                <label class="block font-medium mb-1">Nama Sales *</label>
                <input v-model="form.sales_name" type="text" required placeholder="Nama Sales penanggung jawab" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label class="block font-medium mb-1">Produk</label>
                <input v-model="form.product_name" type="text" placeholder="Contoh: Baja Ringan Kencana" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label class="block font-medium mb-1">Lebar PNT (meter) *</label>
                <input v-model.number="form.width_m" type="number" step="0.1" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label class="block font-medium mb-1">Tinggi PNT (meter) *</label>
                <input v-model.number="form.height_m" type="number" step="0.1" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
            </div>
          </div>

          <!-- Data Toko -->
          <div>
            <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase mb-3">2. Data Toko</h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <label class="block font-medium mb-1">Nama Toko *</label>
                <input v-model="form.store_name" type="text" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label class="block font-medium mb-1">Tipe Toko *</label>
                <select v-model="form.store_type" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                  <option value="TB Reguler">TB (Toko Bangunan) Reguler</option>
                  <option value="Toko Pareto">Toko Pareto</option>
                  <option value="Supermarket Bangunan">Supermarket Bangunan</option>
                  <option value="Kontraktor">Kontraktor</option>
                </select>
              </div>
              <div>
                <label class="block font-medium mb-1">Customer ID</label>
                <input v-model="form.customer_id" type="text" placeholder="ID Pelanggan" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label class="block font-medium mb-1">Nama Pemilik *</label>
                <input v-model="form.store_pic_name" type="text" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label class="block font-medium mb-1">Nomor Telepon *</label>
                <input v-model="form.store_pic_phone" type="text" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label class="block font-medium mb-1">Email Toko</label>
                <input v-model="form.store_email" type="email" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label class="block font-medium mb-1">Lebar Toko (m)</label>
                <input v-model.number="form.store_width_m" type="number" step="0.1" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label class="block font-medium mb-1">Panjang Toko (m)</label>
                <input v-model.number="form.store_length_m" type="number" step="0.1" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label class="block font-medium mb-1">Status Operasional Toko</label>
                <select v-model="form.store_operational_status" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                  <option value="aktif">Aktif</option>
                  <option value="renovasi">Renovasi</option>
                  <option value="tutup_sementara">Tutup Sementara</option>
                  <option value="tutup_permanen">Tutup Permanen</option>
                </select>
              </div>
            </div>

            <!-- Alamat Terstruktur Wilayah Indonesia -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mt-4">
              <div class="md:col-span-3">
                <label class="block font-medium mb-1">Jalan / Alamat Lengkap *</label>
                <input v-model="form.store_address" type="text" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label class="block font-medium mb-1">Provinsi *</label>
                <select v-model="form.store_province_id" @change="onProvinceChange" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                  <option value="">-- Pilih Provinsi --</option>
                  <option v-for="p in provinces" :key="p.id" :value="p.id">{{ p.name }}</option>
                </select>
              </div>
              <div>
                <label class="block font-medium mb-1">Kota / Kabupaten *</label>
                <select v-model="form.store_regency_id" @change="onRegencyChange" :disabled="!form.store_province_id" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                  <option value="">-- Pilih Kota/Kab --</option>
                  <option v-for="r in regencies" :key="r.id" :value="r.id">{{ r.name }}</option>
                </select>
              </div>
              <div>
                <label class="block font-medium mb-1">Kecamatan *</label>
                <select v-model="form.store_district_id" @change="onDistrictChange" :disabled="!form.store_regency_id" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                  <option value="">-- Pilih Kecamatan --</option>
                  <option v-for="d in districts" :key="d.id" :value="d.id">{{ d.name }}</option>
                </select>
              </div>
              <div>
                <label class="block font-medium mb-1">Kelurahan / Desa</label>
                <select v-model="form.store_village_id" @change="onVillageChange" :disabled="!form.store_district_id" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                  <option value="">-- Pilih Kelurahan/Desa --</option>
                  <option v-for="v in villages" :key="v.id" :value="v.id">{{ v.name }}</option>
                </select>
              </div>
              <div>
                <label class="block font-medium mb-1">Kode Pos</label>
                <input v-model="form.store_postal_code" type="text" maxlength="10" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label class="block font-medium mb-1">Link Lokasi Pemasangan (Google Maps / Geotag) *</label>
                <div class="flex gap-2">
                  <input v-model="form.location_url" type="url" required placeholder="https://maps.google.com/..." class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                  <button type="button" @click="openLocationUrl" :disabled="!form.location_url" class="px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded-lg text-xs font-semibold shrink-0">
                    Buka ↗
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Omzet Mandatory (untuk PNT Baru) -->
          <div v-if="form.submission_type === 'pnt_baru'" class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase">3. Omzet Toko 2 Tahun Terakhir (Mandatory)</h3>
              <span class="text-xs font-semibold px-2 py-1 rounded bg-blue-100 text-blue-800">
                Min. {{ isJavaBranch ? 'Pulau Jawa: Rp300.000.000/thn' : 'Luar Pulau Jawa: Rp150.000.000/thn' }}
              </span>
            </div>
            <p class="text-xs text-slate-500">
              Omzet dihitung dari pembelian produk Kencana oleh toko setelah retur & diskon dalam 12 bulan terakhir sebelum tanggal pengajuan.
            </p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div class="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2">
                <label class="block font-semibold">Tahun Terakhir</label>
                <select v-model.number="form.turnover_year_1" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                  <option v-for="y in dynamicYears" :key="y" :value="y">{{ y }}</option>
                </select>
                <input v-model.number="form.turnover_amount_1" type="number" min="0" required placeholder="Nominal Omzet (Rp)" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div class="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2">
                <label class="block font-semibold">Tahun Sebelumnya</label>
                <select v-model.number="form.turnover_year_2" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                  <option v-for="y in dynamicYears" :key="y" :value="y">{{ y }}</option>
                </select>
                <input v-model.number="form.turnover_amount_2" type="number" min="0" required placeholder="Nominal Omzet (Rp)" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
            </div>
            <div v-if="!isTurnoverEligible" class="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              ⚠️ Omzet belum memenuhi persyaratan minimum wilayah cabang ({{ formatRp(minTurnoverRequired) }} per tahun). Pengajuan tidak dapat dilanjutkan sebelum persyaratan terpenuhi.
            </div>
          </div>

          <!-- Revisualisasi Fields -->
          <div v-if="form.submission_type === 'revisualisasi'" class="p-4 rounded-xl border border-amber-200 bg-amber-50/50 dark:bg-amber-900/10 space-y-3 text-sm">
            <h3 class="text-sm font-bold text-amber-800 dark:text-amber-300 uppercase">3. Detail Revisualisasi PNT (Papan Nama Rusak)</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block font-medium mb-1">Informasi Papan Nama Terpasang *</label>
                <input v-model="form.existing_board_info" type="text" required placeholder="Ukuran, tahun pasang, kode PNT lama" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div>
                <label class="block font-medium mb-1">Kondisi / Jenis Kerusakan *</label>
                <input v-model="form.damage_condition" type="text" required placeholder="Contoh: Rangka keropos, visual pudar/robek" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
              <div class="md:col-span-2">
                <label class="block font-medium mb-1">Keterangan / Alasan Pengajuan *</label>
                <textarea v-model="form.revisualization_reason" rows="2" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"></textarea>
              </div>
            </div>
          </div>

          <!-- Lampiran Wajib + Preview -->
          <div>
            <h3 class="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase mb-3">4. Lampiran Wajib (dengan Preview)</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div v-for="att in activeAttachments" :key="att.key" class="p-3 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2">
                <label class="block font-medium">{{ att.label }} *</label>
                <input type="file" :accept="att.accept" @change="onFileSelect($event, att.key)" class="text-xs w-full" />
                <div v-if="previews[att.key]" class="mt-2">
                  <img v-if="previews[att.key].isImage" :src="previews[att.key].url" class="h-28 w-full object-cover rounded border" />
                  <div v-else class="text-xs text-blue-600 font-medium">📄 {{ previews[att.key].name }}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showModal = false" class="px-4 py-2 rounded-lg border border-slate-300 text-sm">Batal</button>
            <button
              type="submit"
              :disabled="submitting || (form.submission_type === 'pnt_baru' && !isTurnoverEligible)"
              class="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-semibold"
            >
              {{ submitting ? 'Menyimpan...' : 'Kirim Pengajuan' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Komplain Toko -->
    <div v-if="showComplaintModal" class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div class="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="font-bold text-slate-900 dark:text-white">Komplain Toko: {{ selectedItem?.store_name }}</h3>
          <button @click="showComplaintModal = false" class="text-slate-400 text-xl">&times;</button>
        </div>
        <div class="space-y-2 max-h-48 overflow-y-auto text-sm">
          <div v-for="c in selectedItem?.complaints || []" :key="c.id" class="p-2.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <div class="flex justify-between text-xs text-slate-500">
              <span>{{ c.complaint_date?.slice(0, 10) }} • {{ c.category }}</span>
              <span class="font-semibold uppercase">{{ c.status }}</span>
            </div>
            <p class="mt-1">{{ c.description }}</p>
          </div>
          <p v-if="!selectedItem?.complaints?.length" class="text-xs text-slate-400">Belum ada komplain tercatat.</p>
        </div>
        <form @submit.prevent="submitComplaint" class="space-y-3 text-sm border-t pt-3">
          <div class="grid grid-cols-2 gap-2">
            <input v-model="complaintForm.complaint_date" type="date" required class="px-3 py-2 rounded border bg-white dark:bg-slate-800" />
            <select v-model="complaintForm.category" class="px-3 py-2 rounded border bg-white dark:bg-slate-800">
              <option value="kerusakan">Kerusakan</option>
              <option value="pemasangan">Pemasangan</option>
              <option value="pelayanan">Pelayanan</option>
              <option value="umum">Umum</option>
            </select>
          </div>
          <textarea v-model="complaintForm.description" rows="2" required placeholder="Catat detail komplain..." class="w-full px-3 py-2 rounded border bg-white dark:bg-slate-800"></textarea>
          <button type="submit" class="w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold">Simpan Komplain</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { laravelApi } from '../../../services/api'

const items = ref<any[]>([])
const branches = ref<any[]>([])
const provinces = ref<any[]>([])
const regencies = ref<any[]>([])
const districts = ref<any[]>([])
const villages = ref<any[]>([])
const loading = ref(false)
const submitting = ref(false)
const showModal = ref(false)
const showComplaintModal = ref(false)
const selectedItem = ref<any>(null)

const currentYear = new Date().getFullYear()
const dynamicYears = [currentYear, currentYear - 1, currentYear - 2, currentYear - 3]

const statusLabels: Record<string, string> = {
  draft: 'Draft',
  submitted: 'Diajukan',
  turnover_verification: 'Verifikasi Omzet',
  revision: 'Revisi',
  selection: 'Seleksi',
  pending_approval: 'Menunggu Persetujuan',
  approved: 'Disetujui',
  rejected: 'Ditolak',
  in_production: 'Proses Produksi',
  in_installation: 'Proses Pemasangan',
  completed: 'Selesai',
}

const filters = ref({
  search: '',
  submission_type: 'all',
  branch_id: '',
  status: 'all',
  date_from: '',
})

const defaultForm = () => ({
  submission_type: 'pnt_baru',
  request_date: new Date().toISOString().slice(0, 10),
  branch_id: '',
  sales_name: '',
  product_name: '',
  width_m: 3,
  height_m: 1,
  store_name: '',
  store_type: 'TB Reguler',
  customer_id: '',
  store_pic_name: '',
  store_pic_phone: '',
  store_email: '',
  store_width_m: null as number | null,
  store_length_m: null as number | null,
  store_operational_status: 'aktif',
  store_address: '',
  store_province: '',
  store_province_id: '',
  store_city: '',
  store_regency_id: '',
  store_district: '',
  store_district_id: '',
  store_village: '',
  store_village_id: '',
  store_postal_code: '',
  location_url: '',
  turnover_year_1: currentYear,
  turnover_amount_1: 0,
  turnover_year_2: currentYear - 1,
  turnover_amount_2: 0,
  existing_board_info: '',
  damage_condition: '',
  revisualization_reason: '',
  status: 'submitted',
})

const form = ref(defaultForm())
const files = ref<Record<string, File>>({})
const previews = ref<Record<string, { url: string; name: string; isImage: boolean }>>({})

const complaintForm = ref({
  complaint_date: new Date().toISOString().slice(0, 10),
  category: 'kerusakan',
  description: '',
})

const javaProvinceIds = ['31', '32', '33', '34', '35', '36']
const isJavaBranch = computed(() => javaProvinceIds.includes(String(form.value.store_province_id)))
const minTurnoverRequired = computed(() => (isJavaBranch.value ? 300000000 : 150000000))
const isTurnoverEligible = computed(() => {
  if (form.value.submission_type !== 'pnt_baru') return true
  return (form.value.turnover_amount_1 || 0) >= minTurnoverRequired.value &&
         (form.value.turnover_amount_2 || 0) >= minTurnoverRequired.value
})

const activeAttachments = computed(() => {
  if (form.value.submission_type === 'revisualisasi') {
    return [
      { key: 'damage_photo', label: 'Foto Kondisi Papan Nama Saat Ini', accept: 'image/*' },
      { key: 'installation_location_photo', label: 'Foto Lokasi Pemasangan', accept: 'image/*' },
    ]
  }
  return [
    { key: 'front_photo', label: '1. Foto Tampak Depan Toko', accept: 'image/*' },
    { key: 'geotag_photo', label: '2. Foto dengan Geotag', accept: 'image/*' },
    { key: 'facade_installation_photo', label: '3. Foto Bidang Muka & Titik Pemasangan PNT', accept: 'image/*' },
    { key: 'turnover_recap_doc', label: '4. Rekap Omzet 2 Tahun Terakhir', accept: '.pdf,.xlsx,.xls,image/*' },
    { key: 'owner_agreement_form', label: '5. Form Persetujuan Pemilik Toko', accept: '.pdf,image/*' },
  ]
})

const formatRp = (val: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0)

const fetchItems = async () => {
  loading.value = true
  try {
    const res = await laravelApi.get('/nmcc/pnt', { params: filters.value })
    items.value = res.data?.data?.data || []
  } finally {
    loading.value = false
  }
}

const fetchBranchesAndProvinces = async () => {
  const [bRes, pRes] = await Promise.all([
    laravelApi.get('/nmcc/master/branches'),
    laravelApi.get('/nmcc/wilayah/provinces'),
  ])
  branches.value = bRes.data?.data || []
  provinces.value = pRes.data?.data || []
}

const onProvinceChange = async () => {
  const p = provinces.value.find(x => x.id === form.value.store_province_id)
  form.value.store_province = p?.name || ''
  form.value.store_regency_id = ''
  form.value.store_district_id = ''
  form.value.store_village_id = ''
  regencies.value = []
  districts.value = []
  villages.value = []
  if (form.value.store_province_id) {
    const res = await laravelApi.get(`/nmcc/wilayah/regencies/${form.value.store_province_id}`)
    regencies.value = res.data?.data || []
  }
}

const onRegencyChange = async () => {
  const r = regencies.value.find(x => x.id === form.value.store_regency_id)
  form.value.store_city = r?.name || ''
  form.value.store_district_id = ''
  form.value.store_village_id = ''
  districts.value = []
  villages.value = []
  if (form.value.store_regency_id) {
    const res = await laravelApi.get(`/nmcc/wilayah/districts/${form.value.store_regency_id}`)
    districts.value = res.data?.data || []
  }
}

const onDistrictChange = async () => {
  const d = districts.value.find(x => x.id === form.value.store_district_id)
  form.value.store_district = d?.name || ''
  form.value.store_village_id = ''
  villages.value = []
  if (form.value.store_district_id) {
    const res = await laravelApi.get(`/nmcc/wilayah/villages/${form.value.store_district_id}`)
    villages.value = res.data?.data || []
  }
}

const onVillageChange = () => {
  const v = villages.value.find(x => x.id === form.value.store_village_id)
  form.value.store_village = v?.name || ''
}

const openLocationUrl = () => {
  if (form.value.location_url) window.open(form.value.location_url, '_blank')
}

const onFileSelect = (e: Event, key: string) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  files.value[key] = file
  previews.value[key] = {
    url: URL.createObjectURL(file),
    name: file.name,
    isImage: file.type.startsWith('image/'),
  }
}

const openCreateModal = (type: 'pnt_baru' | 'revisualisasi') => {
  form.value = defaultForm()
  form.value.submission_type = type
  files.value = {}
  previews.value = {}
  showModal.value = true
}

const submitForm = async () => {
  submitting.value = true
  try {
    const res = await laravelApi.post('/nmcc/pnt', form.value)
    const createdId = res.data?.data?.id
    if (createdId) {
      for (const [docType, file] of Object.entries(files.value)) {
        const fd = new FormData()
        fd.append('file', file)
        fd.append('document_type', docType)
        await laravelApi.post(`/nmcc/pnt/${createdId}/documents`, fd)
      }
    }
    showModal.value = false
    await fetchItems()
  } finally {
    submitting.value = false
  }
}

const openComplaintModal = (item: any) => {
  selectedItem.value = item
  showComplaintModal.value = true
}

const submitComplaint = async () => {
  if (!selectedItem.value) return
  await laravelApi.post('/nmcc/pnt-complaints', {
    store_id: selectedItem.value.store_id,
    pnt_item_id: selectedItem.value.id,
    branch_id: selectedItem.value.branch_id,
    ...complaintForm.value,
  })
  complaintForm.value.description = ''
  showComplaintModal.value = false
  await fetchItems()
}

onMounted(() => {
  fetchBranchesAndProvinces()
  fetchItems()
})
</script>

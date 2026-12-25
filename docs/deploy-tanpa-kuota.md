# Deploy tanpa kehabisan kuota GitHub Actions (tanpa install Ubuntu)

Konteks: repo **private** di GitHub Free hanya dapat **2.000 menit Actions/bulan**.
Repo ini pernah memakai 100% kuota karena **±248 push ke `main` dalam 30 hari**, dan setiap
push menjalankan build Nuxt + build Admin + ±12 langkah rsync (±8 menit/run).

## Tiga jalur (pilih sesuai kebutuhan)

| Jalur | Install di PC? | Menit Actions | Monitoring | Cocok kalau… |
|---|---|---|---|---|
| **A. Hemat menit di runner GitHub** (sudah aktif) | ❌ tidak | ±700–1.100/bln (masih di bawah 2.000) | ✅ Actions UI | kamu tidak mau install apa pun |
| **B. Deploy dari PC (`deploy-local.ps1`)** | ❌ tidak (cuma ssh/scp/tar bawaan Windows) | **0** | ⚠️ output terminal | kuota habis / perlu deploy sekarang |
| **C. Self-hosted runner di VM gratis 24/7** | ❌ tidak (di cloud) | **0, unlimited** | ✅ Actions UI | mau benar-benar unlimited tanpa menyentuh PC |
| D. Self-hosted runner di PC via WSL Ubuntu | ✅ ya (~4–6 GB) | 0, unlimited | ✅ Actions UI | hanya kalau kamu memang mau pakai WSL |

> Catatan: kuota Actions **reset tanggal 1 tiap bulan**. Saat kuota habis dan tidak ada budget,
> job GitHub-hosted langsung ditolak — jadi gunakan **jalur B** untuk deploy darurat.

---

## Jalur A — Hemat menit di runner GitHub (default sekarang)

Yang sudah terpasang di `.github/workflows/deploy.yml`:

1. **`paths-filter`** — build hanya app yang foldernya berubah:
   `frontend/website/**` → Nuxt · `frontend/admin/**` → Admin · `backend/laravel/**` + `deploy_bridge/**` → backend.
   Push yang hanya menyentuh satu app tidak lagi membangun app lain (dulu 79% build Nuxt mubazir).
2. **`concurrency: cancel-in-progress`** — push baru membatalkan run yang masih jalan (anti-antrean).
3. **`paths-ignore`** — push yang isinya cuma `*.md`, `docs/**`, `scratch/**`, `strix_runs/**` tidak memicu deploy.
4. **`workflow_dispatch` manual selalu build semuanya** — jadi tombol "Run workflow" tetap jadi
   cara aman untuk deploy paksa.
5. **`timeout-minutes: 45`** + cache npm di `setup-node`.

**Kebiasaan yang menghemat paling besar:** kerja harian di branch **`dev`** (push ke `dev` tidak
memicu workflow sama sekali — trigger hanya `main`), lalu merge `dev` → `main` saat rilis.
Dengan itu pemakaian turun ke ±150–250 menit/bulan.

Commit dokumentasi bisa ditandai `[skip ci]` di commit message supaya tidak memicu run.

---

## Jalur B — Deploy darurat dari PC (0 menit, tanpa WSL)

Semua tool yang dipakai sudah ada di Windows: `ssh`, `scp`, `tar` (System32).

**Sekali klik:** klik 2× file **`DEPLOY-KENCANA.bat`** di folder repo (atau shortcut
**"Deploy Kencana"** di Desktop). Yang terjadi otomatis:

1. jendela cmd terbuka dan menjalankan `deploy-local.ps1` (progress bar di situ),
2. **halaman status di browser terbuka sendiri** dan auto-refresh tiap 3 detik selama
   deploy jalan — banner kuning `SEDANG JALAN`, lalu berubah hijau `DEPLOY SELESAI`
   atau merah `DEPLOY GAGAL` saat selesai,
3. popup Windows + bunyi beep sebagai tanda selesai,
4. setelah deploy **berhasil**, jendela otomatis lanjut ke mode **auto-deploy**
   (`auto-deploy.ps1`): tiap 15 detik mengecek `origin/main`, dan kalau ada commit
   baru deploy jalan sendiri tanpa klik `DEPLOY-KENCANA.bat` lagi. Biarkan jendela
   terbuka; Ctrl+C untuk berhenti. Kalau deploy gagal, auto-deploy tidak jalan dan
   jendela berhenti (`pause`) supaya pesan error bisa dibaca.

```powershell
# sekali saja:
Copy-Item .env.deploy.example .env.deploy.local     # isi SSH_HOST/PORT/USERNAME/KEY + Cloudflare + API keys

# build + upload:
powershell -ExecutionPolicy Bypass -File .\deploy-local.ps1
powershell -ExecutionPolicy Bypass -File .\deploy-local.ps1 -SkipWebsite    # hanya admin/backend
powershell -ExecutionPolicy Bypass -File .\deploy-local.ps1 -UploadOnly     # pakai hasil build yang ada
powershell -ExecutionPolicy Bypass -File .\deploy-local.ps1 -SkipBackend
powershell -ExecutionPolicy Bypass -File .\deploy-local.ps1 -StaticFolders assets,images   # kalau ada aset berubah
```

Alurnya sama dengan `deploy.yml`: build di Windows → `tar` + `scp` → extract di server →
symlink release atomic → permission → migrate/seed/optimize → prune 5 release → purge Cloudflare.

Catatan penting:

- **Static media tidak ikut kecuali diminta.** Totalnya ±837 MB (assets 487 MB, images 299 MB,
  docs 47 MB, models 4 MB). Tanpa `rsync`, upload selalu full → jadi folder besar hanya di-upload
  kalau kamu sebut di `-StaticFolders` (dikirim tanpa kompresi karena isinya media yang sudah terkompresi).
  File kecil di root (`favicon*`, `robots.txt`, `site.webmanifest`, `google*.html`) selalu ikut.
- **PowerShell memblokir script** di PC ini → selalu pakai `-ExecutionPolicy Bypass -File ...`
  atau izinkan sekali: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- **Private key**: script menyalin `deploy_key` ke `%TEMP%\kencana_deploy_key` dan membatasi ACL-nya
  (OpenSSH Windows menolak key dengan izin terlalu longgar). Salinan dihapus di akhir run.
- **Admin portal** di-upload dengan `-Clean` (isi folder dikosongkan dulu) karena tidak ada
  rsync `--delete`; downtime admin hanya beberapa detik.
- `.env.deploy.local` **tidak** di-commit (sudah masuk `.gitignore` lewat pola `.env.*.local`).

---

### Tampilan status deploy (khusus jalur B)

`deploy-local.ps1` menampilkan progres di beberapa tempat sekaligus:

| Tampilan | Di mana |
|---|---|
| Progress bar + judul window (`Deploy 3/10 - ...`) | jendela PowerShell, selama jalan |
| `logs\deploy\status.json` | ditulis tiap tahap (bisa dibaca script lain) |
| `logs\deploy\latest-status.html` | terbuka otomatis di browser saat selesai/gagal |
| Popup Windows "DEPLOY SELESAI" / "DEPLOY GAGAL" + bunyi beep | layar, saat selesai/gagal |

Cek status kapan saja tanpa melihat jendela deploy-nya:

```powershell
powershell -ExecutionPolicy Bypass -File .\deploy-status.ps1            # sekali lihat
powershell -ExecutionPolicy Bypass -File .\deploy-status.ps1 -Watch     # refresh tiap 2 detik
powershell -ExecutionPolicy Bypass -File .\deploy-status.ps1 -Open      # buka halaman HTML
powershell -ExecutionPolicy Bypass -File .\deploy-status.ps1 -Json      # status.json mentah
```

Popup / auto-open browser bisa dimatikan: `deploy-local.ps1 -NoPopup -NoOpen`.

### Log & rollback (khusus jalur B)

- Setiap run `deploy-local.ps1` otomatis menulis log ke `logs\deploy\deploy-<timestamp>.log`
  (20 log terakhir disimpan, yang lama dihapus otomatis; `logs/` sudah masuk `.gitignore`).
  Kalau script gagal di tengah, log tetap tersimpan.
- Rollback website Nuxt ke release sebelumnya — 5 release terakhir disimpan di server:

```powershell
powershell -ExecutionPolicy Bypass -File .\rollback.ps1 -List      # lihat daftar release + yang aktif
powershell -ExecutionPolicy Bypass -File .\rollback.ps1             # mundur 1 release
powershell -ExecutionPolicy Bypass -File .\rollback.ps1 -Back 2     # mundur 2 release
powershell -ExecutionPolicy Bypass -File .\rollback.ps1 -To 20261224120000
powershell -ExecutionPolicy Bypass -File .\rollback.ps1 -NoPurge    # tanpa purge Cloudflare
```

  ⚠️ Rollback hanya untuk **website Nuxt** (symlink `~/nuxt-web/.output` + restart Passenger).
  Admin (`public_html/admin`) dan Laravel ditimpa langsung → untuk dua itu rollback = checkout
  commit lama lalu deploy ulang.

---

## Jalur C — Self-hosted runner di VM gratis 24/7 (tanpa naruh apa pun di PC)

Kalau nanti mau **0 menit tanpa batas dan tetap auto-deploy** tapi PC tidak mau dibebani:

1. Buat VM gratis selamanya:
   - **Google Cloud e2-micro** (Always Free, region tertentu) — 1 vCPU / 1 GB RAM →
     **wajib tambah swap 2–3 GB**, build jadi ±10–15 menit.
   - **Oracle Cloud Always Free** (Ampere A1 ARM64, sampai 4 OCPU / 24 GB) — jauh lebih cepat,
     tapi Oracle bisa menghentikan instance yang idle lama, jadi perlu dipantau.
2. Install runner di VM: `bash .github/scripts/setup-runner.sh <TOKEN> kencana-vm`
   (script yang sama seperti jalur D, jalan di Ubuntu asli/ARM64 — sudah menangani `arm64`).
3. Deploy tetap dari tombol: **Actions → Run workflow → runner: `self-hosted`**.
   Kalau mau otomatis tiap push, ubah `runs-on` di `deploy.yml` kembali ke `self-hosted` saja.

Kuota Actions tetap **0 menit** karena self-hosted runner tidak dihitung
(GitHub Docs: *"Self-hosted runners … remain free independently"*).

---

## Jalur D — Self-hosted runner di PC sendiri via WSL Ubuntu (opsional)

Hanya kalau kamu memang ingin: butuh ±4–6 GB di drive D dan Systemd aktif di WSL.

```powershell
# PowerShell as Administrator
wsl --update
wsl --install Ubuntu --location D:\WSL\Ubuntu
```

```bash
# di Ubuntu: pastikan systemd aktif, lalu
systemctl is-system-running          # harus: running / degraded
cd /mnt/d/Website/KMB/Project-kencana-new
bash .github/scripts/setup-runner.sh <TOKEN> kencana-pc
```

Auto-start saat Windows boot (PowerShell as Administrator):

```powershell
$action  = New-ScheduledTaskAction -Execute 'wsl.exe' -Argument '-d Ubuntu -- /bin/true'
$trigger = New-ScheduledTaskTrigger -AtLogOn
Register-ScheduledTask -TaskName 'WSL-Ubuntu-Runner' -Action $action -Trigger $trigger -Force
```

Setelah runner muncul **Idle** di Settings → Actions → Runners, deploy 0 menit lewat
**Actions → Run workflow → runner: `self-hosted`** (atau ubah `runs-on` agar otomatis).

---

## Troubleshooting

| Gejala | Solusi |
|---|---|
| "You have used 100% of the Actions minutes" | Tunggu reset tanggal 1, **atau** deploy lewat jalur B (`deploy-local.ps1`, 0 menit) |
| `running scripts is disabled on this system` | `powershell -ExecutionPolicy Bypass -File .\deploy-local.ps1` |
| `Permissions ... are too open` (ssh) | Script sudah menangani (copy key + `icacls`); pastikan `SSH_KEY_PATH` benar |
| Deploy jalan tapi website tidak berubah | Cek apakah foldernya ikut berubah — kalau tidak, build app itu memang dilewati (paths-filter). Pakai `-UploadOnly`/workflow_dispatch untuk paksa |
| Ingin deploy paksa semua app | **Actions → Run workflow** (manual selalu build semua) |
| Kuota terpakai lebih cepat dari perkiraan | Cek *Settings → Billing → Actions*; lihat run mana yang paling lama, biasanya `vue-tsc` di build admin |

---

## Catatan keamanan

1. Runner self-hosted (jalur C/D) hanya boleh dipakai di **repo private**; jangan pernah memasangnya
   untuk `pull_request` dari fork. Workflow ini hanya `push` ke `main` + `workflow_dispatch` → aman.
2. Saat job jalan, `SSH_PRIVATE_KEY` & token Cloudflare di-decrypt di memori mesin runner →
   hanya jalankan di mesin yang kamu kontrol penuh.
3. Siapa pun yang bisa **push ke `main`** bisa mengubah `.github/workflows/deploy.yml` dan mencetak
   secret → kalau ada partner kolaborasi, aktifkan **branch protection** di `main`
   (require PR review) + Code Owners untuk `.github/workflows/**`.
4. `deploy_key`, `.env.deploy.local`, dan `laravel-production.env` **tidak boleh di-commit**
   (semuanya sudah ada di `.gitignore`).

---

## Jalur B+ — Auto-deploy saat commit (pengganti Actions)

Klik 2x **`AUTO-DEPLOY.bat`**. Biarkan jendelanya terbuka. Setiap 15 detik script
(`auto-deploy.ps1`) mengecek `origin/main`; kalau ada commit baru yang belum ter-deploy,
deploy lokal jalan sendiri (hanya app yang filenya berubah), dan
`logs\deploy\latest-status.html` terus auto-refresh: kuning `SEDANG JALAN` -> hijau
`DEPLOY SELESAI` / merah `DEPLOY GAGAL`.

Alur kerja jadi sama seperti Actions: commit -> push ke `main` -> deploy jalan otomatis
sampai berhasil. Kalau gagal, commit yang sama tidak diulang otomatis; perbaiki lalu
commit/push baru. Kalau working tree kotor, auto-deploy menunggu.

### Gambar/aset static ikut ter-deploy otomatis

File baru/berubah di `frontend/website/public/{assets,images,fonts,models,docs}/` yang ikut
commit+pushed otomatis dikirim ke hosting saat deploy (per file lewat `scp`, bukan upload
penuh folder). File yang dihapus di lokal ikut dihapus di server. Ini pengganti `rsync`
Actions tanpa perlu install rsync di Windows.

- Folder static besar (`assets` 491 MB, `images` 304 MB, dst.) tetap tidak di-upload penuh
  kecuali diminta manual: `powershell -ExecutionPolicy Bypass -File .\deploy-local.ps1 -StaticFolders assets,images`.
- `public/katalog` tidak termasuk upload otomatis (sama seperti workflow Actions lama).

### Kalau dua PC (kamu + partner) sama-sama deploy

Setiap deploy yang selesai dicatat di server (file `~/.kencana-deploy-history.jsonl`)
berisi waktu, PC, commit, dan hasil. Halaman `latest-status.html` menampilkan status
terakhir plus tabel **Riwayat deploy (semua PC)**, jadi deploy kamu dan partner
kelihatan semua.

- **Commit yang sama sudah di-deploy partner** -> deploy di PC ini dilewati
  (banner biru `SUDAH DI-DEPLOY PARTNER`, exit 0). Untuk tetap deploy paksa:
  tambahkan `-Force`.
- **Partner sedang deploy saat kamu mulai** -> PC ini menunggu (banner oranye
  `MENUNGGU DEPLOY LAIN`, exit 2). Auto-deploy mengecek lagi beberapa detik kemudian:
  kalau commit-nya sama, dilewati; kalau berbeda, PC ini deploy setelah lock server lepas.

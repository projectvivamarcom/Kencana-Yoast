# Panduan Menjalankan Ollama Online & Gratis (Production Ready)

Dokumen ini menjelaskan cara mengaktifkan model AI **Ollama secara Online** sehingga saat website Kencana di-publish ke hosting / cloud / VPS, chatbot **MiCan** tetap terhubung dengan AI secara gratis dan tanpa batas.

---

## 1. Konsep Arsitektur Chatbot Kencana

Website publik Kencana (`frontend/website`) menggunakan Nuxt 3 dengan arsitektur **Server Gateway**:
```
[Browser Pengunjung] 
       ↓ (HTTPS)
[Nuxt Server: /api/chat]  ← (Aman dari CORS & Mixed Content)
       ↓ (Koneksi Online)
[Server Ollama Online / Cloud AI]
```

Keuntungannya:
1. **Bebas Masalah CORS**: Pengunjung tidak memanggil Ollama secara langsung dari browser mereka.
2. **Keamanan URL & Token**: URL server Ollama atau kredensial disimpan aman di sisi server (environment variable), tidak bocor ke publik.
3. **Smart Fallback**: Jika server AI sedang restart atau koneksi lambat, sistem otomatis memberikan jawaban pintar seputar produk Kencana tanpa menampilkan error ke pengunjung.

---

## 2. Cara Membuat Ollama Online Gratis (Pilihan 1: Cloudflare Tunnel)

> [!TIP]
> **Metode Paling Hemat & 100% Tanpa Batas**: Anda bisa menjalankan Ollama di komputer/server kantor (bahkan PC Windows/Linux biasa dengan GPU), lalu mengeksposnya ke internet menggunakan **Cloudflare Tunnel (100% Gratis)**.

### Langkah-langkah:
1. **Jalankan Ollama di Mesin Anda**:
   Pastikan Ollama aktif dan listen ke semua host:
   - Di Windows PowerShell:
     ```powershell
     $env:OLLAMA_HOST = "0.0.0.0:11434"
     ollama serve
     ```
2. **Install Cloudflare Tunnel (cloudflared)**:
   - Download `cloudflared` gratis dari [developers.cloudflare.com](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/).
   - Jalankan tunnel instan (Quick Tunnel) gratis:
     ```bash
     cloudflared tunnel --url http://localhost:11434
     ```
   - Cloudflare akan memberikan URL publik dengan HTTPS gratis, misalnya:
     `https://nama-acak.trycloudflare.com`
3. **Masukkan URL ke Website Kencana**:
   Buka file `.env` di hosting website Anda, lalu isi:
   ```env
   OLLAMA_BASE_URL=https://nama-acak.trycloudflare.com
   OLLAMA_MODEL=llama3.2
   ```
4. **Selesai!** Chatbot MiCan di website yang sudah di-publish sekarang otomatis berkomunikasi dengan Ollama Anda secara online, gratis, dan tanpa batas token.

---

## 3. Cara Deploy Ollama di Cloud VPS Linux (Pilihan 2)

Jika Anda memiliki VPS cloud (Ubuntu/Debian):
1. Install Ollama:
   ```bash
   curl -fsSL https://ollama.com/install.sh | sh
   ```
2. Unduh model AI yang diinginkan:
   ```bash
   ollama pull llama3.2
   # atau model alternatif yang fasih berbahasa Indonesia:
   ollama pull qwen2.5:7b
   ```
3. Konfigurasi Nginx Reverse Proxy dengan SSL (Let's Encrypt) mengarah ke port `11434`.
4. Masukkan domain VPS Anda ke `.env`:
   ```env
   OLLAMA_BASE_URL=https://ai.kencanaindonesia.co.id
   OLLAMA_MODEL=llama3.2
   ```

---

## 4. Opsi Cadangan: Cloud AI Gratis Tanpa Nyalakan Server Sendiri (Pilihan 3)

Jika Anda tidak ingin menyalakan PC/server sendiri, Anda bisa menggunakan **Groq Cloud** yang menyediakan model open-source (Llama 3.3 / Llama 3.1) secara **Gratis dan Tercepat di Dunia** (500+ token/detik):

1. Daftar gratis di [console.groq.com](https://console.groq.com) (tanpa kartu kredit).
2. Buat API Key di menu *API Keys*.
3. Masukkan ke file `.env` website:
   ```env
   AI_PROVIDER=groq
   GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxx
   GROQ_MODEL=llama-3.3-70b-versatile
   ```
4. Chatbot MiCan akan langsung online 24 jam dengan kecepatan super tinggi secara gratis!

---

## 5. Ringkasan Variabel Environment (`.env`)

File `.env` pada `frontend/website`:
```env
# Mode 1: Ollama Online (Cloudflare Tunnel atau VPS)
AI_PROVIDER=ollama
OLLAMA_BASE_URL=https://url-ollama-online-anda.com
OLLAMA_MODEL=llama3.2
OLLAMA_API_KEY=

# Mode 2: Groq Cloud (Opsional jika ingin tanpa server)
# AI_PROVIDER=groq
# GROQ_API_KEY=gsk_xxxx
# GROQ_MODEL=llama-3.3-70b-versatile
```


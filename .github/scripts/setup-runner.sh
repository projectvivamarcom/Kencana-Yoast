#!/usr/bin/env bash
# =============================================================================
#  Install GitHub Actions SELF-HOSTED RUNNER untuk Kencana (Ubuntu / WSL2)
#
#  Kenapa: self-hosted runner TIDAK memakai kuota menit Actions (gratis, unlimited,
#  resmi menurut dokumentasi billing GitHub), repo tetap private, dan deploy tetap
#  bisa dipantau dari tab Actions (live log, history, re-run, cancel).
#
#  Pemakaian (di dalam WSL Ubuntu, sebagai USER BIASA — bukan root):
#    1) Ambil token: GitHub → repo → Settings → Actions → Runners
#                    → "New self-hosted runner" → salin token di baris ./config.sh
#    2) bash .github/scripts/setup-runner.sh <TOKEN> [NAMA_RUNNER]
#
#  Script ini idempoten: kalau runner sudah terdaftar, langkah config dilewati.
# =============================================================================
set -euo pipefail

REPO_URL="https://github.com/projectvivamarcom/Kencana-Yoast"
SERVICE_NAME_DEFAULT="actions.runner.projectvivamarcom-Kencana-Yoast"
TOKEN="${1:-}"
RUNNER_NAME="${2:-kencana-pc}"
RUNNER_DIR="$HOME/actions-runner"
# Label tambahan. "linux" (huruf kecil) dipakai runs-on: [self-hosted, linux] di deploy.yml
LABELS="linux,kencana-pc"

if [ -z "$TOKEN" ]; then
  echo "❌ Token belum diberikan."
  echo "   Pemakaian : bash $0 <RUNNER_TOKEN> [NAMA_RUNNER]"
  echo "   Ambil token: $REPO_URL → Settings → Actions → Runners → New self-hosted runner"
  exit 1
fi

if [ "$(id -u)" -eq 0 ]; then
  echo "❌ Jangan jalankan sebagai root. Jalankan sebagai user WSL biasa (script ini memakai sudo bila perlu)."
  exit 1
fi

echo "▶ 1/6 Install dependency (curl, jq, rsync, openssh-client, git)…"
sudo apt-get update -qq
sudo apt-get install -y -qq curl ca-certificates jq rsync openssh-client git

echo "▶ 2/6 Deteksi versi runner terbaru…"
case "$(uname -m)" in
  x86_64)        RUNNER_ARCH="x64" ;;
  aarch64|arm64) RUNNER_ARCH="arm64" ;;
  *) echo "❌ Arsitektur tidak didukung: $(uname -m)"; exit 1 ;;
esac
RUNNER_VERSION="$(curl -fsSL https://api.github.com/repos/actions/runner/releases/latest \
  | jq -r '.tag_name' | sed 's/^v//')"
echo "   Versi $RUNNER_VERSION (arch: $RUNNER_ARCH)"

echo "▶ 3/6 Unduh runner ke $RUNNER_DIR…"
mkdir -p "$RUNNER_DIR"
cd "$RUNNER_DIR"
if [ ! -x ./config.sh ]; then
  curl -fsSL -o runner.tar.gz \
    "https://github.com/actions/runner/releases/download/v${RUNNER_VERSION}/actions-runner-linux-${RUNNER_ARCH}-${RUNNER_VERSION}.tar.gz"
  tar xzf runner.tar.gz
  rm -f runner.tar.gz
fi

echo "▶ 4/6 Registrasi runner ke repo…"
if [ -f .runner ]; then
  echo "   ⏭  Runner sudah terdaftar di folder ini — config dilewati."
else
  ./config.sh \
    --url "$REPO_URL" \
    --token "$TOKEN" \
    --name "$RUNNER_NAME" \
    --labels "$LABELS" \
    --work "_work" \
    --unattended \
    --replace
fi

echo "▶ 5/6 Pasang sebagai service (auto-start)…"
if [ -d /run/systemd/system ]; then
  sudo ./svc.sh install "$USER"
  sudo ./svc.sh start
else
  cat <<EOF
   ⚠️  systemd tidak aktif di WSL ini → service belum bisa dipasang.
       Aktifkan dulu:
         sudo bash -c 'printf "[boot]\\nsystemd=true\\n" >> /etc/wsl.conf'
       lalu dari PowerShell:  wsl --shutdown
       lalu jalankan ulang:   bash $0 <TOKEN>   (dependency & config tidak diulang)

       Alternatif sementara tanpa systemd (harus jalan terus):  cd $RUNNER_DIR && ./run.sh
EOF
  exit 0
fi

echo "▶ 6/6 Cek service…"
echo "   Status: $(systemctl is-active "${SERVICE_NAME_DEFAULT}.${RUNNER_NAME}.service" 2>/dev/null || echo unknown)"
echo
echo "✅ Selesai. Cek di: $REPO_URL/settings/actions/runners — runner harus muncul 'Idle'."
echo "   Uji deploy: Actions → '🚀 Deploy Kencana ke Niagahoster' → Run workflow → runner: self-hosted"
echo
echo "⚠️  PENTING: WSL tidak menyala sendiri saat Windows boot."
echo "    Daftarkan Scheduled Task auto-start — lihat docs/deploy-selfhosted-runner.md"

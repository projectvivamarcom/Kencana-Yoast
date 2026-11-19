<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{ $emailSubject ?? 'Penawaran & Estimasi Kencana' }}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.6;
      color: #334155;
      background-color: #f1f5f9;
      margin: 0;
      padding: 32px 16px;
      -webkit-font-smoothing: antialiased;
    }
    p { margin: 0 0 14px 0; }
    h2 { margin: 20px 0 10px 0; font-size: 18px; color: #0f172a; font-weight: 700; line-height: 1.3; }
    h3 { margin: 18px 0 8px 0; font-size: 15px; color: #0f172a; font-weight: 700; }
    table { border-collapse: collapse; width: 100%; }
    .btn-wa {
      display: inline-block;
      background-color: #059669;
      color: #ffffff !important;
      font-weight: 700;
      font-size: 14px;
      padding: 13px 26px;
      border-radius: 10px;
      text-decoration: none !important;
      text-align: center;
      box-shadow: 0 4px 6px -1px rgba(5, 150, 105, 0.2);
    }
    .btn-catalog {
      display: inline-block;
      background-color: #dc2626;
      color: #ffffff !important;
      font-weight: 700;
      font-size: 14px;
      padding: 13px 26px;
      border-radius: 10px;
      text-decoration: none !important;
      text-align: center;
    }
    @media only screen and (max-width: 620px) {
      .email-container { width: 100% !important; border-radius: 12px !important; }
      .email-header { padding: 24px 20px !important; }
      .email-body { padding: 24px 20px !important; }
      .email-footer { padding: 20px 16px !important; }
      .btn-wa, .btn-catalog { display: block !important; width: 100% !important; box-sizing: border-box !important; margin-bottom: 10px !important; }
    }
  </style>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #334155; background-color: #f1f5f9; margin: 0; padding: 32px 16px;">

  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table role="presentation" class="email-container" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05);" cellspacing="0" cellpadding="0">
          
          <!-- Header Banner -->
          <tr>
            <td class="email-header" style="background: linear-gradient(135deg, #991b1b 0%, #dc2626 55%, #b91c1c 100%); padding: 30px 28px; text-align: left;">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="display: inline-block; font-size: 24px; font-weight: 900; color: #ffffff; letter-spacing: 1px;">KENCANA<sup style="font-size: 11px;">&reg;</sup></span>
                    <div style="color: #fecaca; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; margin-top: 2px;">
                      Ahlinya Baja Ringan &bull; SNI 8399:2017
                    </div>
                  </td>
                  <td align="right">
                    <span style="display: inline-block; background-color: rgba(255, 255, 255, 0.18); color: #ffffff; font-size: 11px; font-weight: 700; padding: 5px 12px; border-radius: 20px; border: 1px solid rgba(255, 255, 255, 0.3);">
                      {{ $estimation->ticket_code }}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td class="email-body" style="padding: 32px 28px; background-color: #ffffff;">
              <p style="font-size: 15px; color: #0f172a; margin-bottom: 12px;">
                Halo <strong>{{ $recipientName }}</strong>,
              </p>
              <p style="font-size: 13.5px; color: #475569; margin-bottom: 22px;">
                Terima kasih telah menghitung kebutuhan material di <strong>Kalkulator Baja Ringan Kencana</strong>. Berikut kami lampirkan rangkuman resmi estimasi kebutuhan fisik material untuk rencana proyek Anda:
              </p>

              <!-- Project Header Card -->
              <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
                <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                  <tr>
                    <td style="padding-bottom: 6px;">
                      <span style="font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px; display: block;">Judul Proyek / Perhitungan</span>
                      <strong style="font-size: 14px; color: #0f172a;">{{ $estimation->title ?: 'Kalkulasi Estimasi Kencana' }}</strong>
                    </td>
                  </tr>
                  @php
                    $dimP = $inputs['panjang'] ?? $inputs['panjangBangunan'] ?? null;
                    $dimL = $inputs['lebar'] ?? $inputs['lebarBangunan'] ?? null;
                    $sudut = $inputs['sudutKemiringan'] ?? $inputs['sudut'] ?? null;
                  @endphp
                  @if($dimP && $dimL)
                  <tr>
                    <td style="padding-top: 6px; border-top: 1px dashed #e2e8f0;">
                      <span style="font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: 600;">Dimensi Bangunan:</span>
                      <span style="font-size: 12.5px; font-weight: 700; color: #0f172a; font-family: monospace;">{{ $dimP }} m &times; {{ $dimL }} m</span>
                      @if($sudut)
                        <span style="font-size: 11px; color: #64748b; margin-left: 10px;">(Kemiringan: {{ $sudut }}&deg;)</span>
                      @endif
                    </td>
                  </tr>
                  @endif
                </table>
              </div>

              <!-- Materials Table -->
              <h3 style="font-size: 13.5px; color: #0f172a; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px;">
                📦 Rincian Kebutuhan Material Kencana
              </h3>
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; margin-bottom: 22px;">
                <thead>
                  <tr style="background-color: #f1f5f9; border-bottom: 1px solid #e2e8f0;">
                    <th style="padding: 10px 14px; font-size: 12px; font-weight: 700; color: #475569; text-align: left;">Item Material / Komponen</th>
                    <th style="padding: 10px 14px; font-size: 12px; font-weight: 700; color: #475569; text-align: right;">Estimasi Kebutuhan</th>
                  </tr>
                </thead>
                <tbody>
                  @forelse($results as $key => $val)
                  <tr style="border-bottom: 1px solid #f1f5f9;">
                    <td style="padding: 10px 14px; font-size: 12.5px; color: #334155; font-weight: 500;">
                      {{ ucwords(trim(preg_replace('/(?<!\ )[A-Z]/', ' $0', $key))) }}
                    </td>
                    <td style="padding: 10px 14px; font-size: 12.5px; color: #0f172a; font-weight: 700; text-align: right; font-family: monospace;">
                      {{ is_numeric($val) ? number_format($val, 0, ',', '.') : $val }}
                    </td>
                  </tr>
                  @empty
                  <tr>
                    <td colspan="2" style="padding: 12px 14px; text-align: center; color: #94a3b8; font-size: 12px;">
                      Data material belum tersedia.
                    </td>
                  </tr>
                  @endforelse
                </tbody>
              </table>

              @if(!empty($customNote))
              <!-- Custom Note / Special Discount Offer -->
              <div style="background-color: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 14px 16px; margin-bottom: 22px;">
                <span style="font-size: 11px; font-weight: 800; color: #dc2626; text-transform: uppercase; display: block; margin-bottom: 4px;">
                  🎁 Catatan &amp; Penawaran Khusus dari Tim Kencana:
                </span>
                <p style="font-size: 13px; color: #991b1b; margin: 0; line-height: 1.5; white-space: pre-line;">
                  {{ $customNote }}
                </p>
              </div>
              @endif

              <!-- CTA WhatsApp Box -->
              <div style="background: linear-gradient(to right, #ecfdf5, #f0fdf4); border: 1px solid #a7f3d0; border-radius: 14px; padding: 20px; text-align: center; margin-top: 10px; margin-bottom: 20px;">
                <h4 style="margin: 0 0 6px 0; font-size: 14px; color: #065f46; font-weight: 800;">
                  Dapatkan Harga Resmi &amp; Diskon Proyek
                </h4>
                <p style="font-size: 12px; color: #047857; margin-bottom: 16px;">
                  Hubungi customer service Halo KENCANA via WhatsApp untuk pricelist resmi, ketersediaan stok, diskon volume, atau info toko/distributor terdekat.
                </p>
                @php
                  $waMessage = "Halo KENCANA, saya ingin konsultasi penawaran harga untuk estimasi proyek " . ($estimation->title ?: 'Material Kencana') . " (Kode: " . $estimation->ticket_code . ")";
                  $waLink = "https://wa.me/6281131158000?text=" . urlencode($waMessage);
                @endphp
                <a href="{{ $waLink }}" target="_blank" class="btn-wa">
                  💬 Konsultasi ke Halo KENCANA via WhatsApp
                </a>
              </div>

              <p style="font-size: 11.5px; color: #94a3b8; line-height: 1.5; text-align: center; margin-top: 24px; margin-bottom: 0;">
                *Kalkulator Kencana menghitung estimasi jumlah fisik material. Ketebalan profil berstandar SNI 8399:2017 dengan jaminan mutu <em>"Kualitas Pasti, Tidak Tipu-Tipu"</em>.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="email-footer" style="background-color: #f8fafc; padding: 24px 28px; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="font-size: 12px; font-weight: 700; color: #0f172a; margin-bottom: 4px;">
                PT Kencana Maju Bersama
              </p>
              <p style="font-size: 11px; color: #64748b; margin-bottom: 8px;">
                Jl. Bubutan No. 127–135, Surabaya, Jawa Timur &bull; Halo KENCANA: 0811-3115-8000
              </p>
              <p style="font-size: 10.5px; color: #94a3b8; margin: 0;">
                Email ini dikirimkan otomatis karena Anda melakukan perhitungan di <a href="https://kencanaindonesia.co.id/kalkulator-kencana" style="color: #dc2626; text-decoration: none;">Kalkulator Kencana</a>.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>

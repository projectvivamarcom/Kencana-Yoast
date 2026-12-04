<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{ $campaign->title }}</title>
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
    ul, ol { margin: 0 0 14px 0; padding-left: 22px; }
    li { margin-bottom: 6px; }
    h2 { margin: 20px 0 10px 0; font-size: 18px; color: #0f172a; font-weight: 700; line-height: 1.3; }
    h3 { margin: 18px 0 8px 0; font-size: 16px; color: #0f172a; font-weight: 700; }
    h4 { margin: 14px 0 6px 0; font-size: 14px; color: #1e293b; font-weight: 700; }
    blockquote { border-left: 4px solid #dc2626; padding: 10px 14px; margin: 16px 0; color: #475569; font-style: italic; background-color: #fef2f2; border-radius: 0 8px 8px 0; }
    a { color: #dc2626; text-decoration: underline; font-weight: 600; }
    img { max-width: 100%; height: auto; border-radius: 8px; }
    strong, b { font-weight: 700; color: #0f172a; }
    table { border-collapse: collapse; }
    .btn-cta {
      display: inline-block;
      background-color: #dc2626;
      color: #ffffff !important;
      font-weight: 700;
      font-size: 14px;
      padding: 13px 28px;
      border-radius: 10px;
      text-decoration: none !important;
      letter-spacing: 0.2px;
      text-align: center;
      transition: background-color 0.2s;
    }
    .btn-cta:hover {
      background-color: #b91c1c;
    }
    @media only screen and (max-width: 620px) {
      .email-container { width: 100% !important; border-radius: 12px !important; }
      .email-header { padding: 24px 20px !important; }
      .email-body { padding: 24px 20px !important; }
      .email-footer { padding: 20px 16px !important; }
      .btn-cta { display: block !important; width: 100% !important; box-sizing: border-box !important; }
    }
  </style>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #334155; background-color: #f1f5f9; margin: 0; padding: 32px 16px;">
  
  @if(!empty($campaign->preview_text))
  <!-- Preheader preview text for email clients -->
  <div style="display: none; font-size: 1px; color: #f1f5f9; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden;">
    {{ $campaign->preview_text }}
  </div>
  @endif

  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table role="presentation" class="email-container" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.04);" cellspacing="0" cellpadding="0">
          
          <!-- Header Banner -->
          <tr>
            <td class="email-header" style="background: linear-gradient(135deg, #991b1b 0%, #dc2626 55%, #b91c1c 100%); padding: 32px 28px; text-align: left;">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <div style="margin-bottom: 10px;">
                      @php
                        $categoryLabels = [
                          'promo' => '🏷️ Penawaran Spesial & Promo Diskon',
                          'event' => '🎪 Undangan Acara & Kegiatan Kencana',
                          'product' => '🚀 Info Produk Baru & Katalog',
                          'announcement' => '📢 Pengumuman Resmi Kencana',
                        ];
                        $badgeLabel = $categoryLabels[$campaign->category] ?? (trim((string) $campaign->category) !== '' ? trim((string) $campaign->category) : 'KENCANA NEWSLETTER');
                      @endphp
                      <span style="display: inline-block; background-color: rgba(255, 255, 255, 0.2); backdrop-filter: blur(4px); color: #ffffff; font-size: 10.5px; font-weight: 800; letter-spacing: 0.8px; text-transform: uppercase; padding: 5px 12px; border-radius: 9999px; border: 1px solid rgba(255, 255, 255, 0.25);">
                        {{ $badgeLabel }}
                      </span>
                    </div>

                    <h1 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.3px; line-height: 1.3;">
                      {{ $campaign->title }}
                    </h1>
                    
                    <p style="color: #fee2e2; margin: 8px 0 0 0; font-size: 12px; font-weight: 500;">
                      KENCANA Baja Ringan &bull; Tidak Tipu-Tipu
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Content Body -->
          <tr>
            <td class="email-body" style="padding: 34px 28px; font-size: 14.5px; color: #1e293b; line-height: 1.75;">
              @php
                $renderedBody = str_replace('{email}', e($recipientEmail), $campaign->body);
                $renderedBody = str_replace('{unsubscribe_url}', e($unsubscribeUrl), $renderedBody);

                if (isset($message) && strip_tags($renderedBody) !== $renderedBody) {
                  $uploadsRoot = realpath(public_path('uploads'));
                  $embeddedImages = [];
                  $renderedBody = preg_replace_callback(
                    '/(<img\b[^>]*?\bsrc=["\'])([^"\']+)(["\'][^>]*>)/i',
                    function ($matches) use ($message, $uploadsRoot, &$embeddedImages) {
                      $src = html_entity_decode($matches[2], ENT_QUOTES, 'UTF-8');
                      $path = parse_url($src, PHP_URL_PATH);
                      if ($path && $uploadsRoot) {
                        $relativePath = ltrim($path, '/');
                        if (str_starts_with($relativePath, 'uploads/')) {
                          $realLocalPath = realpath(public_path($relativePath));
                          if ($realLocalPath && str_starts_with($realLocalPath, $uploadsRoot) && is_file($realLocalPath)) {
                            if (!isset($embeddedImages[$realLocalPath])) {
                              // Pakai nama file asli (dengan ekstensi) agar lampiran tidak tampil sebagai nama acak.
                               $baseName = basename($realLocalPath);
                               $ext = pathinfo($baseName, PATHINFO_EXTENSION);
                               $usedNames = array_map(fn ($cid) => substr($cid, 4), $embeddedImages);
                               $embedName = $baseName;
                               $counter = 2;
                               while (in_array($embedName, $usedNames, true)) {
                                 $embedName = pathinfo($baseName, PATHINFO_FILENAME) . '-' . $counter++ . ($ext ? '.' . $ext : '');
                               }
                               $embeddedImages[$realLocalPath] = $message->embedData(file_get_contents($realLocalPath), $embedName, mime_content_type($realLocalPath) ?: null);
                            }
                            return $matches[1] . e($embeddedImages[$realLocalPath]) . $matches[3];
                          }
                        }
                      }
                      return $matches[0];
                    },
                    $renderedBody
                  );
                }
              @endphp

              @if(strip_tags($renderedBody) !== $renderedBody)
                {!! $renderedBody !!}
              @else
                <div style="font-size: 14.5px; line-height: 1.75; color: #334155;">
                  {!! nl2br(e($renderedBody)) !!}
                </div>
              @endif

              @if(!empty($campaign->cta_text) && !empty($campaign->cta_url))
              <!-- Call to Action Button -->
              <div style="margin: 28px 0 16px 0; text-align: center;">
                <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin: 0 auto;">
                  <tr>
                    <td align="center" style="border-radius: 10px; background-color: #dc2626;">
                      <a href="{{ $campaign->cta_url }}" target="_blank" rel="noopener noreferrer" class="btn-cta" style="display: inline-block; background-color: #dc2626; color: #ffffff !important; font-weight: 700; font-size: 14px; padding: 13px 30px; border-radius: 10px; text-decoration: none !important; box-shadow: 0 4px 12px rgba(220, 38, 38, 0.28);">
                        {{ $campaign->cta_text }} &rarr;
                      </a>
                    </td>
                  </tr>
                </table>
              </div>
              @endif
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="email-footer" style="background-color: #f8fafc; padding: 26px 28px; text-align: center; border-top: 1px solid #e2e8f0;">
              <p style="margin: 0 0 6px 0; font-size: 12px; color: #475569; font-weight: 700;">
                KENCANA Baja Ringan &bull; Tidak Tipu-Tipu
              </p>
              <p style="margin: 0 0 12px 0; font-size: 11px; color: #94a3b8; line-height: 1.5;">
                <a href="https://www.google.com/maps/place/Gedung+KENCANA/@-7.2459844,112.7341673,17z/data=!4m15!1m8!3m7!1s0x2dd7f96f81e616a1:0x578107d6bd84db1!2sGedung+KENCANA!8m2!3d-7.2459844!4d112.7367422!10e1!16s%2Fg%2F11pb1rsskq!3m5!1s0x2dd7f96f81e616a1:0x578107d6bd84db1!8m2!3d-7.2459844!4d112.7367422!16s%2Fg%2F11pb1rsskq?entry=ttu&amp;g_ep=EgoyMDI2MDkwMi4wIKXMDSoASAFQAw%3D%3D" target="_blank" style="color: #64748b; text-decoration: underline;">
                  Jl. Bubutan No. 127-135 Surabaya
                </a>
              </p>

              <div style="margin-bottom: 14px; font-size: 11px;">
                <a href="https://kencanaindonesia.co.id" target="_blank" style="color: #dc2626; text-decoration: none; font-weight: 600; margin: 0 8px;">Website Resmi</a>
                <span style="color: #cbd5e1;">&bull;</span>
                <a href="https://kencanaindonesia.co.id/produk" target="_blank" style="color: #dc2626; text-decoration: none; font-weight: 600; margin: 0 8px;">Katalog Produk</a>
                <span style="color: #cbd5e1;">&bull;</span>
                <a href="https://kencanaindonesia.co.id/kalkulator-kencana" target="_blank" style="color: #dc2626; text-decoration: none; font-weight: 600; margin: 0 8px;">Kalkulator Baja</a>
              </div>

              <div style="background-color: #f1f5f9; border-radius: 8px; padding: 10px 14px; margin-top: 12px; font-size: 11px; color: #64748b; line-height: 1.5;">
                Anda menerima email ini karena alamat <strong>{{ $recipientEmail }}</strong> terdaftar dalam program newsletter / promo resmi Kencana.<br>
                Jika Anda tidak ingin menerima informasi promo ini lagi, silakan 
                <a href="{{ $unsubscribeUrl }}" target="_blank" style="color: #dc2626; text-decoration: underline; font-weight: 600;">Berhenti Berlangganan (Unsubscribe)</a>.
              </div>

              <p style="margin: 12px 0 0 0; font-size: 10px; color: #94a3b8;">
                &copy; {{ date('Y') }} PT Kencana Maju Bersama. Hak Cipta Dilindungi.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>


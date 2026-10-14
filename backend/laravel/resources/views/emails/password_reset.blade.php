<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Atur Ulang Kata Sandi Akun KENCANA</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1e293b; background-color: #f8fafc; margin: 0; padding: 24px; }
    p { margin: 0 0 16px 0; }
    a { color: #dc2626; text-decoration: underline; }
    .btn { display: inline-block; background-color: #dc2626; color: #ffffff !important; text-decoration: none; padding: 14px 28px; border-radius: 12px; font-weight: 700; font-size: 14px; text-align: center; }
  </style>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1e293b; background-color: #f8fafc; margin: 0; padding: 24px;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 580px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);" cellspacing="0" cellpadding="0">
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #b91c1c 0%, #dc2626 50%, #991b1b 100%); padding: 32px 28px; text-align: left;">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="display: inline-block; background-color: rgba(255,255,255,0.2); color: #ffffff; font-size: 10px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; padding: 4px 10px; border-radius: 9999px; margin-bottom: 8px;">
                      {{ $portalName ?? 'KENCANA Member Area' }}
                    </span>
                    <h1 style="color: #ffffff; margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.5px;">
                      Atur Ulang Kata Sandi
                    </h1>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td style="padding: 32px 28px; font-size: 14px; color: #334155; line-height: 1.7;">
              <p style="font-size: 15px; font-weight: 600; color: #0f172a;">
                Halo, {{ $userName }}!
              </p>
              
              <p>
                Kami menerima permintaan untuk mengatur ulang kata sandi akun <strong>KENCANA</strong> Anda. Silakan klik tombol di bawah ini untuk membuat kata sandi baru:
              </p>

              <!-- Action Button -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 28px 0;">
                <tr>
                  <td align="center">
                    <a href="{{ $resetUrl }}" target="_blank" class="btn" style="display: inline-block; background-color: #dc2626; color: #ffffff !important; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-weight: 700; font-size: 14px; box-shadow: 0 4px 6px -1px rgba(220, 38, 38, 0.3);">
                      Atur Ulang Kata Sandi Saya &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Notice Box -->
              <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 14px 16px; border-radius: 8px; margin: 24px 0;">
                <p style="margin: 0; font-size: 12px; color: #991b1b; line-height: 1.5;">
                  <strong>Penting:</strong> Tautan ini hanya berlaku selama <strong>{{ $expiresInMinutes }} menit</strong> sejak email ini dikirimkan.
                </p>
              </div>

              <p style="font-size: 13px; color: #64748b; margin-bottom: 20px;">
                Jika tombol di atas tidak dapat diklik, salin dan tempelkan tautan berikut ke browser Anda:
              </p>
              <p style="font-size: 12px; word-break: break-all; background-color: #f1f5f9; padding: 12px; border-radius: 8px; color: #475569; font-family: monospace;">
                {{ $resetUrl }}
              </p>

              <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 28px 0 20px 0;">

              <p style="font-size: 12px; color: #94a3b8; margin: 0;">
                Jika Anda tidak merasa meminta pengaturan ulang kata sandi, abaikan email ini dengan aman. Akun Anda tetap terlindungi dan kata sandi Anda tidak akan berubah.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 20px 28px; text-align: center; border-top: 1px solid #f1f5f9;">
              <p style="margin: 0; font-size: 11px; color: #64748b; font-weight: 500;">
                PT Kencana Maju Bersama &bull; Ahlinya Baja Ringan Indonesia<br>
                <span style="color: #94a3b8; font-size: 10px;">Email otomatis, mohon tidak membalas email ini secara langsung.</span>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>


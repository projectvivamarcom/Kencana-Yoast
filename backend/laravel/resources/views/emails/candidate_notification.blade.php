<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{ $emailSubject }}</title>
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
    ul, ol { margin: 0 0 14px 0; padding-left: 20px; }
    li { margin-bottom: 6px; }
    h3 { margin: 18px 0 8px 0; font-size: 16px; color: #0f172a; font-weight: 700; }
    h4 { margin: 14px 0 6px 0; font-size: 14px; color: #1e293b; font-weight: 700; }
    blockquote { border-left: 3px solid #dc2626; padding-left: 12px; margin: 14px 0; color: #475569; font-style: italic; background-color: #fef2f2; padding-top: 6px; padding-bottom: 6px; border-radius: 0 6px 6px 0; }
    a { color: #dc2626; text-decoration: underline; font-weight: 600; }
    strong, b { font-weight: 700; color: #0f172a; }
    table { border-collapse: collapse; }
    @media only screen and (max-width: 620px) {
      .email-container { width: 100% !important; border-radius: 12px !important; }
      .email-header { padding: 24px 20px !important; }
      .email-body { padding: 24px 20px !important; }
      .email-footer { padding: 20px 16px !important; }
    }
  </style>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #334155; background-color: #f1f5f9; margin: 0; padding: 32px 16px;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table role="presentation" class="email-container" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.04);" cellspacing="0" cellpadding="0">
          <!-- Header Banner -->
          <tr>
            <td class="email-header" style="background: linear-gradient(135deg, #991b1b 0%, #dc2626 55%, #b91c1c 100%); padding: 30px 28px; text-align: left;">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="display: inline-block; background-color: rgba(255, 255, 255, 0.18); color: #ffffff; font-size: 10px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; padding: 4px 10px; border-radius: 9999px; margin-bottom: 8px;">
                      KENCANA CAREER
                    </span>
                    <h1 style="color: #ffffff; margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.3px; text-transform: uppercase; line-height: 1.25;">
                      PT Kencana Maju Bersama
                    </h1>
                    <p style="color: #fee2e2; margin: 6px 0 0 0; font-size: 12px; font-weight: 500;">
                      Divisi Rekrutmen &amp; SDM &bull; Portal Karir Resmi
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td class="email-body" style="padding: 32px 28px; font-size: 14px; color: #1e293b; line-height: 1.7;">
              @if(strip_tags($emailBody) !== $emailBody)
                {!! $emailBody !!}
              @else
                <div style="font-size: 14px; line-height: 1.7; color: #334155;">{!! nl2br(e($emailBody)) !!}</div>
              @endif
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="email-footer" style="background-color: #f8fafc; padding: 24px 28px; text-align: center; border-top: 1px solid #e2e8f0;">
              <p style="margin: 0 0 6px 0; font-size: 12px; color: #475569; font-weight: 700;">
                PT Kencana Maju Bersama &bull; Ahlinya Baja Ringan Indonesia
              </p>
              <p style="margin: 0 0 12px 0; font-size: 11px; color: #94a3b8; line-height: 1.5;">
                <a href="https://www.google.com/maps/place/Gedung+KENCANA/@-7.2459844,112.7341673,17z/data=!4m15!1m8!3m7!1s0x2dd7f96f81e616a1:0x578107d6bd84db1!2sGedung+KENCANA!8m2!3d-7.2459844!4d112.7367422!10e1!16s%2Fg%2F11pb1rsskq!3m5!1s0x2dd7f96f81e616a1:0x578107d6bd84db1!8m2!3d-7.2459844!4d112.7367422!16s%2Fg%2F11pb1rsskq?entry=ttu&amp;g_ep=EgoyMDI2MDkwMi4wIKXMDSoASAFQAw%3D%3D" target="_blank" style="color: #64748b; text-decoration: underline;">
                  Jl. Bubutan No. 127-135 Surabaya
                </a>
              </p>

              <div style="margin-bottom: 14px; font-size: 11px;">
                <a href="https://kencanaindonesia.co.id" target="_blank" style="color: #dc2626; text-decoration: none; font-weight: 600; margin: 0 6px;">Website Resmi</a>
                <span style="color: #cbd5e1;">&bull;</span>
                <a href="https://kencanaindonesia.co.id/karir" target="_blank" style="color: #dc2626; text-decoration: none; font-weight: 600; margin: 0 6px;">Lowongan Karir</a>
                <span style="color: #cbd5e1;">&bull;</span>
                <a href="https://kencanaindonesia.co.id/riwayat-lamaran" target="_blank" style="color: #dc2626; text-decoration: none; font-weight: 600; margin: 0 6px;">Status Lamaran</a>
              </div>

              <div style="background-color: #fff1f2; border: 1px dashed #fecdd3; border-radius: 8px; padding: 9px 12px; margin-top: 10px; font-size: 10.5px; color: #9f1239; line-height: 1.5;">
                <strong>Perhatian:</strong> Seluruh tahapan proses seleksi PT Kencana Maju Bersama tidak dipungut biaya apapun.
              </div>

              <p style="margin: 12px 0 0 0; font-size: 10px; color: #94a3b8; line-height: 1.5;">
                Email ini dikirimkan secara otomatis dari Sistem E-Recruitment KENCANA.<br>
                Jika Anda memiliki pertanyaan, silakan hubungi tim HRD di <a href="mailto:hr@kencanaindonesia.co.id" style="color: #64748b; font-weight: 600;">hr@kencanaindonesia.co.id</a>.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>

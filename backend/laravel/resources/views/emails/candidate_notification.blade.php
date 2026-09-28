<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{ $emailSubject }}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #334155; }
    p { margin: 0 0 12px 0; }
    ul, ol { margin: 0 0 12px 0; padding-left: 20px; }
    li { margin-bottom: 4px; }
    h3 { margin: 16px 0 8px 0; font-size: 16px; color: #0f172a; }
    h4 { margin: 14px 0 6px 0; font-size: 14px; color: #1e293b; }
    blockquote { border-left: 3px solid #dc2626; padding-left: 12px; margin: 12px 0; color: #475569; font-style: italic; }
    a { color: #dc2626; text-decoration: underline; }
    strong, b { font-weight: 700; color: #0f172a; }
  </style>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #334155; background-color: #f8fafc; margin: 0; padding: 24px;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);" cellspacing="0" cellpadding="0">
          <!-- Header -->
          <tr>
            <td style="background-color: #dc2626; padding: 24px; text-align: left;">
              <h1 style="color: #ffffff; margin: 0; font-size: 18px; font-weight: 800; letter-spacing: 0.5px; text-transform: uppercase;">
                PT Kencana Maju Bersama
              </h1>
              <p style="color: #fee2e2; margin: 4px 0 0 0; font-size: 12px;">
                Divisi Rekrutmen &amp; SDM &bull; <a href="https://kencanaindonesia.co.id/" style="color: #ffffff; text-decoration: underline;">https://kencanaindonesia.co.id/</a>
              </p>
            </td>
          </tr>
          <!-- Content Body -->
          <tr>
            <td style="padding: 28px 24px; font-size: 14px; color: #1e293b; line-height: 1.7;">
              @if(strip_tags($emailBody) !== $emailBody)
                {!! $emailBody !!}
              @else
                <div style="white-space: pre-line;">{!! nl2br(e($emailBody)) !!}</div>
              @endif
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color: #f1f5f9; padding: 18px 24px; text-align: center; border-top: 1px solid #e2e8f0;">
              <p style="margin: 0; font-size: 11px; color: #64748b; font-weight: 500;">
                PT Kencana Maju Bersama &bull; Ahlinya Baja Ringan Indonesia<br>
                Website Resmi: <a href="https://kencanaindonesia.co.id/" style="color: #dc2626; font-weight: 600; text-decoration: none;">https://kencanaindonesia.co.id/</a><br>
                <span style="font-size: 10px; color: #94a3b8; display: inline-block; margin-top: 4px;">Seluruh tahapan rekrutmen tidak dipungut biaya apapun.</span>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>

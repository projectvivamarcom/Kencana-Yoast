<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{ $subjectText }}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 0; color: #334155; }
    .container { max-width: 600px; margin: 24px auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; }
    .header { background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%); padding: 28px 24px; text-align: center; color: #ffffff; }
    .header.header-deadline { background: linear-gradient(135deg, #e11d48 0%, #be123c 100%); }
    .header.header-kol { background: linear-gradient(135deg, #059669 0%, #047857 100%); }
    .header h1 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.5px; }
    .header p { margin: 6px 0 0; font-size: 13px; opacity: 0.9; }
    .content { padding: 28px 24px; }
    .badge { display: inline-block; padding: 4px 12px; font-size: 11px; font-weight: 700; border-radius: 9999px; text-transform: uppercase; margin-bottom: 16px; }
    .badge-deadline { background-color: #ffe4e6; color: #9f1239; }
    .badge-post { background-color: #e0f2fe; color: #075985; }
    .badge-kol { background-color: #d1fae5; color: #065f46; }
    .card { background-color: #f1f5f9; border-radius: 12px; padding: 16px 20px; margin: 20px 0; border-left: 4px solid #0284c7; }
    .card.card-deadline { border-left-color: #e11d48; }
    .card.card-kol { border-left-color: #059669; }
    .card-title { font-weight: 700; font-size: 15px; color: #0f172a; margin-bottom: 8px; }
    .card-item { font-size: 13px; color: #475569; margin: 4px 0; }
    .btn { display: inline-block; background-color: #0284c7; color: #ffffff !important; text-decoration: none; font-weight: 700; font-size: 14px; padding: 12px 28px; border-radius: 10px; margin-top: 12px; }
    .btn.btn-deadline { background-color: #e11d48; }
    .btn.btn-kol { background-color: #059669; }
    .footer { background-color: #f8fafc; padding: 20px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header {{ $reminderType === 'deadline' ? 'header-deadline' : ($reminderType === 'kol_meeting' ? 'header-kol' : '') }}">
      <h1>PT Kencana Maju Bersama</h1>
      <p>Sistem Alur Kerja Sosial Media & Tim Produksi</p>
    </div>
    <div class="content">
      @if($reminderType === 'deadline')
        <span class="badge badge-deadline">Tenggat Waktu Produksi Segera Berakhir</span>
      @elseif($reminderType === 'post')
        <span class="badge badge-post">Jadwal Publikasi Segera Tayang</span>
      @else
        <span class="badge badge-kol">Jadwal Pertemuan KOL Mendatang</span>
      @endif

      <p style="font-size: 14px; margin-top: 0;">Halo <strong>{{ $recipientName }}</strong>,</p>

      <p style="font-size: 14px; line-height: 1.6;">
        {{ $detailsText }}
      </p>

      <div class="card {{ $reminderType === 'deadline' ? 'card-deadline' : ($reminderType === 'kol_meeting' ? 'card-kol' : '') }}">
        <div class="card-title">{{ $itemTitle }}</div>
        <div class="card-item"><strong>Waktu Terjadwal:</strong> {{ $scheduledTime }}</div>
      </div>

      <div style="text-align: center; margin: 28px 0;">
        <a href="{{ $actionUrl }}" class="btn {{ $reminderType === 'deadline' ? 'btn-deadline' : ($reminderType === 'kol_meeting' ? 'btn-kol' : '') }}">
          Buka & Periksa di Panel Admin
        </a>
      </div>

      <p style="font-size: 12px; color: #64748b; line-height: 1.5;">
        Pengingat otomatis ini dikirimkan untuk memastikan kelancaran publikasi konten dan kolaborasi influencer PT Kencana Maju Bersama.
      </p>
    </div>
    <div class="footer">
      &copy; {{ date('Y') }} PT Kencana Maju Bersama &bull; Divisi Media Sosial & Kreatif
    </div>
  </div>
</body>
</html>

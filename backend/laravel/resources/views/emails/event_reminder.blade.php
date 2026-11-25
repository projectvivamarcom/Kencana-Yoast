<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pengingat Evaluasi Event Kencana</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 0; color: #334155; }
    .container { max-width: 600px; margin: 24px auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; }
    .header { background: linear-gradient(135deg, #E30613 0%, #b8000b 100%); padding: 28px 24px; text-align: center; color: #ffffff; }
    .header h1 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.5px; }
    .header p { margin: 6px 0 0; font-size: 13px; opacity: 0.9; }
    .content { padding: 28px 24px; }
    .badge { display: inline-block; padding: 4px 12px; font-size: 11px; font-weight: 700; border-radius: 9999px; text-transform: uppercase; margin-bottom: 16px; }
    .badge-report { background-color: #fef3c7; color: #92400e; }
    .badge-sales { background-color: #ede9fe; color: #5b21b6; }
    .card { background-color: #f1f5f9; border-radius: 12px; padding: 16px 20px; margin: 20px 0; border-left: 4px solid #E30613; }
    .card-title { font-weight: 700; font-size: 15px; color: #0f172a; margin-bottom: 8px; }
    .card-item { font-size: 13px; color: #475569; margin: 4px 0; }
    .btn { display: inline-block; background-color: #E30613; color: #ffffff !important; text-decoration: none; font-weight: 700; font-size: 14px; padding: 12px 28px; border-radius: 10px; margin-top: 12px; }
    .footer { background-color: #f8fafc; padding: 20px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>PT Kencana Maju Bersama</h1>
      <p>Sistem Manajemen & Evaluasi Event Marketing</p>
    </div>
    <div class="content">
      @if($reminderType === 'report')
        <span class="badge badge-report">Pengingat Laporan Pelaksanaan (H+{{ $daysPassed }})</span>
      @else
        <span class="badge badge-sales">Pengingat Realisasi Penjualan (H+{{ $daysPassed }})</span>
      @endif

      <p style="font-size: 14px; margin-top: 0;">Halo <strong>{{ $recipientName }}</strong>,</p>

      @if($reminderType === 'report')
        <p style="font-size: 14px; line-height: 1.6;">
          Event <strong>{{ $event->name }}</strong> telah selesai diselenggarakan <strong>{{ $daysPassed }} hari yang lalu</strong>.
          Sebagai bagian dari SOP evaluasi, mohon segera melengkapi <strong>Laporan Pelaksanaan Pasca-Event (Tahap 2)</strong> seperti realisasi kehadiran, biaya aktual, dan data pendukung lainnya.
        </p>
      @else
        <p style="font-size: 14px; line-height: 1.6;">
          Event <strong>{{ $event->name }}</strong> telah memasuki <strong>H+{{ $daysPassed }}</strong> sejak tanggal pelaksanaan.
          Sesuai alur evaluasi event dengan target penjualan (*Sales*), silakan input <strong>Realisasi Omset Penjualan (Tahap 3)</strong> untuk mengukur ROI dan efektivitas event secara akurat.
        </p>
      @endif

      <div class="card">
        <div class="card-title">{{ $event->name }}</div>
        <div class="card-item"><strong>Kode Event:</strong> {{ $event->code }}</div>
        <div class="card-item"><strong>Tanggal Acara:</strong> {{ $event->event_date?->format('d/m/Y') }}</div>
        <div class="card-item"><strong>Lokasi:</strong> {{ $event->location ?: '-' }}</div>
        <div class="card-item"><strong>Cabang:</strong> {{ $event->branch?->name ?: '-' }}</div>
        <div class="card-item"><strong>PIC:</strong> {{ $event->pic_name ?: '-' }}</div>
      </div>

      <div style="text-align: center; margin: 28px 0;">
        <a href="{{ $actionUrl }}" class="btn">Buka Master Event & Input Data</a>
      </div>

      <p style="font-size: 12px; color: #64748b; line-height: 1.5;">
        Pengingat otomatis ini dikirimkan untuk memastikan kelancaran administrasi dan pelaporan evaluasi kepada jajaran Direksi PT Kencana Maju Bersama.
      </p>
    </div>
    <div class="footer">
      &copy; {{ date('Y') }} PT Kencana Maju Bersama &bull; Divisi Marketing Kencana
    </div>
  </div>
</body>
</html>

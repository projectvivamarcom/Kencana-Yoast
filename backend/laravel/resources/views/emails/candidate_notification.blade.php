<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $emailSubject }}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f8fafc;
            color: #1e293b;
            margin: 0;
            padding: 0;
            line-height: 1.6;
        }
        .container {
            max-width: 600px;
            margin: 20px auto;
            background: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
            border: 1px solid #e2e8f0;
        }
        .header {
            background-color: #dc2626;
            color: #ffffff;
            padding: 24px 30px;
            text-align: left;
        }
        .header h1 {
            margin: 0;
            font-size: 20px;
            font-weight: 800;
            letter-spacing: -0.5px;
            text-transform: uppercase;
        }
        .header p {
            margin: 4px 0 0;
            font-size: 12px;
            color: #fecaca;
        }
        .body {
            padding: 30px;
        }
        .greeting {
            font-size: 15px;
            font-weight: 600;
            margin-bottom: 16px;
            color: #0f172a;
        }
        .message-content {
            font-size: 14px;
            color: #334155;
            white-space: pre-line;
            line-height: 1.7;
        }
        .footer {
            background-color: #f1f5f9;
            padding: 20px 30px;
            font-size: 11px;
            color: #64748b;
            border-top: 1px solid #e2e8f0;
            text-align: center;
        }
        .footer p {
            margin: 4px 0;
        }
        .footer strong {
            color: #475569;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>PT Kencana Maju Bersama</h1>
            <p>Ahlinya Baja Ringan Indonesia &bull; Divisi Rekrutmen &amp; SDM</p>
        </div>
        <div class="body">
            <div class="greeting">
                Yth. Sdr/i. {{ $recipientName }},
            </div>
            <div class="message-content">
{!! nl2br(e($emailBody)) !!}
            </div>
        </div>
        <div class="footer">
            <p><strong>Penting:</strong> Seluruh tahapan rekrutmen di PT Kencana Maju Bersama tidak dipungut biaya apapun.</p>
            <p>&copy; {{ date('Y') }} PT Kencana Maju Bersama. Seluruh hak cipta dilindungi.</p>
            <p>{{ $senderName }}</p>
        </div>
    </div>
</body>
</html>


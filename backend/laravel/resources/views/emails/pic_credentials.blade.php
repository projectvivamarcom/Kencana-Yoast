<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Akun PIC Cabang {{ $branchName }}</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            background-color: #f4f4f4;
            font-family: Arial, Helvetica, sans-serif;
            color: #333333;
        }
        .wrapper {
            width: 100%;
            padding: 30px 0;
            background-color: #f4f4f4;
        }
        .container {
            max-width: 560px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }
        .header {
            background-color: #1a3c6e;
            padding: 28px 32px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            color: #ffffff;
            font-size: 20px;
            font-weight: 700;
            letter-spacing: 0.3px;
        }
        .header p {
            margin: 6px 0 0;
            color: #c8d8f0;
            font-size: 13px;
        }
        .body {
            padding: 32px;
        }
        .greeting {
            font-size: 15px;
            margin-bottom: 16px;
        }
        .intro {
            font-size: 14px;
            line-height: 1.6;
            color: #555555;
            margin-bottom: 24px;
        }
        .credentials-box {
            background-color: #f0f5ff;
            border: 1px solid #c8d8f0;
            border-radius: 6px;
            padding: 20px 24px;
            margin-bottom: 24px;
        }
        .credentials-box h3 {
            margin: 0 0 14px;
            font-size: 13px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #1a3c6e;
        }
        .cred-row {
            display: flex;
            margin-bottom: 10px;
            font-size: 14px;
        }
        .cred-label {
            width: 130px;
            flex-shrink: 0;
            color: #666666;
            font-weight: 600;
        }
        .cred-value {
            color: #111111;
            font-weight: 700;
            word-break: break-all;
        }
        .cred-value.password {
            font-family: 'Courier New', Courier, monospace;
            background: #ffffff;
            border: 1px solid #c8d8f0;
            padding: 2px 8px;
            border-radius: 4px;
        }
        .login-btn {
            text-align: center;
            margin-bottom: 24px;
        }
        .login-btn a {
            display: inline-block;
            background-color: #1a3c6e;
            color: #ffffff;
            text-decoration: none;
            padding: 12px 32px;
            border-radius: 5px;
            font-size: 14px;
            font-weight: 600;
        }
        .notice {
            background-color: #fff8e1;
            border-left: 4px solid #f5a623;
            padding: 12px 16px;
            border-radius: 0 4px 4px 0;
            font-size: 13px;
            line-height: 1.6;
            color: #7a5c00;
            margin-bottom: 24px;
        }
        .footer {
            text-align: center;
            padding: 20px 32px;
            background-color: #f8f9fb;
            border-top: 1px solid #e8ecf0;
            font-size: 12px;
            color: #999999;
            line-height: 1.6;
        }
    </style>
</head>
<body>
<div class="wrapper">
    <div class="container">

        <!-- Header -->
        <div class="header">
            <h1>PT Kencana Maju Bersama</h1>
            <p>Informasi Akun PIC Cabang</p>
        </div>

        <!-- Body -->
        <div class="body">
            <p class="greeting">Yth. <strong>{{ $picName }}</strong>,</p>
            <p class="intro">
                Selamat datang! Akun Anda sebagai <strong>PIC (Person In Charge) Cabang {{ $branchName }}</strong>
                telah berhasil dibuat. Berikut adalah informasi login Anda untuk mengakses sistem admin PT Kencana Maju Bersama.
            </p>

            <!-- Credentials Box -->
            <div class="credentials-box">
                <h3>🔐 Data Akun Anda</h3>
                <div class="cred-row">
                    <span class="cred-label">Nama</span>
                    <span class="cred-value">{{ $picName }}</span>
                </div>
                <div class="cred-row">
                    <span class="cred-label">Cabang</span>
                    <span class="cred-value">{{ $branchName }}</span>
                </div>
                <div class="cred-row">
                    <span class="cred-label">Email Login</span>
                    <span class="cred-value">{{ $picEmail }}</span>
                </div>
                <div class="cred-row">
                    <span class="cred-label">Password</span>
                    <span class="cred-value password">{{ $picPassword }}</span>
                </div>
            </div>

            <!-- CTA Button -->
            <div class="login-btn">
                <a href="https://admin.kencanaindonesia.co.id" target="_blank">
                    Login ke Panel Admin →
                </a>
            </div>

            <!-- Notice -->
            <div class="notice">
                ⚠️ <strong>Penting:</strong> Password Anda tidak dapat diubah secara mandiri.
                Jika Anda mengalami masalah login atau memerlukan perubahan data, silakan hubungi Administrator sistem.
                Harap simpan informasi ini dengan aman dan jangan bagikan kepada pihak lain.
            </div>

            <p style="font-size: 14px; color: #555; margin: 0;">
                Terima kasih atas kepercayaan Anda.<br>
                <strong>Tim Admin — PT Kencana Maju Bersama</strong>
            </p>
        </div>

        <!-- Footer -->
        <div class="footer">
            Email ini dikirim secara otomatis oleh sistem. Mohon tidak membalas email ini.<br>
            &copy; {{ date('Y') }} PT Kencana Maju Bersama. Seluruh hak cipta dilindungi.
        </div>

    </div>
</div>
</body>
</html>

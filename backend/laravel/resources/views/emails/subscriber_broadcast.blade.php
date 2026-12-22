@php
  use App\Mail\SubscriberBroadcastMail;

  $embeddedImages = [];
  $mailMessage = $message ?? null;
  $designMode = $campaign->design_mode ?? 'visual';
@endphp

@if($designMode === 'custom_html' && !empty($campaign->custom_html))
{!! SubscriberBroadcastMail::prepareCustomHtml($campaign->custom_html, $recipientEmail, $unsubscribeUrl, $mailMessage, $embeddedImages) !!}
@else
@php
  $headerColor = preg_match('/^#[0-9A-Fa-f]{6}$/', (string) ($campaign->header_color ?? ''))
    ? strtoupper((string) $campaign->header_color)
    : '#C8102E';

  $categoryLabels = [
    'promo' => 'Promo Diskon',
    'event' => 'Undangan Acara',
    'product' => 'Produk Baru',
    'announcement' => 'Pengumuman',
  ];
  $rawCat = trim((string) ($campaign->category ?? ''));
  $badgeLabel = $categoryLabels[$rawCat] ?? ($rawCat !== '' ? $rawCat : 'Newsletter');

  $logoSrc = SubscriberBroadcastMail::resolveImageSrc('/images/logo-kencana-white.png', $mailMessage, $embeddedImages);
  $heroImageSrc = SubscriberBroadcastMail::resolveImageSrc($campaign->hero_image ?? null, $mailMessage, $embeddedImages);

  $renderedBody = str_replace(
    ['{email}', '{unsubscribe_url}'],
    [e($recipientEmail), e($unsubscribeUrl)],
    (string) ($campaign->body ?? '')
  );
  if (strip_tags($renderedBody) !== $renderedBody) {
    $renderedBody = SubscriberBroadcastMail::embedHtmlImages($renderedBody, $mailMessage, $embeddedImages);
  }

  $promoCards = [];
  foreach ((array) ($campaign->promo_cards ?? []) as $card) {
    if (!is_array($card)) continue;
    $resolvedCardImg = SubscriberBroadcastMail::resolveImageSrc($card['image'] ?? null, $mailMessage, $embeddedImages);
    $cardTitle = trim((string) ($card['title'] ?? ''));
    $cardUrl = trim((string) ($card['url'] ?? '')) ?: 'https://kencanaindonesia.co.id/produk';
    if ($resolvedCardImg || $cardTitle !== '') {
      $promoCards[] = [
        'image' => $resolvedCardImg,
        'title' => $cardTitle,
        'url' => $cardUrl,
      ];
    }
  }
  $promoCount = count($promoCards);
  $promoColWidth = $promoCount === 1 ? '100%' : ($promoCount === 2 ? '50%' : '33.33%');

  $resolvedImageBlocks = [];
  if ($designMode === 'image_blocks') {
    foreach ((array) ($campaign->image_blocks ?? []) as $block) {
      if (!is_array($block)) continue;

      if (!empty($block['columns']) && is_array($block['columns'])) {
        $cols = [];
        foreach ($block['columns'] as $col) {
          if (!is_array($col)) continue;
          $resolvedColImg = SubscriberBroadcastMail::resolveImageSrc($col['image'] ?? null, $mailMessage, $embeddedImages);
          if ($resolvedColImg) {
            $cols[] = [
              'image' => $resolvedColImg,
              'url' => trim((string) ($col['url'] ?? '')) ?: null,
              'alt' => trim((string) ($col['alt'] ?? '')),
              'width_pct' => !empty($col['width_pct']) ? (float) $col['width_pct'] : null,
              'bg_color' => (!empty($col['bg_color']) && preg_match('/^#[0-9a-fA-F]{6}$/', (string) $col['bg_color'])) ? $col['bg_color'] : null,
            ];
          }
        }
        if (count($cols) === 1) {
          $resolvedImageBlocks[] = $cols[0];
        } elseif (count($cols) > 1) {
          $resolvedImageBlocks[] = ['columns' => $cols];
        }
      } else {
        $resolvedBlockImg = SubscriberBroadcastMail::resolveImageSrc($block['image'] ?? null, $mailMessage, $embeddedImages);
        if ($resolvedBlockImg) {
          $resolvedImageBlocks[] = [
            'image' => $resolvedBlockImg,
            'url' => trim((string) ($block['url'] ?? '')) ?: null,
            'alt' => trim((string) ($block['alt'] ?? '')),
          ];
        }
      }
    }
  }
@endphp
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
      padding: 0;
      -webkit-font-smoothing: antialiased;
    }
    p { margin: 0 0 14px 0; }
    ul, ol { margin: 0 0 14px 0; padding-left: 22px; }
    li { margin-bottom: 6px; }
    h2 { margin: 18px 0 10px 0; font-size: 18px; color: #0f172a; font-weight: 700; line-height: 1.3; }
    h3 { margin: 16px 0 8px 0; font-size: 16px; color: #0f172a; font-weight: 700; }
    h4 { margin: 14px 0 6px 0; font-size: 14px; color: #1e293b; font-weight: 700; }
    blockquote { border-left: 4px solid {{ $headerColor }}; padding: 10px 14px; margin: 16px 0; color: #475569; font-style: italic; background-color: #f8fafc; border-radius: 0 8px 8px 0; }
    a { color: {{ $headerColor }}; text-decoration: underline; font-weight: 600; }
    img { max-width: 100%; height: auto; pointer-events: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
    strong, b { font-weight: 700; color: #0f172a; }
    table { border-collapse: collapse; }
    @media only screen and (max-width: 620px) {
      .email-wrapper { padding: 16px 10px !important; }
      .email-container { width: 100% !important; border-radius: 12px !important; }
      .email-header { padding: 16px 20px !important; }
      .email-body { padding: 22px 20px !important; }
      .email-footer { padding: 20px 16px !important; }
      .btn-cta { display: block !important; width: 100% !important; box-sizing: border-box !important; text-align: center !important; }
      .promo-col { display: block !important; width: 100% !important; padding: 0 0 14px 0 !important; }
    }
  </style>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #334155; background-color: #f1f5f9; margin: 0; padding: 0;">

  @if(!empty($campaign->preview_text))
  <div style="display: none; font-size: 1px; color: #f1f5f9; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden;">
    {{ $campaign->preview_text }}
  </div>
  <div style="display: none; max-height: 0px; overflow: hidden;">
    {!! str_repeat('&#847;&zwnj;&nbsp;', 90) !!}
  </div>
  @endif

  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#f1f5f9">
    <tr>
      <td align="center" class="email-wrapper" style="padding: 28px 14px;">

        @if($designMode === 'image_blocks')
        <!-- MODE IMAGE BLOCKS (Potongan Desain dari Figma) -->
        <table role="presentation" class="email-container" width="600" style="width: 100%; max-width: 600px; background-color: transparent; border-radius: 14px; overflow: hidden; border: 1px solid #e2e8f0; border-collapse: collapse;" cellspacing="0" cellpadding="0">
          @foreach($resolvedImageBlocks as $block)
          <tr>
            <td style="padding: 0; line-height: 0; font-size: 0; background-color: {{ $block['bg_color'] ?? 'transparent' }};">
              @if(!empty($block['columns']))
                @php
                  $colCount = count($block['columns']);
                  $defaultColWidth = round(100 / $colCount, 2);
                @endphp
                <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="border-collapse: collapse;">
                  <tr>
                    @foreach($block['columns'] as $col)
                    <td width="{{ ($col['width_pct'] ?? $defaultColWidth) . '%' }}" valign="top" @if(!empty($col['bg_color'])) bgcolor="{{ $col['bg_color'] }}" @endif style="padding: 0; line-height: 0; font-size: 0; vertical-align: top;{{ !empty($col['bg_color']) ? ' background-color: ' . $col['bg_color'] . ';' : '' }}">
                      @if($col['url'])
                        <a href="{{ $col['url'] }}" target="_blank" rel="noopener noreferrer" style="display: block; text-decoration: none; border: 0; font-size: 0; line-height: 0;">
                          <img src="{{ $col['image'] }}" alt="{{ $col['alt'] }}" style="display: block; width: 100%; height: auto; border: 0; pointer-events: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;" />
                        </a>
                      @else
                        <img src="{{ $col['image'] }}" alt="{{ $col['alt'] }}" style="display: block; width: 100%; height: auto; border: 0; pointer-events: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;" />
                      @endif
                    </td>
                    @endforeach
                  </tr>
                </table>
              @elseif($block['url'])
                <a href="{{ $block['url'] }}" target="_blank" rel="noopener noreferrer" style="display: block; text-decoration: none; border: 0;">
                  <img src="{{ $block['image'] }}" alt="{{ $block['alt'] }}" width="600" style="display: block; width: 100%; max-width: 600px; height: auto; border: 0; pointer-events: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;" />
                </a>
              @else
                <img src="{{ $block['image'] }}" alt="{{ $block['alt'] }}" width="600" style="display: block; width: 100%; max-width: 600px; height: auto; border: 0; pointer-events: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;" />
              @endif
            </td>
          </tr>
          @endforeach

          @if(!empty($campaign->cta_text) && !empty($campaign->cta_url))
          <tr>
            <td align="center" style="padding: 22px 24px 26px 24px; background-color: #ffffff;">
              <table role="presentation" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center" style="border-radius: 9999px; background-color: {{ $headerColor }};">
                    <a href="{{ $campaign->cta_url }}" target="_blank" rel="noopener noreferrer" class="btn-cta" style="display: inline-block; background-color: {{ $headerColor }}; color: #ffffff !important; font-weight: 700; font-size: 13.5px; padding: 12px 28px; border-radius: 9999px; text-decoration: none !important;">
                      {{ $campaign->cta_text }} &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          @endif
        </table>
        @else
        <!-- CARD 1: Header Brand Bar + Full-Width Hero Banner + Copy + CTA -->
        <table role="presentation" class="email-container" width="600" style="width: 100%; max-width: 600px; background-color: transparent; border-radius: 14px; overflow: hidden; border: 1px solid #e2e8f0; border-collapse: collapse;" cellspacing="0" cellpadding="0">

          <!-- Brand Header Bar -->
          <tr>
            <td class="email-header" style="background-color: {{ $headerColor }}; padding: 18px 26px;">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="left" valign="middle">
                    @if($logoSrc)
                      <img src="{{ $logoSrc }}" alt="KENCANA Baja Ringan" height="30" style="display: block; height: 30px; width: auto; border: 0;" />
                    @else
                      <span style="color: #ffffff; font-size: 18px; font-weight: 800; letter-spacing: 0.5px;">KENCANA</span>
                    @endif
                  </td>
                  <td align="right" valign="middle">
                    <span style="display: inline-block; background-color: rgba(255, 255, 255, 0.18); color: #ffffff; font-size: 10px; font-weight: 700; letter-spacing: 0.7px; text-transform: uppercase; padding: 4px 10px; border-radius: 9999px;">
                      {{ $badgeLabel }}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Full-Width Hero Banner -->
          @if($heroImageSrc)
          <tr>
            <td style="padding: 0; line-height: 0; font-size: 0; background-color: #f8fafc;">
              <img src="{{ $heroImageSrc }}" alt="{{ $campaign->title }}" width="600" style="display: block; width: 100%; max-width: 600px; height: auto; border: 0;" />
            </td>
          </tr>
          @endif

          <!-- Main Headline + Body + CTA -->
          <tr>
            <td class="email-body" style="padding: 28px 28px 30px 28px; font-size: 14.5px; color: #334155; line-height: 1.7;">
              <h1 style="margin: 0 0 14px 0; font-size: 22px; font-weight: 800; color: {{ $headerColor }}; line-height: 1.3; letter-spacing: -0.2px;">
                {{ $campaign->title }}
              </h1>

              @if(strip_tags($renderedBody) !== $renderedBody)
                <div>{!! $renderedBody !!}</div>
              @else
                <div style="font-size: 14.5px; line-height: 1.7; color: #334155;">
                  {!! nl2br(e($renderedBody)) !!}
                </div>
              @endif

              @if(!empty($campaign->cta_text) && !empty($campaign->cta_url))
              <div style="margin: 22px 0 4px 0;">
                <table role="presentation" border="0" cellspacing="0" cellpadding="0">
                  <tr>
                    <td align="center" style="border-radius: 8px; background-color: {{ $headerColor }};">
                      <a href="{{ $campaign->cta_url }}" target="_blank" rel="noopener noreferrer" class="btn-cta" style="display: inline-block; background-color: {{ $headerColor }}; color: #ffffff !important; font-weight: 700; font-size: 13.5px; padding: 12px 26px; border-radius: 8px; text-decoration: none !important; letter-spacing: 0.3px;">
                        {{ $campaign->cta_text }} &rarr;
                      </a>
                    </td>
                  </tr>
                </table>
              </div>
              @endif
            </td>
          </tr>
        </table>

        @if($promoCount > 0)
        <!-- Spacer -->
        <table role="presentation" width="600" style="width: 100%; max-width: 600px;" cellspacing="0" cellpadding="0">
          <tr><td style="height: 14px; font-size: 14px; line-height: 14px;">&nbsp;</td></tr>
        </table>

        <!-- CARD 2: Multi-Column Promo / Product Cards -->
        <table role="presentation" class="email-container" width="600" style="width: 100%; max-width: 600px; background-color: transparent; border-radius: 14px; overflow: hidden; border: 1px solid #e2e8f0; border-collapse: collapse;" cellspacing="0" cellpadding="0">
          <tr>
            <td style="padding: 24px 22px 22px 22px;">
              <h2 style="margin: 0 0 16px 6px; font-size: 17px; font-weight: 800; color: #0f172a; line-height: 1.3;">
                {{ $campaign->promo_section_title ?: 'Pilihan Terbaik untuk Proyek Anda' }}
              </h2>

              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  @foreach($promoCards as $card)
                  <td class="promo-col" width="{{ $promoColWidth }}" valign="top" style="padding: 0 6px;">
                    <a href="{{ $card['url'] }}" target="_blank" rel="noopener noreferrer" style="display: block; text-decoration: none; color: #0f172a; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; background-color: #ffffff;">
                      @if($card['image'])
                        <img src="{{ $card['image'] }}" alt="{{ $card['title'] ?: 'Promo Kencana' }}" style="display: block; width: 100%; height: auto; border: 0;" />
                      @endif
                      @if($card['title'] !== '')
                        <div style="padding: 10px 10px 12px 10px; font-size: 12.5px; font-weight: 700; color: #0f172a; line-height: 1.35;">
                          {{ $card['title'] }}
                        </div>
                      @endif
                    </a>
                  </td>
                  @endforeach
                </tr>
              </table>
            </td>
          </tr>
        </table>
        @endif
        @endif

        <!-- Spacer -->
        <table role="presentation" width="600" style="width: 100%; max-width: 600px;" cellspacing="0" cellpadding="0">
          <tr><td style="height: 14px; font-size: 14px; line-height: 14px;">&nbsp;</td></tr>
        </table>

        <!-- FOOTER CARD -->
        <table role="presentation" class="email-container" width="600" style="width: 100%; max-width: 600px; background-color: #f8fafc; border-radius: 14px; overflow: hidden; border: 1px solid #e2e8f0;" cellspacing="0" cellpadding="0">
          <tr>
            <td class="email-footer" style="padding: {{ $designMode === 'image_blocks' ? '14px 20px' : '22px 24px' }}; text-align: center;">
              @if($designMode !== 'image_blocks')
              <p style="margin: 0 0 4px 0; font-size: 12px; color: #475569; font-weight: 700;">
                KENCANA Baja Ringan &bull; Tidak Tipu-Tipu
              </p>
              <p style="margin: 0 0 12px 0; font-size: 11px; color: #94a3b8; line-height: 1.5;">
                <a href="https://www.google.com/maps/place/Gedung+KENCANA/@-7.2459844,112.7341673,17z/data=!4m15!1m8!3m7!1s0x2dd7f96f81e616a1:0x578107d6bd84db1!2sGedung+KENCANA!8m2!3d-7.2459844!4d112.7367422!10e1!16s%2Fg%2F11pb1rsskq!3m5!1s0x2dd7f96f81e616a1:0x578107d6bd84db1!8m2!3d-7.2459844!4d112.7367422!16s%2Fg%2F11pb1rsskq?entry=ttu&amp;g_ep=EgoyMDI2MDkwMi4wIKXMDSoASAFQAw%3D%3D" target="_blank" style="color: #64748b; text-decoration: underline;">
                  Jl. Bubutan No. 127-135 Surabaya
                </a>
              </p>

              <div style="margin-bottom: 12px; font-size: 11px;">
                <a href="https://kencanaindonesia.co.id" target="_blank" style="color: {{ $headerColor }}; text-decoration: none; font-weight: 600; margin: 0 8px;">Website Resmi</a>
                <span style="color: #cbd5e1;">&bull;</span>
                <a href="https://kencanaindonesia.co.id/produk" target="_blank" style="color: {{ $headerColor }}; text-decoration: none; font-weight: 600; margin: 0 8px;">Katalog Produk</a>
                <span style="color: #cbd5e1;">&bull;</span>
                <a href="https://kencanaindonesia.co.id/kalkulator-kencana" target="_blank" style="color: {{ $headerColor }}; text-decoration: none; font-weight: 600; margin: 0 8px;">Kalkulator Baja</a>
              </div>
              @endif

              <div style="background-color: #f1f5f9; border-radius: 8px; padding: 10px 14px; font-size: 11px; color: #64748b; line-height: 1.5;">
                Anda menerima email ini karena alamat <strong>{{ $recipientEmail }}</strong> terdaftar dalam program newsletter resmi Kencana.<br>
                Jika tidak ingin menerima info promo lagi, silakan
                <a href="{{ $unsubscribeUrl }}" target="_blank" style="color: {{ $headerColor }}; text-decoration: underline; font-weight: 600;">Berhenti Berlangganan (Unsubscribe)</a>.
              </div>

              <p style="margin: 10px 0 0 0; font-size: 10px; color: #94a3b8;">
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
@endif

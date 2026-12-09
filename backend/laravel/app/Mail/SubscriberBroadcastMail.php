<?php

namespace App\Mail;

use App\Models\SubscriberCampaign;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SubscriberBroadcastMail extends Mailable
{
    use Queueable, SerializesModels;

    public SubscriberCampaign $campaign;
    public string $recipientEmail;
    public ?string $unsubscribeUrl;

    public function __construct(
        SubscriberCampaign $campaign,
        string $recipientEmail,
        ?string $unsubscribeUrl = null
    ) {
        $this->campaign = $campaign;
        $this->recipientEmail = $recipientEmail;
        $this->unsubscribeUrl = $unsubscribeUrl ?: url('/api/v1/public/newsletter/unsubscribe?email=' . urlencode($recipientEmail));
    }

    public function envelope(): Envelope
    {
        $fromEmail = config('mail.from.address') ?: 'noreply@kencanaindonesia.co.id';
        $senderName = $this->campaign->sender_name ?: 'KENCANA Baja Ringan';
        $replyTo = $this->campaign->sender_email ?: 'noreply@kencanaindonesia.co.id';

        return new Envelope(
            from: new Address($fromEmail, $senderName),
            replyTo: [new Address($replyTo, $senderName)],
            subject: $this->campaign->title,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.subscriber_broadcast',
            with: [
                'campaign' => $this->campaign,
                'recipientEmail' => $this->recipientEmail,
                'unsubscribeUrl' => $this->unsubscribeUrl,
            ]
        );
    }

    /**
     * Determine whether a hostname is publicly reachable over the internet (not localhost/private).
     */
    public static function isPublicHost(?string $host): bool
    {
        $host = strtolower(trim((string) $host));
        if ($host === '' || in_array($host, ['localhost', '127.0.0.1', '::1'], true)) {
            return false;
        }
        if (str_ends_with($host, '.local') || str_ends_with($host, '.test')) {
            return false;
        }
        if (filter_var($host, FILTER_VALIDATE_IP) !== false) {
            return filter_var($host, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) !== false;
        }

        return true;
    }

    /**
     * Resolve an image URL/path.
     * Uses public HTTPS/HTTP URLs in production so webmail clients do not show inline attachment chips,
     * and falls back to CID embedding only when running from a non-public local host (e.g. localhost).
     */
    public static function resolveImageSrc(?string $src, mixed $message, array &$embeddedImages): ?string
    {
        $src = trim((string) $src);
        if ($src === '') {
            return null;
        }

        $decodedSrc = html_entity_decode($src, ENT_QUOTES, 'UTF-8');
        $parsed = parse_url($decodedSrc);
        $path = $parsed['path'] ?? null;
        $host = strtolower((string) ($parsed['host'] ?? ''));

        $appUrl = rtrim((string) config('app.url'), '/');
        $appHost = strtolower((string) parse_url($appUrl, PHP_URL_HOST));
        $isLocalSource = $host === '' || in_array($host, array_filter(['localhost', '127.0.0.1', '::1', $appHost]), true);
        $targetHost = $host !== '' ? $host : $appHost;

        if ($path && $isLocalSource) {
            $relativePath = ltrim($path, '/');
            $allowedRoots = array_filter([
                'uploads/' => realpath(public_path('uploads')),
                'images/' => realpath(public_path('images')),
            ]);

            foreach ($allowedRoots as $prefix => $rootPath) {
                if (str_starts_with($relativePath, $prefix) && $rootPath) {
                    $realLocalPath = realpath(public_path($relativePath));
                    if ($realLocalPath && str_starts_with($realLocalPath, $rootPath) && is_file($realLocalPath)) {
                        if ($message && !self::isPublicHost($targetHost)) {
                            return self::embedLocalFile($realLocalPath, $message, $embeddedImages);
                        }
                        if ($appUrl !== '' && self::isPublicHost($appHost)) {
                            return $appUrl . '/' . $relativePath;
                        }
                        return url('/' . $relativePath);
                    }
                }
            }
        }

        if (str_starts_with($decodedSrc, '/')) {
            return $appUrl !== '' ? $appUrl . $decodedSrc : url($decodedSrc);
        }

        return $decodedSrc;
    }

    /**
     * Embed all local upload/image <img> sources inside an HTML snippet.
     */
    public static function embedHtmlImages(string $html, mixed $message, array &$embeddedImages): string
    {
        if (!$message || $html === '') {
            return $html;
        }

        return (string) preg_replace_callback(
            '/(<img\b[^>]*?\bsrc=["\'])([^"\']+)(["\'][^>]*>)/i',
            function ($matches) use ($message, &$embeddedImages) {
                $resolved = self::resolveImageSrc($matches[2], $message, $embeddedImages);
                if ($resolved !== null && $resolved !== '') {
                    return $matches[1] . e($resolved) . $matches[3];
                }
                return $matches[0];
            },
            $html
        );
    }

    /**
     * Prepare a full custom HTML document with variable substitution, embedded images, and unsubscribe footer fallback.
     */
    public static function prepareCustomHtml(
        string $html,
        string $recipientEmail,
        string $unsubscribeUrl,
        mixed $message,
        array &$embeddedImages
    ): string {
        $hasUnsubscribeToken = str_contains($html, '{unsubscribe_url}');

        $rendered = str_replace(
            ['{email}', '{unsubscribe_url}'],
            [e($recipientEmail), e($unsubscribeUrl)],
            $html
        );

        $rendered = self::embedHtmlImages($rendered, $message, $embeddedImages);

        if (!$hasUnsubscribeToken && !str_contains($rendered, $unsubscribeUrl)) {
            $footerHtml = '<div style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:18px 24px;text-align:center;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Arial,sans-serif;font-size:11px;color:#64748b;line-height:1.6;">'
                . 'Email ini dikirim ke <strong>' . e($recipientEmail) . '</strong> melalui newsletter resmi PT Kencana Maju Bersama.<br>'
                . '<a href="' . e($unsubscribeUrl) . '" target="_blank" style="color:#C8102E;text-decoration:underline;font-weight:600;">Berhenti Berlangganan (Unsubscribe)</a>'
                . '</div>';

            if (stripos($rendered, '</body>') !== false) {
                $rendered = preg_replace('/<\/body>/i', $footerHtml . '</body>', $rendered, 1) ?? ($rendered . $footerHtml);
            } else {
                $rendered .= $footerHtml;
            }
        }

        return $rendered;
    }

    /**
     * Embed a local file once per message and return its CID URI.
     */
    public static function embedLocalFile(string $realLocalPath, mixed $message, array &$embeddedImages): string
    {
        if (!isset($embeddedImages[$realLocalPath])) {
            $baseName = basename($realLocalPath);
            $ext = pathinfo($baseName, PATHINFO_EXTENSION);
            $usedNames = array_map(fn ($cid) => substr($cid, 4), $embeddedImages);
            $embedName = $baseName;
            $counter = 2;

            while (in_array($embedName, $usedNames, true)) {
                $embedName = pathinfo($baseName, PATHINFO_FILENAME) . '-' . $counter++ . ($ext ? '.' . $ext : '');
            }

            $embeddedImages[$realLocalPath] = $message->embedData(
                file_get_contents($realLocalPath),
                $embedName,
                mime_content_type($realLocalPath) ?: null
            );
        }

        return $embeddedImages[$realLocalPath];
    }
}

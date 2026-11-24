<?php

namespace App\Services;

use DOMDocument;
use DOMText;
use DOMXPath;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ArticleTranslationService
{
    /**
     * Glossary of standard Kencana terminology to keep translations accurate and professional.
     */
    protected const GLOSSARY = [
        'baja ringan' => 'lightweight steel',
        'rangka atap' => 'roof truss framework',
        'kuda-kuda' => 'roof truss',
        'reng' => 'roof batten',
        'reng asimetris' => 'asymmetric roof batten',
        'kanal c' => 'C-channel',
        'genteng metal' => 'metal roof tile',
        'genteng metal pasir' => 'stone-coated metal roof tile',
        'atap spandek' => 'spandek corrugated roofing sheet',
        'bondek' => 'steel floor decking',
        'bekisting' => 'formwork',
        'lapisan az' => 'AZ (zinc-aluminium) coating',
        'tahan karat' => 'corrosion-resistant',
        'anti rayap' => 'termite-proof',
        'aplikator' => 'certified applicator / installer',
        'standar sni' => 'SNI certified',
        'sertifikasi tkdn' => 'TKDN certified',
    ];

    /**
     * Translate an article and its SEO metadata from Indonesian to English.
     *
     * @param array $payload { title, content, excerpt?, focus_keyword?, seo_title?, meta_description?, og_title?, og_description?, twitter_title?, twitter_description? }
     * @return array
     */
    public function translateToEnglish(array $payload): array
    {
        $rawContent = (string) ($payload['content'] ?? '');
        // Clean backslash-escaped quotes that corrupt DOM HTML tag attributes (href, title, src)
        $rawContent = str_replace(['\"', "\\'"], ['"', "'"], $rawContent);
        // Strip Gutenberg/Editor block metadata attributes
        $rawContent = preg_replace('/\s*data-pm-slice=["\'][^"\']*["\']/i', '', $rawContent);

        $protected = $this->protectContentMedia($rawContent);
        $normalizedProtectedHtml = $this->normalizeHtmlStructure($protected['html']);

        // Translate caption texts inside protected [caption ...] shortcodes if any
        $captionTokens = $protected['captions'];

        $geminiKey = env('GEMINI_API_KEY');
        $model = env('GEMINI_MODEL', 'gemini-3.5-flash-lite');

        if (!empty($geminiKey)) {
            $result = $this->translateWithGemini(
                $payload,
                $normalizedProtectedHtml,
                $protected,
                $captionTokens,
                $geminiKey,
                $model
            );
            if ($result) {
                return $result;
            }
        }

        // Fallback: DOM-based chunked Google Translate (preserves HTML tags, lead paragraph, and images)
        return $this->translateWithFallback($payload, $normalizedProtectedHtml, $protected, $captionTokens);
    }

    /**
     * Call Google Gemini API with JSON output mode, chunking large articles so lead/tail/images never drop.
     */
    protected function translateWithGemini(
        array $payload,
        string $normalizedProtectedHtml,
        array $protected,
        array $captionTokens,
        string $apiKey,
        string $model
    ): ?array {
        try {
            $chunks = $this->splitHtmlIntoChunks($normalizedProtectedHtml, 6000);
            $firstChunk = $chunks[0] ?? '';

            $metaAndFirst = $this->callGeminiSingle(
                [
                    'title' => $payload['title'] ?? '',
                    'content' => $firstChunk,
                    'excerpt' => $payload['excerpt'] ?? '',
                    'focus_keyword' => $payload['focus_keyword'] ?? '',
                    'seo_title' => $payload['seo_title'] ?? '',
                    'meta_description' => $payload['meta_description'] ?? '',
                    'og_title' => $payload['og_title'] ?? '',
                    'og_description' => $payload['og_description'] ?? '',
                    'twitter_title' => $payload['twitter_title'] ?? '',
                    'twitter_description' => $payload['twitter_description'] ?? '',
                    'captions' => $this->buildCaptionInputMap($captionTokens),
                ],
                $apiKey,
                $model,
                false
            );

            if (!$metaAndFirst || empty($metaAndFirst['title_en'])) {
                return null;
            }

            $translatedChunks = [];
            $firstChunkEn = (string) ($metaAndFirst['content_en'] ?? '');
            if ($this->isChunkTranslationIncomplete($firstChunk, $firstChunkEn)) {
                Log::warning('[ArticleTranslationService] Gemini first chunk incomplete, falling back to DOM translator for first chunk.');
                $firstChunkEn = $this->translateProtectedHtmlWithDom($firstChunk);
            }
            $translatedChunks[] = $firstChunkEn;

            // Translate remaining chunks if article is long
            for ($i = 1; $i < count($chunks); $i++) {
                $chunkRes = $this->callGeminiSingle(
                    ['content' => $chunks[$i]],
                    $apiKey,
                    $model,
                    true
                );
                $chunkEn = is_array($chunkRes) ? (string) ($chunkRes['content_en'] ?? '') : '';
                if ($this->isChunkTranslationIncomplete($chunks[$i], $chunkEn)) {
                    $chunkEn = $this->translateProtectedHtmlWithDom($chunks[$i]);
                }
                $translatedChunks[] = $chunkEn;
            }

            $mergedProtectedEn = implode("\n", array_filter($translatedChunks, fn ($c) => trim($c) !== ''));

            // Translate caption texts returned by Gemini (or fallback if missing)
            $translatedCaptions = $this->resolveTranslatedCaptions(
                $captionTokens,
                is_array($metaAndFirst['captions_en'] ?? null) ? $metaAndFirst['captions_en'] : []
            );

            // Re-insert any image/caption/media placeholders accidentally dropped by AI, then restore originals
            $mergedProtectedEn = $this->recoverMissingPlaceholders($mergedProtectedEn, $protected);
            $finalContentEn = $this->restoreContentMedia($mergedProtectedEn, $protected, $translatedCaptions);

            return [
                'title_en' => trim((string) ($metaAndFirst['title_en'] ?? '')),
                'excerpt_en' => trim((string) ($metaAndFirst['excerpt_en'] ?? '')),
                'content_en' => trim($finalContentEn),
                'seo_title_en' => trim((string) ($metaAndFirst['seo_title_en'] ?? ($metaAndFirst['title_en'] . ' | KENCANA Indonesia'))),
                'meta_description_en' => trim((string) ($metaAndFirst['meta_description_en'] ?? ($metaAndFirst['excerpt_en'] ?? ''))),
                'focus_keyword_en' => trim((string) ($metaAndFirst['focus_keyword_en'] ?? '')),
                'og_title_en' => trim((string) ($metaAndFirst['og_title_en'] ?? $metaAndFirst['title_en'])),
                'og_description_en' => trim((string) ($metaAndFirst['og_description_en'] ?? ($metaAndFirst['excerpt_en'] ?? ''))),
                'twitter_title_en' => trim((string) ($metaAndFirst['twitter_title_en'] ?? $metaAndFirst['title_en'])),
                'twitter_description_en' => trim((string) ($metaAndFirst['twitter_description_en'] ?? ($metaAndFirst['excerpt_en'] ?? ''))),
                'translated_at' => now()->toIso8601String(),
                'provider' => 'gemini',
            ];
        } catch (\Throwable $e) {
            Log::warning('[ArticleTranslationService] Gemini Exception: ' . $e->getMessage());
        }

        return null;
    }

    /**
     * Execute a single Gemini generateContent request.
     */
    protected function callGeminiSingle(array $inputData, string $apiKey, string $model, bool $contentOnly): ?array
    {
        $url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}";
        $systemPrompt = $contentOnly ? $this->buildChunkOnlyPrompt() : $this->buildSystemPrompt();
        $userContent = json_encode($inputData, JSON_UNESCAPED_UNICODE);

        $response = Http::withOptions([
            'verify' => false,
        ])->timeout(75)->post($url, [
            'contents' => [
                [
                    'role' => 'user',
                    'parts' => [
                        ['text' => $systemPrompt . "\n\nTranslate the following Indonesian article data into professional English:\n" . $userContent]
                    ]
                ]
            ],
            'generationConfig' => [
                'temperature' => 0.2,
                'maxOutputTokens' => 16384,
                'response_mime_type' => 'application/json',
            ]
        ]);

        if ($response->successful()) {
            $body = $response->json();
            $rawText = $body['candidates'][0]['content']['parts'][0]['text'] ?? null;
            if ($rawText) {
                return $this->cleanAndParseJson($rawText);
            }
        } else {
            Log::warning('[ArticleTranslationService] Gemini failed: ' . $response->status() . ' - ' . substr($response->body(), 0, 300));
        }

        return null;
    }

    /**
     * Check whether a translated HTML chunk dropped substantial content (e.g. missing lead or truncated output).
     */
    protected function isChunkTranslationIncomplete(string $sourceProtectedHtml, string $translatedProtectedHtml): bool
    {
        $sourcePlain = trim(preg_replace('/\[\[KENCANA_[A-Z_]+_\d+\]\]|\s+/', ' ', strip_tags($sourceProtectedHtml)));
        if (mb_strlen($sourcePlain) === 0) {
            return false;
        }
        $targetPlain = trim(preg_replace('/\[\[KENCANA_[A-Z_]+_\d+\]\]|\s+/', ' ', strip_tags($translatedProtectedHtml)));
        if (mb_strlen($targetPlain) === 0) {
            return true;
        }
        if (mb_strlen($sourcePlain) >= 120 && mb_strlen($targetPlain) < (int) (mb_strlen($sourcePlain) * 0.35)) {
            return true;
        }
        return false;
    }

    /**
     * Fallback translation using DOM-safe chunked Google Translate API.
     */
    protected function translateWithFallback(
        array $payload,
        string $normalizedProtectedHtml,
        array $protected,
        array $captionTokens
    ): array {
        $titleEn = $this->translateText($payload['title'] ?? '');
        $excerptEn = !empty($payload['excerpt']) ? $this->translateText($payload['excerpt']) : '';
        $translatedProtected = !empty(trim($normalizedProtectedHtml))
            ? $this->translateProtectedHtmlWithDom($normalizedProtectedHtml)
            : '';

        $translatedCaptions = $this->resolveTranslatedCaptions($captionTokens, []);
        $translatedProtected = $this->recoverMissingPlaceholders($translatedProtected, $protected);
        $contentEn = trim($this->restoreContentMedia($translatedProtected, $protected, $translatedCaptions));

        if (empty($excerptEn) && !empty($contentEn)) {
            $clean = trim(preg_replace('/\s+/', ' ', strip_tags($contentEn)));
            $excerptEn = mb_substr($clean, 0, 160);
        }

        $seoTitleEn = !empty($payload['seo_title'])
            ? $this->translateText($payload['seo_title'])
            : ($titleEn ? "{$titleEn} | KENCANA Indonesia" : '');

        $metaDescEn = !empty($payload['meta_description'])
            ? $this->translateText($payload['meta_description'])
            : $excerptEn;

        $focusKeywordEn = !empty($payload['focus_keyword'])
            ? $this->translateText($payload['focus_keyword'])
            : '';

        return [
            'title_en' => $titleEn,
            'excerpt_en' => $excerptEn,
            'content_en' => $contentEn,
            'seo_title_en' => $seoTitleEn,
            'meta_description_en' => $metaDescEn,
            'focus_keyword_en' => $focusKeywordEn,
            'og_title_en' => $titleEn,
            'og_description_en' => $metaDescEn,
            'twitter_title_en' => $titleEn,
            'twitter_description_en' => $metaDescEn,
            'translated_at' => now()->toIso8601String(),
            'provider' => 'fallback',
        ];
    }

    /**
     * Extract non-translatable HTML tags/shortcodes (images, embeds, captions) into placeholders
     * so neither AI nor Google Translate corrupts or drops them.
     */
    protected function protectContentMedia(string $html): array
    {
        $images = [];
        $captions = [];
        $media = [];
        $shortcodes = [];
        $positions = [];

        // 1. Protect <script>, <style>, <iframe>, <video>, <audio> blocks
        $working = preg_replace_callback(
            '/<(script|style|iframe|video|audio)\b[^>]*>[\s\S]*?<\/\1>/i',
            function ($m) use (&$media) {
                $idx = count($media);
                $token = "[[KENCANA_MEDIA_{$idx}]]";
                $media[$idx] = $m[0];
                return $token;
            },
            $html
        ) ?? $html;

        // 2. Protect WordPress [caption ...]...[/caption] blocks (preserve <img> inside, translate caption text separately)
        $working = preg_replace_callback(
            '/\[caption([^\]]*)\]([\s\S]*?)\[\/caption\]/i',
            function ($m) use (&$captions) {
                $idx = count($captions);
                $token = "[[KENCANA_CAPTION_{$idx}]]";
                $attrs = $m[1];
                $inner = $m[2];

                $imgHtml = '';
                $captionText = $inner;
                if (preg_match('/(<a\b[^>]*>\s*<img\b[^>]*>\s*<\/a>|<img\b[^>]*>)/i', $inner, $imgMatch)) {
                    $imgHtml = $imgMatch[0];
                    $captionText = trim(str_replace($imgHtml, '', $inner));
                }

                $captions[$idx] = [
                    'attrs' => $attrs,
                    'img_html' => $imgHtml,
                    'caption_text' => strip_tags($captionText),
                    'raw' => $m[0],
                ];
                return "\n{$token}\n";
            },
            $working
        ) ?? $working;

        // 3. Protect other shortcodes like [kencana_flipbook ...] or [contact-form-7 ...]
        $working = preg_replace_callback(
            '/\[(?:kencana_flipbook|contact-form-7|gallery|audio|video)\b[^\]]*\]/i',
            function ($m) use (&$shortcodes) {
                $idx = count($shortcodes);
                $token = "[[KENCANA_SHORTCODE_{$idx}]]";
                $shortcodes[$idx] = $m[0];
                return $token;
            },
            $working
        ) ?? $working;

        // 4. Protect all remaining <img> tags (supports base64 data URIs, custom styles, widths, classes)
        $working = preg_replace_callback(
            '/<img\b[^>]*>/i',
            function ($m) use (&$images) {
                $idx = count($images);
                $token = "[[KENCANA_IMG_{$idx}]]";
                $images[$idx] = $m[0];
                return $token;
            },
            $working
        ) ?? $working;

        // Record approximate relative positions (0.0 .. 1.0) of placeholders for recovery if AI drops any
        $totalLen = max(1, strlen($working));
        foreach ($images as $idx => $_img) {
            $pos = strpos($working, "[[KENCANA_IMG_{$idx}]]");
            $positions["[[KENCANA_IMG_{$idx}]]"] = $pos !== false ? ($pos / $totalLen) : 0.5;
        }
        foreach ($captions as $idx => $_cap) {
            $pos = strpos($working, "[[KENCANA_CAPTION_{$idx}]]");
            $positions["[[KENCANA_CAPTION_{$idx}]]"] = $pos !== false ? ($pos / $totalLen) : 0.5;
        }

        return [
            'html' => $working,
            'images' => $images,
            'captions' => $captions,
            'media' => $media,
            'shortcodes' => $shortcodes,
            'positions' => $positions,
        ];
    }

    /**
     * Wrap bare top-level text/inline lead paragraphs into <p>...</p> so DOM & AI preserve every paragraph.
     */
    protected function normalizeHtmlStructure(string $html): string
    {
        $trimmed = trim($html);
        if ($trimmed === '') {
            return '';
        }

        // Plain text without any HTML tags
        if (!preg_match('/<[a-z][^>]*>/i', $trimmed)) {
            $paragraphs = preg_split('/\r?\n\s*\r?\n|\r?\n/', $trimmed) ?: [$trimmed];
            $wrapped = [];
            foreach ($paragraphs as $p) {
                $p = trim($p);
                if ($p === '') continue;
                if (preg_match('/^\[\[KENCANA_(?:CAPTION|MEDIA|SHORTCODE)_\d+\]\]$/', $p)) {
                    $wrapped[] = $p;
                } else {
                    $wrapped[] = '<p>' . $p . '</p>';
                }
            }
            return implode("\n", $wrapped);
        }

        $dom = new DOMDocument('1.0', 'UTF-8');
        libxml_use_internal_errors(true);
        $dom->loadHTML(
            '<?xml encoding="utf-8" ?><div id="kcn-root">' . $trimmed . '</div>',
            LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD
        );
        libxml_clear_errors();

        $root = $dom->getElementById('kcn-root');
        if (!$root) {
            return $trimmed;
        }

        $blockTags = [
            'p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
            'ul', 'ol', 'li', 'blockquote', 'figure', 'figcaption',
            'pre', 'hr', 'table', 'section', 'article', 'header', 'footer'
        ];

        $output = '';
        $inlineBuffer = '';

        $flushBuffer = function () use (&$inlineBuffer, &$output) {
            $buf = trim($inlineBuffer);
            $inlineBuffer = '';
            if ($buf === '') return;

            // Split on newlines or standalone caption placeholder tokens without variable-length lookbehind
            $lines = preg_split('/(\[\[KENCANA_CAPTION_\d+\]\]|\n+)/', str_replace(["\r\n", "\r"], "\n", $buf), -1, PREG_SPLIT_DELIM_CAPTURE | PREG_SPLIT_NO_EMPTY) ?: [$buf];
            foreach ($lines as $line) {
                $line = trim($line);
                if ($line === '') continue;
                if (preg_match('/^\[\[KENCANA_(?:CAPTION|MEDIA|SHORTCODE)_\d+\]\]$/', $line)) {
                    $output .= $line . "\n";
                } else {
                    $output .= '<p>' . $line . "</p>\n";
                }
            }
        };

        foreach ($root->childNodes as $child) {
            $isBlockElement = ($child->nodeType === XML_ELEMENT_NODE && in_array(strtolower($child->nodeName), $blockTags, true));
            if ($isBlockElement) {
                $flushBuffer();
                $output .= $dom->saveHTML($child) . "\n";
            } elseif ($child->nodeType === XML_TEXT_NODE) {
                $textVal = $child->nodeValue ?? '';
                if (trim($textVal) === '' && $inlineBuffer === '') {
                    continue;
                }
                // Split text containing explicit standalone placeholder lines
                $inlineBuffer .= htmlspecialchars($textVal, ENT_NOQUOTES | ENT_SUBSTITUTE, 'UTF-8');
            } else {
                $inlineBuffer .= $dom->saveHTML($child);
            }
        }
        $flushBuffer();

        return trim($output);
    }

    /**
     * Split protected HTML at block boundaries so chunks stay well within Gemini output limits.
     */
    protected function splitHtmlIntoChunks(string $html, int $maxChars = 6000): array
    {
        if (strlen($html) <= $maxChars) {
            return [$html];
        }

        $parts = preg_split(
            '/(<\/p>|<\/h[1-6]>|<\/ul>|<\/ol>|<\/blockquote>|<\/figure>|<\/div>|<\/table>|<hr[^>]*>|\[\[KENCANA_CAPTION_\d+\]\])/i',
            $html,
            -1,
            PREG_SPLIT_DELIM_CAPTURE
        );

        if (!$parts) {
            return [$html];
        }

        $chunks = [];
        $current = '';

        for ($i = 0; $i < count($parts); $i += 2) {
            $block = $parts[$i] . ($parts[$i + 1] ?? '');
            if (trim($block) === '') continue;

            if (strlen($current) > 0 && strlen($current . $block) > $maxChars) {
                $chunks[] = $current;
                $current = $block;
            } else {
                $current .= $block;
            }
        }
        if (trim($current) !== '') {
            $chunks[] = $current;
        }

        return !empty($chunks) ? $chunks : [$html];
    }

    /**
     * DOM-based fallback translator: translates ONLY text nodes inside HTML tags,
     * keeping all HTML structure, links, classes, styles, and image placeholders 100% intact.
     */
    protected function translateProtectedHtmlWithDom(string $protectedHtml): string
    {
        if (trim($protectedHtml) === '') {
            return '';
        }

        $dom = new DOMDocument('1.0', 'UTF-8');
        libxml_use_internal_errors(true);
        $dom->loadHTML(
            '<?xml encoding="utf-8" ?><div id="kcn-root">' . $protectedHtml . '</div>',
            LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD
        );
        libxml_clear_errors();

        $root = $dom->getElementById('kcn-root');
        if (!$root) {
            return $protectedHtml;
        }

        $xpath = new DOMXPath($dom);
        $textNodes = $xpath->query('.//text()[not(ancestor::script) and not(ancestor::style) and not(ancestor::code) and not(ancestor::pre)]', $root);

        if (!$textNodes || $textNodes->length === 0) {
            return $protectedHtml;
        }

        $items = [];
        foreach ($textNodes as $node) {
            if (!($node instanceof DOMText)) continue;
            $raw = $node->nodeValue ?? '';
            if (trim($raw) === '') continue;

            // Skip pure placeholders
            $withoutTokens = trim(preg_replace('/\[\[KENCANA_[A-Z_]+_\d+\]\]/', '', $raw));
            if ($withoutTokens === '') continue;

            preg_match('/^(\s*)([\s\S]*?)(\s*)$/', $raw, $ws);
            $core = $ws[2] ?? $raw;
            $trimmedCore = trim($core);

            // Brand names that should NEVER be translated when appearing standalone (e.g. inside <a>, <span>, <strong>)
            if (in_array(strtoupper($trimmedCore), [
                'KENCANA', 'PT KENCANA MAJU BERSAMA', 'PT KEPUH KENCANA ARUM',
                'KMB', 'KKA', 'KENCANA TRUSS', 'KANALUM', 'TORA-TORA', 'ROCKY',
                'ECOSPAN', 'ECOTRIM', 'ECODECK', 'ECOCLIP', 'ECOSNAP', 'TRIMLOCK',
                'AIRCLAD', 'PARA-PARA'
            ], true)) {
                $node->nodeValue = $raw;
                continue;
            }

            $items[] = [
                'node' => $node,
                'leading' => $ws[1] ?? '',
                'core' => $core,
                'trailing' => $ws[3] ?? '',
            ];
        }

        if (empty($items)) {
            return $protectedHtml;
        }

        // Batch translate segments to minimize HTTP calls while keeping HTML 100% uncorrupted
        $batchSize = 12;
        $maxBatchChars = 900;
        $batch = [];
        $batchChars = 0;

        $flushBatch = function () use (&$batch, &$batchChars) {
            if (empty($batch)) return;
            $this->translateDomItemBatch($batch);
            $batch = [];
            $batchChars = 0;
            usleep(40000);
        };

        foreach ($items as $item) {
            $len = strlen($item['core']);
            if (!empty($batch) && (count($batch) >= $batchSize || ($batchChars + $len) > $maxBatchChars)) {
                $flushBatch();
            }
            $batch[] = $item;
            $batchChars += $len;
        }
        $flushBatch();

        $out = '';
        foreach ($root->childNodes as $child) {
            $out .= $dom->saveHTML($child);
        }

        return $this->sanitizeBrandTranslations($out);
    }

    /**
     * Translate a batch of DOM text items using a delimiter, with single-item fallback if delimiter is altered.
     */
    protected function translateDomItemBatch(array $batch): void
    {
        if (count($batch) === 1) {
            $batch[0]['node']->nodeValue = $batch[0]['leading'] . $this->translateText($batch[0]['core']) . $batch[0]['trailing'];
            return;
        }

        // Temporarily mask any inline [[KENCANA_*]] tokens inside text so Google Translate doesn't touch them
        $sep = '[[KCN_SEG]]';
        $joined = implode("\n{$sep}\n", array_map(fn ($it) => $it['core'], $batch));
        $translatedJoined = $this->translateText($joined);

        $parts = preg_split('/\s*\[\[\s*KCN_SEG\s*\]\]\s*/i', $translatedJoined);
        if (is_array($parts) && count($parts) === count($batch)) {
            foreach ($batch as $idx => $item) {
                $tr = trim($parts[$idx]);
                $item['node']->nodeValue = $item['leading'] . ($tr !== '' ? $tr : $item['core']) . $item['trailing'];
            }
            return;
        }

        // Delimiter count mismatch: translate each item individually (safe fallback)
        foreach ($batch as $item) {
            $tr = $this->translateText($item['core']);
            $item['node']->nodeValue = $item['leading'] . $tr . $item['trailing'];
        }
    }

    /**
     * Re-insert any image or caption placeholders accidentally omitted by AI at their proportional position.
     */
    protected function recoverMissingPlaceholders(string $html, array $protected): string
    {
        $missingTokens = [];

        foreach ($protected['images'] as $idx => $_img) {
            $token = "[[KENCANA_IMG_{$idx}]]";
            if (!str_contains($html, $token)) {
                $missingTokens[$token] = $protected['positions'][$token] ?? 0.5;
            }
        }
        foreach ($protected['captions'] as $idx => $_cap) {
            $token = "[[KENCANA_CAPTION_{$idx}]]";
            if (!str_contains($html, $token)) {
                $missingTokens[$token] = $protected['positions'][$token] ?? 0.5;
            }
        }
        foreach ($protected['media'] as $idx => $_m) {
            $token = "[[KENCANA_MEDIA_{$idx}]]";
            if (!str_contains($html, $token)) {
                $missingTokens[$token] = 0.9;
            }
        }
        foreach ($protected['shortcodes'] as $idx => $_sc) {
            $token = "[[KENCANA_SHORTCODE_{$idx}]]";
            if (!str_contains($html, $token)) {
                $missingTokens[$token] = 0.9;
            }
        }

        if (empty($missingTokens)) {
            return $html;
        }

        // Insert missing tokens at proportional block boundaries
        foreach ($missingTokens as $token => $ratio) {
            $wrapped = str_starts_with($token, '[[KENCANA_IMG_')
                ? "\n<p class=\"my-4 text-center\">{$token}</p>\n"
                : "\n{$token}\n";

            if (preg_match_all('/(<\/p>|<\/h[1-6]>|<\/div>|<\/figure>)/i', $html, $matches, PREG_OFFSET_CAPTURE)) {
                $targetOffset = (int) round(strlen($html) * $ratio);
                $bestPos = strlen($html);
                $bestDist = PHP_INT_MAX;
                foreach ($matches[0] as $m) {
                    $endPos = $m[1] + strlen($m[0]);
                    $dist = abs($endPos - $targetOffset);
                    if ($dist < $bestDist) {
                        $bestDist = $dist;
                        $bestPos = $endPos;
                    }
                }
                $html = substr($html, 0, $bestPos) . $wrapped . substr($html, $bestPos);
            } else {
                $html .= $wrapped;
            }
        }

        return $html;
    }

    /**
     * Restore protected images, captions, embeds, and shortcodes back into translated HTML.
     */
    protected function restoreContentMedia(string $html, array $protected, array $translatedCaptions): string
    {
        foreach ($protected['images'] as $idx => $imgHtml) {
            $html = str_replace("[[KENCANA_IMG_{$idx}]]", $imgHtml, $html);
        }

        foreach ($protected['captions'] as $idx => $capData) {
            $captionText = $translatedCaptions[$idx] ?? $capData['caption_text'];
            $restored = '[caption' . $capData['attrs'] . ']' . $capData['img_html'];
            if (trim($captionText) !== '') {
                $restored .= ' ' . trim($captionText);
            }
            $restored .= '[/caption]';
            $html = str_replace("[[KENCANA_CAPTION_{$idx}]]", $restored, $html);
        }

        foreach ($protected['media'] as $idx => $mediaHtml) {
            $html = str_replace("[[KENCANA_MEDIA_{$idx}]]", $mediaHtml, $html);
        }

        foreach ($protected['shortcodes'] as $idx => $scHtml) {
            $html = str_replace("[[KENCANA_SHORTCODE_{$idx}]]", $scHtml, $html);
        }

        return $this->sanitizeBrandTranslations($html);
    }

    /**
     * Build simple map of caption texts for Gemini translation.
     */
    protected function buildCaptionInputMap(array $captionTokens): array
    {
        $map = [];
        foreach ($captionTokens as $idx => $data) {
            if (trim($data['caption_text']) !== '') {
                $map[(string) $idx] = $data['caption_text'];
            }
        }
        return $map;
    }

    /**
     * Resolve translated caption texts from Gemini output or translate via fallback.
     */
    protected function resolveTranslatedCaptions(array $captionTokens, array $geminiCaptions): array
    {
        $out = [];
        foreach ($captionTokens as $idx => $data) {
            $raw = trim($data['caption_text']);
            if ($raw === '') {
                $out[$idx] = '';
                continue;
            }
            $fromAi = trim((string) ($geminiCaptions[(string) $idx] ?? $geminiCaptions[$idx] ?? ''));
            $out[$idx] = $fromAi !== '' ? $fromAi : $this->translateText($raw);
        }
        return $out;
    }

    /**
     * Sanitize and restore brand names if Google Translate ever misinterprets them
     * (e.g. "KENCANA" translated to "DATE" or "DATES").
     */
    protected function sanitizeBrandTranslations(string $html): string
    {
        if (empty($html)) return '';

        // Fix "DATE" or "DATES" that Google Translate produced when encountering "KENCANA"
        $html = preg_replace('/(<a\b[^>]*>\s*)DATE(\s*<\/a>)/i', '$1KENCANA$2', $html);
        $html = preg_replace('/(<span\b[^>]*>\s*)DATE(\s*<\/span>)/i', '$1KENCANA$2', $html);
        $html = preg_replace('/(<strong\b[^>]*>\s*)DATE(\s*<\/strong>)/i', '$1KENCANA$2', $html);
        $html = preg_replace('/(<em\b[^>]*>\s*)DATE(\s*<\/em>)/i', '$1KENCANA$2', $html);
        $html = preg_replace('/(<h[1-6]\b[^>]*>\s*)DATE(\s*<\/h[1-6]>)/i', '$1KENCANA$2', $html);
        $html = preg_replace('/\bDATE\s+Group\b/i', 'KENCANA Group', $html);
        $html = preg_replace('/\bDATE\s+Gathering\b/i', 'KENCANA Gathering', $html);
        $html = preg_replace('/\bDATE\s+Truss\b/i', 'KENCANA Truss', $html);
        $html = preg_replace('/\bProduct\s+development\s+DATE\b/i', 'Product development KENCANA', $html);
        $html = preg_replace('/\bPre-Engineered\s+Building\s+DATES\b/i', 'Pre-Engineered Building KENCANA', $html);
        $html = preg_replace('/\broof\s+DATE\b/i', 'roof KENCANA', $html);
        $html = preg_replace('/\bDoors\s+DATE\b/i', 'Doors KENCANA', $html);
        $html = preg_replace('/\babout\s+DATE\b/i', 'about KENCANA', $html);

        // Fix corrupted escaped quotes inside <a> tags e.g. href='\"https://...\"'
        $html = preg_replace_callback('/<a\b[^>]*>/i', function ($m) {
            $tag = $m[0];
            $tag = str_replace(['\"', "\\'", 'href="\"', 'href=\'\"'], ['"', "'", 'href="', "href='"], $tag);
            $tag = str_replace(['\""', "\"'"], ['"', "'"], $tag);
            return $tag;
        }, $html);

        return $html;
    }

    /**
     * Translate single text string via public Google Translate endpoint (POST + verify=false).
     */
    protected function translateText(string $text): string
    {
        $text = trim($text);
        if (empty($text)) return '';

        // Never translate brand names
        if (in_array(strtoupper($text), ['KENCANA', 'PT KENCANA MAJU BERSAMA', 'KMB', 'KKA'], true)) {
            return $text;
        }

        try {
            $url = 'https://translate.googleapis.com/translate_a/single?client=dict-chrome-ex&sl=id&tl=en&dt=t';
            $res = Http::withOptions([
                'verify' => false,
            ])->asForm()->withHeaders([
                'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            ])->timeout(12)->post($url, [
                'q' => $text,
            ]);

            if ($res->successful()) {
                $data = $res->json();
                $translated = '';
                if (isset($data[0]) && is_array($data[0])) {
                    foreach ($data[0] as $part) {
                        $translated .= $part[0] ?? '';
                    }
                }
                return !empty($translated) ? $translated : $text;
            }
        } catch (\Throwable $e) {
            Log::warning('[ArticleTranslationService] Fallback translateText error: ' . $e->getMessage());
        }

        return $text;
    }

    /**
     * Clean markdown formatting if any and parse JSON safely.
     */
    protected function cleanAndParseJson(string $raw): ?array
    {
        $clean = trim($raw);
        if (str_starts_with($clean, '```json')) {
            $clean = substr($clean, 7);
        }
        if (str_starts_with($clean, '```')) {
            $clean = substr($clean, 3);
        }
        if (str_ends_with($clean, '```')) {
            $clean = substr($clean, 0, -3);
        }
        $clean = trim($clean);

        $decoded = json_decode($clean, true);
        if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
            return $decoded;
        }

        // Try extracting between first { and last }
        $first = strpos($clean, '{');
        $last = strrpos($clean, '}');
        if ($first !== false && $last !== false && $last > $first) {
            $substr = substr($clean, $first, $last - $first + 1);
            $decoded = json_decode($substr, true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                return $decoded;
            }
        }

        return null;
    }

    /**
     * Build prompt for subsequent chunks when a long article is split.
     */
    protected function buildChunkOnlyPrompt(): string
    {
        return <<<PROMPT
You are an expert bilingual technical editor for PT Kencana Maju Bersama (KENCANA), Indonesia's leading manufacturer of SNI-certified lightweight steel construction systems since 1991.

TASK:
Translate the provided Indonesian HTML chunk into fluent, professional English.

CRITICAL RULES:
1. TRANSLATE 100% OF THE TEXT — NEVER OMIT, SKIP, OR SUMMARIZE ANY PARAGRAPH OR SENTENCE.
2. PRESERVE ALL HTML TAGS AND ATTRIBUTES (`<p>`, `<h2>`, `<h3>`, `<h4>`, `<ul>`, `<ol>`, `<li>`, `<a>`, `<blockquote>`, `<strong>`, `<em>`, `<div>`, `<figure>`, `<figcaption>`, `href`, `class`, `style`).
   - NEVER TRANSLATE OR ALTER URLs inside `href` or `src` attributes. Keep all URLs and links exact and untouched.
3. KEEP EVERY PLACEHOLDER TOKEN (`[[KENCANA_IMG_...]]`, `[[KENCANA_CAPTION_...]]`, `[[KENCANA_MEDIA_...]]`, `[[KENCANA_SHORTCODE_...]]`) EXACTLY AS-IS IN ITS ORIGINAL POSITION.
4. DO NOT TRANSLATE brand/product names: "KENCANA", "PT Kencana Maju Bersama", "PT Kepuh Kencana Arum", "KMB", "KKA", "Kencana Truss", "Kanalum", "Tora-Tora", "Rocky", "Klasik", "Cakra", "Ecospan", "Ecotrim", "Ecodeck", "Ecoclip", "Ecosnap", "Trimlock", "Airclad", "Maxi", "Para-Para".
5. OUTPUT STRICT JSON ONLY:
{
  "content_en": "...(full translated HTML chunk)..."
}
PROMPT;
    }

    /**
     * Build prompt with domain guidelines for construction & lightweight steel.
     */
    protected function buildSystemPrompt(): string
    {
        return <<<PROMPT
You are an expert bilingual technical editor for PT Kencana Maju Bersama (KENCANA), Indonesia's leading manufacturer of SNI-certified lightweight steel construction systems since 1991.

TASK:
Translate the provided Indonesian article and its SEO metadata into professional, natural, engaging English suitable for an international corporate audience, architects, and building contractors.

CRITICAL RULES:
1. TRANSLATE 100% OF THE CONTENT — NEVER DROP THE OPENING/LEAD PARAGRAPH:
   - You MUST translate EVERY paragraph, heading, list item, and quote from the very first sentence (the opening lead paragraph) to the very last sentence.
   - NEVER omit, condense, or move the opening/lead paragraph only into `excerpt_en`; it MUST remain inside `content_en`.
   - Keep all HTML tags (`<p>`, `<h2>`, `<h3>`, `<h4>`, `<ul>`, `<ol>`, `<li>`, `<a>`, `<blockquote>`, `<strong>`, `<em>`, `<div>`, `<figure>`, `<figcaption>`) and their attributes (`href`, `class`, `style`, `target`, `rel`) clean and properly closed.
   - NEVER TRANSLATE OR ALTER URLs inside `href` or `src` attributes. Keep all URLs, internal slugs, and links exact and untouched.
   - Keep EVERY placeholder token (`[[KENCANA_IMG_...]]`, `[[KENCANA_CAPTION_...]]`, `[[KENCANA_MEDIA_...]]`, `[[KENCANA_SHORTCODE_...]]`) EXACTLY AS-IS in its original position — do NOT delete, rename, or alter these tokens.
   - If `captions` object is non-empty, translate each caption key into `captions_en` with the same numeric keys.
2. PRESERVE OFFICIAL BRAND AND PRODUCT NAMES:
   - DO NOT TRANSLATE brand names: "KENCANA", "PT Kencana Maju Bersama", "PT Kepuh Kencana Arum", "KMB", "KKA", "Kencana Truss", "Kanalum", "Tora-Tora", "Rocky", "Klasik", "Cakra", "Ecospan", "Ecotrim", "Ecodeck", "Ecoclip", "Ecosnap", "Trimlock", "Airclad", "Maxi", "Para-Para".
3. USE PRECISE CONSTRUCTION TERMINOLOGY:
   - "baja ringan" -> "lightweight steel"
   - "reng / reng asimetris" -> "asymmetric roof batten" or "precision roof batten"
   - "kanal c / truss" -> "C-channel" or "roof truss"
   - "genteng metal" -> "metal roof tile"
   - "genteng metal pasir" -> "stone-coated metal roof tile"
   - "spandek" -> "spandek corrugated roofing sheet"
   - "bondek" -> "steel floor decking"
   - "bekisting" -> "formwork"
   - "lapisan az" -> "AZ (zinc-aluminium) coating"
   - "standar SNI" -> "SNI certified" (Indonesian National Standard)
   - "TKDN" -> "TKDN certified" (Domestic Component Level)
   - "aplikator" -> "certified applicator / contractor"
4. SEO LENGTH REQUIREMENTS:
   - `seo_title_en`: 40-65 characters long, compelling, ends with " | KENCANA" or " | Kencana Indonesia".
   - `meta_description_en`: 120-160 characters long, informative with clear call-to-action.
   - `focus_keyword_en`: 2-4 words relevant English keyphrase.
   - `title_en`: engaging headline matching standard AP/Chicago title casing.
   - `excerpt_en`: 1-2 concise summary sentences (100-160 characters).
5. OUTPUT STRICT JSON ONLY WITH THESE EXACT KEYS:
{
  "title_en": "...",
  "excerpt_en": "...",
  "content_en": "...(full HTML content translated with all placeholders preserved)...",
  "captions_en": {},
  "seo_title_en": "...",
  "meta_description_en": "...",
  "focus_keyword_en": "...",
  "og_title_en": "...",
  "og_description_en": "...",
  "twitter_title_en": "...",
  "twitter_description_en": "..."
}
PROMPT;
    }
}

<?php

namespace App\Services;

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
        $geminiKey = env('GEMINI_API_KEY');
        $model = env('GEMINI_MODEL', 'gemini-3.5-flash-lite');

        if (!empty($geminiKey)) {
            $result = $this->translateWithGemini($payload, $geminiKey, $model);
            if ($result) {
                return $result;
            }
        }

        // Fallback: Smart chunked translator
        return $this->translateWithFallback($payload);
    }

    /**
     * Call Google Gemini API with JSON output mode.
     */
    protected function translateWithGemini(array $payload, string $apiKey, string $model): ?array
    {
        try {
            $url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}";

            $systemPrompt = $this->buildSystemPrompt();
            $userContent = json_encode([
                'title' => $payload['title'] ?? '',
                'content' => $payload['content'] ?? '',
                'excerpt' => $payload['excerpt'] ?? '',
                'focus_keyword' => $payload['focus_keyword'] ?? '',
                'seo_title' => $payload['seo_title'] ?? '',
                'meta_description' => $payload['meta_description'] ?? '',
                'og_title' => $payload['og_title'] ?? '',
                'og_description' => $payload['og_description'] ?? '',
                'twitter_title' => $payload['twitter_title'] ?? '',
                'twitter_description' => $payload['twitter_description'] ?? '',
            ], JSON_UNESCAPED_UNICODE);

            $response = Http::withOptions([
                'verify' => false,
            ])->timeout(35)->post($url, [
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
                    'response_mime_type' => 'application/json',
                ]
            ]);

            if ($response->successful()) {
                $body = $response->json();
                $rawText = $body['candidates'][0]['content']['parts'][0]['text'] ?? null;
                if ($rawText) {
                    $json = $this->cleanAndParseJson($rawText);
                    if ($json && !empty($json['title_en'])) {
                        // Ensure all expected fields are present
                        return [
                            'title_en' => trim($json['title_en'] ?? ''),
                            'excerpt_en' => trim($json['excerpt_en'] ?? ''),
                            'content_en' => trim($json['content_en'] ?? ''),
                            'seo_title_en' => trim($json['seo_title_en'] ?? ($json['title_en'] . ' | KENCANA Indonesia')),
                            'meta_description_en' => trim($json['meta_description_en'] ?? ($json['excerpt_en'] ?? '')),
                            'focus_keyword_en' => trim($json['focus_keyword_en'] ?? ''),
                            'og_title_en' => trim($json['og_title_en'] ?? $json['title_en']),
                            'og_description_en' => trim($json['og_description_en'] ?? ($json['excerpt_en'] ?? '')),
                            'twitter_title_en' => trim($json['twitter_title_en'] ?? $json['title_en']),
                            'twitter_description_en' => trim($json['twitter_description_en'] ?? ($json['excerpt_en'] ?? '')),
                            'translated_at' => now()->toIso8601String(),
                            'provider' => 'gemini'
                        ];
                    }
                }
            } else {
                Log::warning('[ArticleTranslationService] Gemini failed: ' . $response->status() . ' - ' . substr($response->body(), 0, 300));
            }
        } catch (\Throwable $e) {
            Log::warning('[ArticleTranslationService] Gemini Exception: ' . $e->getMessage());
        }

        return null;
    }

    /**
     * Fallback translation using chunked Google Translate API.
     */
    protected function translateWithFallback(array $payload): array
    {
        $titleEn = $this->translateText($payload['title'] ?? '');
        $excerptEn = !empty($payload['excerpt']) ? $this->translateText($payload['excerpt']) : '';
        $contentEn = !empty($payload['content']) ? $this->translateHtml($payload['content']) : '';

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
            'provider' => 'fallback'
        ];
    }

    /**
     * Translate single text string via public Google Translate endpoint.
     */
    protected function translateText(string $text): string
    {
        $text = trim($text);
        if (empty($text)) return '';

        try {
            $url = 'https://translate.googleapis.com/translate_a/single?client=dict-chrome-ex&sl=id&tl=en&dt=t&q=' . urlencode($text);
            $res = Http::withHeaders([
                'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            ])->timeout(8)->get($url);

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
            // Return original text on network error
        }

        return $text;
    }

    /**
     * Translate HTML content while preserving tags and structure.
     */
    protected function translateHtml(string $html): string
    {
        if (empty(trim($html))) return '';

        $parts = preg_split('/(<\/p>|<\/h2>|<\/h3>|<\/h4>|<\/ul>|<\/ol>|<\/div>|<br\s*\/?>)/i', $html, -1, PREG_SPLIT_DELIM_CAPTURE);
        if (!$parts) return $this->translateText($html);

        $chunks = [];
        $cur = '';

        for ($i = 0; $i < count($parts); $i += 2) {
            $block = $parts[$i] . ($parts[$i + 1] ?? '');
            if (strlen($cur . $block) > 1200 && strlen($cur) > 0) {
                $chunks[] = $cur;
                $cur = $block;
            } else {
                $cur .= $block;
            }
        }
        if (!empty($cur)) {
            $chunks[] = $cur;
        }

        $result = '';
        foreach ($chunks as $chunk) {
            if (preg_match('/^\s*<(img|iframe|script|video|audio)[\s\S]*>\s*$/i', trim($chunk))) {
                $result .= $chunk;
                continue;
            }
            $result .= $this->translateText($chunk);
            usleep(50000); // 50ms politeness delay
        }

        return $result;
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
     * Build prompt with domain guidelines for construction & lightweight steel.
     */
    protected function buildSystemPrompt(): string
    {
        return <<<PROMPT
You are an expert bilingual technical editor for PT Kencana Maju Bersama (KENCANA), Indonesia's leading manufacturer of SNI-certified lightweight steel construction systems since 1991.

TASK:
Translate the provided Indonesian article and its SEO metadata into professional, natural, engaging English suitable for an international corporate audience, architects, and building contractors.

CRITICAL RULES:
1. TRANSLATE ALL CONTENT INTO ENGLISH WHILE PRESERVING HTML STRUCTURE:
   - You MUST translate the inner text of all HTML tags (`<p>`, `<h2>`, `<h3>`, `<h4>`, `<ul>`, `<ol>`, `<li>`, `<a>`, `<blockquote>`, `<strong>`, `<em>`, `<figcaption>`) from Indonesian to fluent English!
   - Keep the HTML tags themselves and all attributes (`src`, `href`, `class`, `style`, `loading`, `alt`) unchanged. Do NOT remove or flatten tags.
   - For example: `<p>Baja ringan dibuat dengan standar SNI.</p>` MUST be translated to `<p>Lightweight steel is manufactured to SNI standards.</p>`.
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
   - "lapisan AZ" -> "AZ (zinc-aluminium) coating"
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
  "content_en": "...(full HTML content translated)...",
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

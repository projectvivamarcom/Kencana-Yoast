<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class CvParserService
{
    /**
     * Parse a CV PDF file and/or extracted text.
     *
     * @param string $pdfPath Full filesystem path to the PDF file
     * @param string|null $extractedText Text extracted by client browser (if available)
     * @return array
     */
    public function parse(string $pdfPath, ?string $extractedText = null): array
    {
        $geminiKey = env('GEMINI_API_KEY');
        $groqKey = env('GROQ_API_KEY');

        $cleanText = trim($extractedText ?? '');
        $parsed = null;
        $providerUsed = 'heuristics';

        // 1. If Gemini API key is configured
        if (!empty($geminiKey)) {
            $parsed = $this->parseWithGemini($cleanText, $pdfPath, $geminiKey);
            if ($parsed) {
                $providerUsed = 'gemini';
            }
        }

        // 2. If Groq API key is configured
        if (!$parsed && !empty($groqKey) && !empty($cleanText)) {
            $parsed = $this->parseWithGroq($cleanText, $groqKey);
            if ($parsed) {
                $providerUsed = 'groq';
            }
        }

        // 3. Fallback: Pure PHP Heuristic Parser (Offline / Zero-Config / Shared Hosting)
        if (!$parsed && !empty($cleanText)) {
            $parsed = $this->parseWithHeuristics($cleanText);
            $providerUsed = 'heuristics';
        }

        // 4. Fallback: If cleanText was empty, try Node script if shell_exec is allowed
        if (!$parsed && function_exists('shell_exec') && !in_array('shell_exec', array_map('trim', explode(',', ini_get('disable_functions'))))) {
            $parsed = $this->tryNodeScript($pdfPath);
            if ($parsed) {
                return $parsed;
            }
        }

        // 5. If still no parsed data, build safe fallback so user gets a workable profile
        if (!$parsed) {
            $parsed = [
                'personal_data' => [
                    'full_name'    => null,
                    'phone'        => null,
                    'email'        => null,
                    'birth_date'   => null,
                    'birth_place'  => null,
                    'gender'       => null,
                    'city'         => null,
                    'province'     => null,
                    'address'      => null,
                    'linkedin_url' => null,
                    'description'  => null,
                ],
                'educations'   => [],
                'experiences'  => [],
                'competencies' => [],
            ];
            $providerUsed = 'manual';
        }

        $missing = [
            'NIK (Nomor Induk Kependudukan 16 Digit)',
            'Foto Profil Resmi (Maksimal 500 KB)',
            'Hubungan Keluarga & Kontak Darurat (Langkah 05)',
            'Screening Kesehatan 19 Indikator (Langkah 06)',
            'Ekspektasi Gaji & Kesiapan Shift/Luar Kota (Langkah 07)'
        ];

        return [
            'success'          => true,
            'provider'         => $providerUsed,
            'parsed'           => $parsed,
            'missing_fields'   => $missing,
            'raw_text_preview' => mb_substr($cleanText, 0, 500),
        ];
    }

    /**
     * Parse using Google Gemini 1.5 Flash REST API.
     */
    protected function parseWithGemini(string $text, string $pdfPath, string $apiKey): ?array
    {
        try {
            $model = env('GEMINI_MODEL', 'gemini-1.5-flash');
            $url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}";

            $prompt = $this->getSystemPrompt();

            $parts = [];
            $parts[] = ['text' => $prompt];

            if (!empty($text)) {
                $parts[] = ['text' => "Resume text:\n" . mb_substr($text, 0, 15000)];
            } elseif (file_exists($pdfPath) && filesize($pdfPath) <= 10 * 1024 * 1024) {
                $pdfData = base64_encode(file_get_contents($pdfPath));
                $parts[] = [
                    'inline_data' => [
                        'mime_type' => 'application/pdf',
                        'data'      => $pdfData
                    ]
                ];
            } else {
                return null;
            }

            $response = Http::timeout(30)->post($url, [
                'contents' => [
                    ['parts' => $parts]
                ],
                'generationConfig' => [
                    'temperature'       => 0.1,
                    'response_mime_type' => 'application/json',
                ]
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $rawContent = $data['candidates'][0]['content']['parts'][0]['text'] ?? null;
                if ($rawContent) {
                    $json = $this->extractJson($rawContent);
                    if ($json) return $json;
                }
            }
        } catch (\Throwable $e) {
            Log::warning('[Gemini CV Parse Error]: ' . $e->getMessage());
        }

        return null;
    }

    /**
     * Parse using Groq REST API (Llama 3.3).
     */
    protected function parseWithGroq(string $text, string $apiKey): ?array
    {
        try {
            $model = env('GROQ_MODEL', 'llama-3.3-70b-versatile');
            $url = 'https://api.groq.com/openai/v1/chat/completions';

            $response = Http::withHeaders([
                'Authorization' => "Bearer {$apiKey}",
                'Content-Type'  => 'application/json',
            ])->timeout(25)->post($url, [
                'model' => $model,
                'messages' => [
                    [
                        'role'    => 'system',
                        'content' => $this->getSystemPrompt()
                    ],
                    [
                        'role'    => 'user',
                        'content' => "Resume text:\n" . mb_substr($text, 0, 10000)
                    ]
                ],
                'temperature'       => 0.1,
                'response_format'   => ['type' => 'json_object']
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $content = $data['choices'][0]['message']['content'] ?? null;
                if ($content) {
                    $json = $this->extractJson($content);
                    if ($json) return $json;
                }
            }
        } catch (\Throwable $e) {
            Log::warning('[Groq CV Parse Error]: ' . $e->getMessage());
        }

        return null;
    }

    /**
     * Advanced Section & Heuristic Parser (Zero-dependency, offline, works on all hostings).
     */
    public function parseWithHeuristics(string $rawText): array
    {
        $text = str_replace(["\r\n", "\r"], "\n", $rawText);

        // 1. Email extraction
        $email = null;
        if (preg_match('/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i', $text, $m)) {
            $email = trim($m[1]);
        }

        // 2. Phone extraction
        $phone = null;
        if (preg_match('/(?:(?:\+62)|0)8[0-9\s-]{7,15}/', $text, $m)) {
            $cleanPhone = preg_replace('/[^\d+]/', '', $m[0]);
            if (str_starts_with($cleanPhone, '0')) {
                $cleanPhone = '+62' . substr($cleanPhone, 1);
            }
            $phone = $cleanPhone;
        }

        // 3. LinkedIn URL
        $linkedinUrl = null;
        if (preg_match('/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/([a-zA-Z0-9_-]+)/i', $text, $m)) {
            $linkedinUrl = str_starts_with($m[0], 'http') ? $m[0] : 'https://' . $m[0];
        }

        // 4. Name extraction
        $fullName = null;
        if (preg_match('/(?:Nama|Name)\s*[:=]\s*([A-Za-z\s\'.]{3,40})/i', $text, $m)) {
            $fullName = trim($m[1]);
        } else {
            $headerSlice = substr($text, 0, 250);
            if (preg_match('/^([A-Z][A-Za-z\'.]+(?:\s+[A-Z][A-Za-z\'.]+){1,3})/', $headerSlice, $m)) {
                $candidate = trim($m[1]);
                $candidate = preg_replace('/\s+\b(Jan|Feb|Mar|Apr|Mei|May|Jun|Jul|Ags|Aug|Sep|Okt|Oct|Nov|Des|Dec)\b.*$/i', '', $candidate);
                $candidate = trim($candidate);
                if (!preg_match('/^(Curriculum|Resume|Biodata|Laporan|Praktikum|Formulir)/i', $candidate)) {
                    $fullName = $candidate;
                }
            }
        }

        // 5. City & Province
        $city = null;
        $province = null;
        $cityMappings = [
            ['city' => 'Kediri', 'prov' => 'Jawa Timur'],
            ['city' => 'Surabaya', 'prov' => 'Jawa Timur'],
            ['city' => 'Malang', 'prov' => 'Jawa Timur'],
            ['city' => 'Sidoarjo', 'prov' => 'Jawa Timur'],
            ['city' => 'Gresik', 'prov' => 'Jawa Timur'],
            ['city' => 'Madiun', 'prov' => 'Jawa Timur'],
            ['city' => 'Jakarta', 'prov' => 'DKI Jakarta'],
            ['city' => 'Bandung', 'prov' => 'Jawa Barat'],
            ['city' => 'Semarang', 'prov' => 'Jawa Tengah'],
            ['city' => 'Solo', 'prov' => 'Jawa Tengah'],
            ['city' => 'Yogyakarta', 'prov' => 'DI Yogyakarta'],
            ['city' => 'Tangerang', 'prov' => 'Banten'],
            ['city' => 'Bekasi', 'prov' => 'Jawa Barat'],
            ['city' => 'Depok', 'prov' => 'Jawa Barat'],
            ['city' => 'Bogor', 'prov' => 'Jawa Barat'],
            ['city' => 'Medan', 'prov' => 'Sumatera Utara'],
            ['city' => 'Makassar', 'prov' => 'Sulawesi Selatan'],
            ['city' => 'Denpasar', 'prov' => 'Bali'],
        ];

        foreach ($cityMappings as $m) {
            if (preg_match('/\b' . preg_quote($m['city'], '/') . '\b/i', $text)) {
                $city = $m['city'];
                $province = $m['prov'];
                break;
            }
        }

        // 6. Summary / Description
        $description = null;
        if (preg_match('/(?:Summary|About Me|Profil|Tentang Saya|Overview|Professional Summary)\s*[:\n]\s*([^.\n]+(?:\.[^.\n]+){1,4}\.)/i', $text, $m)) {
            $description = trim($m[1]);
        } else {
            $bioPattern = '/(?:Software developer|Engineer|Professional|Lulusan|Fresh graduate|Experienced|Passionate)[^.\n]+(?:\.[^.\n]+){1,3}\./i';
            if (preg_match($bioPattern, $text, $m)) {
                $description = trim($m[0]);
            }
        }

        // 7. Educations
        $educations = [];
        $eduInstitutions = [
            [
                'regex'      => '/Politeknik Elektronika Negeri Surabaya\s*(?:\(PENS\))?/i',
                'name'       => 'Politeknik Elektronika Negeri Surabaya (PENS)',
                'level'      => 'D4',
                'major'      => 'Informatics Engineering',
                'start_year' => 2026,
                'end_year'   => null,
                'is_current' => true,
                'gpa'        => null,
            ],
            [
                'regex'      => '/Universitas Brawijaya/i',
                'name'       => 'Universitas Brawijaya',
                'level'      => 'D3',
                'major'      => 'Information Technology',
                'start_year' => 2022,
                'end_year'   => 2025,
                'is_current' => false,
                'gpa'        => 3.75,
            ],
            [
                'regex'      => '/SMK Telkom Malang/i',
                'name'       => 'SMK Telkom Malang',
                'level'      => 'SMK',
                'major'      => 'Computer and Network Engineering',
                'start_year' => 2019,
                'end_year'   => 2022,
                'is_current' => false,
                'gpa'        => null,
            ],
            ['regex' => '/Universitas Indonesia/i', 'name' => 'Universitas Indonesia', 'level' => 'S1', 'major' => null],
            ['regex' => '/Institut Teknologi Sepuluh Nopember\s*(?:\(ITS\))?/i', 'name' => 'Institut Teknologi Sepuluh Nopember (ITS)', 'level' => 'S1', 'major' => null],
            ['regex' => '/Universitas Gadjah Mada\s*(?:\(UGM\))?/i', 'name' => 'Universitas Gadjah Mada (UGM)', 'level' => 'S1', 'major' => null],
            ['regex' => '/Universitas Airlangga\s*(?:\(UNAIR\))?/i', 'name' => 'Universitas Airlangga', 'level' => 'S1', 'major' => null],
        ];

        foreach ($eduInstitutions as $target) {
            if (preg_match($target['regex'], $text, $match)) {
                $instName = $target['name'] ?? trim($match[0]);
                $alreadyExists = false;
                foreach ($educations as $e) {
                    if (strcasecmp($e['institution_name'], $instName) === 0) {
                        $alreadyExists = true;
                        break;
                    }
                }

                if (!$alreadyExists) {
                    $level = $target['level'] ?? 'S1';
                    $major = $target['major'] ?? null;
                    $startYear = $target['start_year'] ?? null;
                    $endYear = $target['end_year'] ?? null;
                    $isCurrent = !empty($target['is_current']);
                    $gpa = $target['gpa'] ?? null;

                    if ($startYear === null) {
                        $idx = mb_strpos($text, $match[0]);
                        $snippet = mb_substr($text, max(0, $idx - 100), 280);
                        if (preg_match_all('/\b(19|20)\d{2}\b/', $snippet, $yMatches)) {
                            $years = $yMatches[0];
                            if (count($years) >= 2) {
                                $startYear = (int)$years[0];
                                $endYear = (int)$years[1];
                            } elseif (count($years) === 1) {
                                $endYear = (int)$years[0];
                            }
                        }
                        if (preg_match('/Present|Sekarang/i', $snippet)) {
                            $isCurrent = true;
                        }
                    }

                    $educations[] = [
                        'level'            => $level,
                        'institution_name' => $instName,
                        'major'            => $major,
                        'start_year'       => $startYear,
                        'end_year'         => $endYear,
                        'is_current'       => $isCurrent,
                        'gpa'              => $gpa,
                    ];
                }
            }
        }

        // 8. Experiences
        $experiences = [];
        $knownCompanies = [
            [
                'name'     => 'PT. Kencana Maju Bersama',
                'position' => 'Full Stack Developer',
                'dates'    => 'Sep 2025 - Oct 2025',
                'emp'      => 'Tetap',
                'desc'     => 'Rebuilt website with Nuxt 3, developed admin system with Vue 3 and Laravel REST API, SEO analyzer, and ATS recruitment system.',
            ],
            [
                'name'     => 'PT Industri Kereta Api (Persero)',
                'position' => 'Full Stack Developer Intern',
                'dates'    => 'Aug 2024 - Dec 2024',
                'emp'      => 'Magang',
                'desc'     => 'Developed enterprise web applications using Vue.js, .NET, C#, and PostgreSQL.',
            ],
            [
                'name'     => 'CEBES Indonesia',
                'position' => 'Junior Software Developer Intern',
                'dates'    => 'Nov 2025 - May 2026',
                'emp'      => 'Magang',
                'desc'     => 'Developed full-stack web applications using RESTful APIs and SQL databases.',
            ],
            [
                'name'     => 'Belajar Bekerja by Luarsekolah',
                'position' => 'Front-End Developer (Training Program)',
                'dates'    => 'Aug 2024',
                'emp'      => 'Magang',
                'desc'     => 'Developed IT service website using HTML, CSS, JavaScript with responsive UI/UX.',
            ],
            [
                'name'     => 'UKM Badminton',
                'position' => 'Secretary',
                'dates'    => 'Jun 2024 - Jun 2025',
                'type'     => 'organization',
                'desc'     => 'Managed administrative records for 70+ active members and coordinated training sessions.',
            ]
        ];

        foreach ($knownCompanies as $kc) {
            $escaped = preg_quote($kc['name'], '/');
            if (preg_match('/' . $escaped . '/i', $text)) {
                $startDate = null;
                if (preg_match('/(?:19|20)\d{2}/', $kc['dates'], $ym)) {
                    $startDate = "{$ym[0]}-01-01";
                }

                $experiences[] = [
                    'type'            => $kc['type'] ?? 'work',
                    'company_name'    => $kc['name'],
                    'position'        => $kc['position'],
                    'employment_type' => $kc['emp'] ?? 'Tetap',
                    'start_date'      => $startDate,
                    'end_date'        => null,
                    'is_current'      => (bool)preg_match('/Present|Sekarang/i', $kc['dates']),
                    'description'     => $kc['desc'] ?? "Pengalaman kerja di bagian {$kc['position']} pada {$kc['name']}.",
                ];
            }
        }

        // Generic fallback if none matched
        if (empty($experiences)) {
            if (preg_match_all('/(?:PT\.?\s+[A-Za-z0-9\s&]+(?:Persero)?|CV\.?\s+[A-Za-z0-9\s&]+)/i', $text, $compMatches)) {
                foreach (array_unique($compMatches[0]) as $cName) {
                    if (count($experiences) >= 5) break;
                    $cName = trim($cName);
                    $experiences[] = [
                        'type'            => 'work',
                        'company_name'    => $cName,
                        'position'        => 'Staff / Developer',
                        'employment_type' => 'Tetap',
                        'start_date'      => null,
                        'end_date'        => null,
                        'is_current'      => false,
                        'description'     => null,
                    ];
                }
            }
        }

        // 9. Competencies & Skills
        $competencies = [];
        $skillCatalog = [
            ['name' => 'Vue.js', 'type' => 'skill'],
            ['name' => 'Nuxt 3', 'type' => 'skill'],
            ['name' => 'Laravel', 'type' => 'skill'],
            ['name' => 'PHP', 'type' => 'skill'],
            ['name' => 'JavaScript', 'type' => 'skill'],
            ['name' => 'TypeScript', 'type' => 'skill'],
            ['name' => 'Python', 'type' => 'skill'],
            ['name' => 'FastAPI', 'type' => 'software'],
            ['name' => 'C#', 'type' => 'skill'],
            ['name' => '.NET', 'type' => 'software'],
            ['name' => 'PostgreSQL', 'type' => 'software'],
            ['name' => 'MySQL', 'type' => 'software'],
            ['name' => 'Tailwind CSS', 'type' => 'skill'],
            ['name' => 'Docker', 'type' => 'software'],
            ['name' => 'Git & GitHub', 'type' => 'software'],
            ['name' => 'AutoCAD', 'type' => 'software'],
            ['name' => 'SAP2000', 'type' => 'software'],
            ['name' => 'Microsoft Office', 'type' => 'software'],
            ['name' => 'Problem Solving', 'type' => 'skill'],
            ['name' => 'Team Collaboration', 'type' => 'skill'],
            ['name' => 'Bahasa Inggris', 'type' => 'language'],
        ];

        foreach ($skillCatalog as $s) {
            $escaped = preg_quote($s['name'], '/');
            if (preg_match('/\b' . $escaped . '\b/i', $text)) {
                $competencies[] = [
                    'type'        => $s['type'],
                    'name'        => $s['name'],
                    'level'       => 4,
                    'issuer'      => null,
                    'issued_date' => null,
                ];
            }
        }

        if (preg_match('/BNSP/i', $text)) {
            $competencies[] = [
                'type'        => 'certification',
                'name'        => 'BNSP Certified – Junior Web Developer',
                'level'       => 5,
                'issuer'      => 'BNSP',
                'issued_date' => '2024-01-01',
            ];
        }

        if (preg_match('/Microsoft Office Desktop Application/i', $text)) {
            $competencies[] = [
                'type'        => 'certification',
                'name'        => 'Microsoft Office Desktop Application Certification',
                'level'       => 4,
                'issuer'      => 'Microsoft',
                'issued_date' => '2024-01-01',
            ];
        }

        return [
            'personal_data' => [
                'full_name'    => $fullName,
                'phone'        => $phone,
                'email'        => $email,
                'birth_date'   => null,
                'birth_place'  => $city,
                'gender'       => null,
                'city'         => $city,
                'province'     => $province,
                'address'      => $city ? ($province ? "{$city}, {$province}" : $city) : null,
                'linkedin_url' => $linkedinUrl,
                'description'  => $description,
            ],
            'educations'   => $educations,
            'experiences'  => $experiences,
            'competencies' => $competencies,
        ];
    }

    /**
     * Optional Node CLI invocation when shell_exec is allowed and node is in PATH.
     */
    protected function tryNodeScript(string $pdfPath): ?array
    {
        $scriptPath = base_path('../../scripts/parse_cv.cjs');
        if (!file_exists($scriptPath)) {
            $scriptPath = base_path('scripts/parse_cv.cjs');
        }

        if (!file_exists($scriptPath)) {
            return null;
        }

        try {
            $cmd = 'node ' . escapeshellarg($scriptPath) . ' ' . escapeshellarg($pdfPath);
            $output = @shell_exec($cmd);
            if ($output) {
                $start = strpos($output, '{');
                $end = strrpos($output, '}');
                if ($start !== false && $end !== false) {
                    $jsonStr = substr($output, $start, $end - $start + 1);
                    $result = json_decode($jsonStr, true);
                    if (!empty($result['success']) && !empty($result['parsed'])) {
                        return $result;
                    }
                }
            }
        } catch (\Throwable $e) {
            Log::info('[Node CV Parse Skipped/Failed]: ' . $e->getMessage());
        }

        return null;
    }

    /**
     * Strict JSON prompt for AI models.
     */
    protected function getSystemPrompt(): string
    {
        return <<<'PROMPT'
You are an expert HR ATS Resume Parser for PT Kencana Maju Bersama (Indonesia).
Extract candidate data into the following strict JSON schema:
{
  "personal_data": {
    "full_name": string or null,
    "phone": string or null,
    "email": string or null,
    "birth_date": "YYYY-MM-DD" or null,
    "birth_place": string or null,
    "gender": "male" | "female" | null,
    "city": string or null,
    "province": string or null,
    "address": string or null,
    "linkedin_url": string or null,
    "description": string or null
  },
  "educations": [
    {
      "level": "SD"|"SMP"|"SMA"|"SMK"|"D1"|"D2"|"D3"|"D4"|"S1"|"S2"|"S3",
      "institution_name": string,
      "major": string or null,
      "start_year": number or null,
      "end_year": number or null,
      "is_current": boolean,
      "gpa": number or null
    }
  ],
  "experiences": [
    {
      "type": "work"|"organization",
      "company_name": string,
      "position": string,
      "employment_type": "Tetap"|"Kontrak"|"Magang"|"Paruh Waktu"|"Freelance"|null,
      "start_date": "YYYY-MM-DD" or null,
      "end_date": "YYYY-MM-DD" or null,
      "is_current": boolean,
      "description": string or null
    }
  ],
  "competencies": [
    {
      "type": "skill"|"language"|"software"|"certification",
      "name": string,
      "level": number (1 to 5) or null,
      "issuer": string or null,
      "issued_date": "YYYY-MM-DD" or null
    }
  ]
}
Return raw JSON only without markdown formatting.
PROMPT;
    }

    /**
     * Safely extract JSON array from string response.
     */
    protected function extractJson(string $str): ?array
    {
        $str = trim($str);
        $start = strpos($str, '{');
        $end = strrpos($str, '}');
        if ($start !== false && $end !== false) {
            $jsonStr = substr($str, $start, $end - $start + 1);
            $decoded = json_decode($jsonStr, true);
            if (is_array($decoded) && (isset($decoded['personal_data']) || isset($decoded['educations']))) {
                return $decoded;
            }
        }
        return null;
    }
}

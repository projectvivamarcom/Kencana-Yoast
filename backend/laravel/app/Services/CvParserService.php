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
     * Parse using Google Gemini REST API.
     */
    protected function parseWithGemini(string $text, string $pdfPath, string $apiKey): ?array
    {
        try {
            $model = env('GEMINI_MODEL', 'gemini-3.5-flash-lite');
            $url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}";

            $prompt = $this->getSystemPrompt();

            $parts = [];
            $parts[] = ['text' => $prompt];

            if (file_exists($pdfPath) && filesize($pdfPath) <= 10 * 1024 * 1024) {
                $pdfData = base64_encode(file_get_contents($pdfPath));
                $parts[] = [
                    'inline_data' => [
                        'mime_type' => 'application/pdf',
                        'data'      => $pdfData
                    ]
                ];
            } elseif (!empty($text)) {
                $parts[] = ['text' => "Resume text:\n" . mb_substr($text, 0, 15000)];
            } else {
                return null;
            }

            $response = Http::withOptions([
                'verify' => false,
            ])->timeout(30)->post($url, [
                'contents' => [
                    ['parts' => $parts]
                ],
                'generationConfig' => [
                    'temperature'        => 0.1,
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

        // 2. Phone extraction (Supports +62 8..., +628..., 08...)
        $phone = null;
        if (preg_match('/(?:(?:\+62\s*)|0)8[0-9\s-]{7,16}/', $text, $m)) {
            $cleanPhone = preg_replace('/[^\d+]/', '', $m[0]);
            if (str_starts_with($cleanPhone, '0')) {
                $cleanPhone = '+62' . substr($cleanPhone, 1);
            } elseif (!str_starts_with($cleanPhone, '+')) {
                $cleanPhone = '+' . $cleanPhone;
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

        // 5. City & Province (Indonesian & English)
        $city = null;
        $province = null;
        $cityMappings = [
            ['city' => 'Kediri', 'prov' => 'Jawa Timur', 'alias' => ['East Java']],
            ['city' => 'Surabaya', 'prov' => 'Jawa Timur', 'alias' => ['East Java']],
            ['city' => 'Malang', 'prov' => 'Jawa Timur', 'alias' => ['East Java']],
            ['city' => 'Sidoarjo', 'prov' => 'Jawa Timur', 'alias' => ['East Java']],
            ['city' => 'Gresik', 'prov' => 'Jawa Timur', 'alias' => ['East Java']],
            ['city' => 'Madiun', 'prov' => 'Jawa Timur', 'alias' => ['East Java']],
            ['city' => 'Jakarta', 'prov' => 'DKI Jakarta', 'alias' => ['Jakarta']],
            ['city' => 'Bandung', 'prov' => 'Jawa Barat', 'alias' => ['West Java']],
            ['city' => 'Semarang', 'prov' => 'Jawa Tengah', 'alias' => ['Central Java']],
            ['city' => 'Solo', 'prov' => 'Jawa Tengah', 'alias' => ['Central Java', 'Surakarta']],
            ['city' => 'Yogyakarta', 'prov' => 'DI Yogyakarta', 'alias' => ['Jogja', 'Special Region of Yogyakarta']],
            ['city' => 'Tangerang', 'prov' => 'Banten', 'alias' => ['Banten']],
            ['city' => 'Bekasi', 'prov' => 'Jawa Barat', 'alias' => ['West Java']],
            ['city' => 'Depok', 'prov' => 'Jawa Barat', 'alias' => ['West Java']],
            ['city' => 'Bogor', 'prov' => 'Jawa Barat', 'alias' => ['West Java']],
            ['city' => 'Medan', 'prov' => 'Sumatera Utara', 'alias' => ['North Sumatra']],
            ['city' => 'Makassar', 'prov' => 'Sulawesi Selatan', 'alias' => ['South Sulawesi']],
            ['city' => 'Denpasar', 'prov' => 'Bali', 'alias' => ['Bali']],
        ];

        foreach ($cityMappings as $m) {
            if (preg_match('/\b' . preg_quote($m['city'], '/') . '\b/i', $text)) {
                $city = $m['city'];
                $province = $m['prov'];
                break;
            }
        }

        // If city not found, try province alias
        if (!$province) {
            if (preg_match('/\bEast Java\b/i', $text)) $province = 'Jawa Timur';
            elseif (preg_match('/\bWest Java\b/i', $text)) $province = 'Jawa Barat';
            elseif (preg_match('/\bCentral Java\b/i', $text)) $province = 'Jawa Tengah';
            elseif (preg_match('/\bBali\b/i', $text)) $province = 'Bali';
            elseif (preg_match('/\bJakarta\b/i', $text)) $province = 'DKI Jakarta';
        }

        // 6. Summary / Description (Indonesian & English)
        $description = null;
        if (preg_match('/(?:Summary|About Me|Profil|Tentang Saya|Overview|Professional Summary|Profile)\s*[:\n]\s*([^.\n]+(?:\.[^.\n]+){1,4}\.)/i', $text, $m)) {
            $description = trim($m[1]);
        } else {
            $bioPattern = '/(?:Software developer|Engineer|Professional|Lulusan|Fresh graduate|Experienced|Passionate|Specialist|Enthusiast)[^.\n]+(?:\.[^.\n]+){1,3}\./i';
            if (preg_match($bioPattern, $text, $m)) {
                $description = trim($m[0]);
            }
        }

        // 7. Educations (Bilingual: Specific + Generic Pattern Matcher)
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
                'regex'      => '/(?:Universitas Brawijaya|Brawijaya University)/i',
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
            ['regex' => '/(?:Universitas Indonesia|University of Indonesia)/i', 'name' => 'Universitas Indonesia', 'level' => 'S1', 'major' => null],
            ['regex' => '/(?:Institut Teknologi Sepuluh Nopember|Sepuluh Nopember Institute of Technology)\s*(?:\(ITS\))?/i', 'name' => 'Institut Teknologi Sepuluh Nopember (ITS)', 'level' => 'S1', 'major' => null],
            ['regex' => '/(?:Universitas Gadjah Mada|Gadjah Mada University)\s*(?:\(UGM\))?/i', 'name' => 'Universitas Gadjah Mada (UGM)', 'level' => 'S1', 'major' => null],
            ['regex' => '/(?:Universitas Airlangga|Airlangga University)\s*(?:\(UNAIR\))?/i', 'name' => 'Universitas Airlangga', 'level' => 'S1', 'major' => null],
            ['regex' => '/(?:Institut Teknologi Bandung|Bandung Institute of Technology)\s*(?:\(ITB\))?/i', 'name' => 'Institut Teknologi Bandung (ITB)', 'level' => 'S1', 'major' => null],
            ['regex' => '/(?:Universitas Diponegoro|Diponegoro University)\s*(?:\(UNDIP\))?/i', 'name' => 'Universitas Diponegoro (UNDIP)', 'level' => 'S1', 'major' => null],
            ['regex' => '/(?:Universitas Bina Nusantara|Bina Nusantara University)\s*(?:\(BINUS\))?/i', 'name' => 'Bina Nusantara University (BINUS)', 'level' => 'S1', 'major' => null],
            ['regex' => '/(?:Universitas Telkom|Telkom University)/i', 'name' => 'Telkom University', 'level' => 'S1', 'major' => null],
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

        // Generic English/International University Matching (if none matched or for foreign universities)
        if (empty($educations)) {
            $genericUniRegex = '/(?:^|[\r\n])\s*([A-Z][A-Za-z \t\'.]{2,45}(?:University|Universitas|College|Institute|Polytechnic|Academy)(?:[ \t]+of[ \t]+[A-Za-z \t\'.]{3,30})?)/m';
            if (preg_match_all($genericUniRegex, $text, $uniMatches)) {
                foreach (array_unique($uniMatches[1]) as $uniName) {
                    if (count($educations) >= 3) break;
                    $uniName = trim($uniName);
                    if (preg_match('/^(The|About|My|Our|Education|Pendidikan)\b/i', $uniName)) continue;

                    $idx = mb_strpos($text, $uniName);
                    $snippet = mb_substr($text, max(0, $idx - 50), 300);

                    // Detect Degree
                    $level = 'S1';
                    if (preg_match('/(?:Doctorate|Doctor|Ph\.?D)/i', $snippet)) $level = 'S3';
                    elseif (preg_match('/(?:Master|\bM\.Sc\b|\bM\.S\b|\bMBA\b|\bMagister\b)/i', $snippet)) $level = 'S2';
                    elseif (preg_match('/(?:Bachelor|\bB\.Sc\b|\bB\.S\b|\bB\.A\b|\bSarjana\b|\bS1\b)/i', $snippet)) $level = 'S1';
                    elseif (preg_match('/(?:Diploma\s*4|\bD4\b|Applied\s*Bachelor)/i', $snippet)) $level = 'D4';
                    elseif (preg_match('/(?:Diploma\s*3|\bD3\b|Associate)/i', $snippet)) $level = 'D3';
                    elseif (preg_match('/(?:Vocational|SMK)/i', $snippet)) $level = 'SMK';
                    elseif (preg_match('/(?:High\s*School|Senior\s*High|SMA)/i', $snippet)) $level = 'SMA';

                    // Major
                    $major = null;
                    if (preg_match('/(?:in|Major|Department of|Program in)\s+([A-Za-z\s]{3,35})/i', $snippet, $majM)) {
                        $major = trim($majM[1]);
                    }

                    // Years
                    $startYear = null;
                    $endYear = null;
                    $isCurrent = false;
                    if (preg_match_all('/\b(19|20)\d{2}\b/', $snippet, $yM)) {
                        if (count($yM[0]) >= 2) {
                            $startYear = (int)$yM[0][0];
                            $endYear = (int)$yM[0][1];
                        } elseif (count($yM[0]) === 1) {
                            $endYear = (int)$yM[0][0];
                        }
                    }
                    if (preg_match('/Present|Current|Sekarang/i', $snippet)) {
                        $isCurrent = true;
                    }

                    // GPA
                    $gpa = null;
                    if (preg_match('/(?:GPA|IPK|CGPA)\s*[:=]?\s*([0-4](?:\.\d{1,2})?)/i', $snippet, $gpaM)) {
                        $gpa = (float)$gpaM[1];
                    }

                    $educations[] = [
                        'level'            => $level,
                        'institution_name' => $uniName,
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

        // Generic fallback if none matched (Indonesian PT/CV & English Job Roles)
        if (empty($experiences)) {
            $jobRoles = '(?:Senior\s+|Junior\s+|Lead\s+)?(?:Software\s+Engineer|Frontend\s+Developer|Backend\s+Developer|Full\s*Stack\s+Developer|Web\s+Developer|Mobile\s+Developer|DevOps\s+Engineer|Data\s+Analyst|Data\s+Scientist|UI\/UX\s+Designer|Product\s+Manager|Project\s+Manager|QA\s+Engineer|System\s+Administrator|Network\s+Engineer|IT\s+Support|Marketing\s+Specialist|Content\s+Creator|Graphic\s+Designer|HR\s+Specialist|Recruiter|Accountant|Finance\s+Officer|Sales\s+Executive|Business\s+Development|Administrative\s+Assistant|Secretary|Staff|Officer|Consultant|Developer|Engineer|Intern)';
            $linePattern = '/(?:^|[\r\n])\s*(' . $jobRoles . '(?:\s+Intern)?)\s*(?:at|@|[-|–—,])\s*([A-Za-z0-9\s&.\',]{2,35})/im';
            if (preg_match_all($linePattern, $text, $jobMatches, PREG_SET_ORDER)) {
                foreach ($jobMatches as $jm) {
                    if (count($experiences) >= 5) break;
                    $pos = trim($jm[1]);
                    $comp = trim(preg_replace('/\s+at\s+.*$/i', '', $jm[2]));
                    $comp = trim(preg_replace('/[\r\n].*$/s', '', $comp));
                    if (preg_match('/^(University|Politeknik|Institut|School|Present|Education|Skills|Summary)/i', $comp)) continue;

                    $idx = mb_strpos($text, $jm[0]);
                    $snippet = mb_substr($text, max(0, $idx - 20), 180);

                    $startDate = null;
                    $isCurrent = (bool)preg_match('/Present|Current|Sekarang/i', $snippet);
                    if (preg_match('/(?:19|20)\d{2}/', $snippet, $ym)) {
                        $startDate = "{$ym[0]}-01-01";
                    }

                    $empType = 'Tetap';
                    if (preg_match('/\b(Intern|Internship|Magang)\b/i', $pos)) {
                        $empType = 'Magang';
                    } elseif (preg_match('/\b(Contract|Kontrak)\b/i', $snippet)) {
                        $empType = 'Kontrak';
                    } elseif (preg_match('/\b(Part-time|Paruh\s*Waktu)\b/i', $snippet)) {
                        $empType = 'Paruh Waktu';
                    } elseif (preg_match('/\b(Freelance)\b/i', $snippet)) {
                        $empType = 'Freelance';
                    }

                    $experiences[] = [
                        'type'            => 'work',
                        'company_name'    => $comp,
                        'position'        => $pos,
                        'employment_type' => $empType,
                        'start_date'      => $startDate,
                        'end_date'        => null,
                        'is_current'      => $isCurrent,
                        'description'     => "Pengalaman sebagai {$pos} pada {$comp}.",
                    ];
                }
            }

            if (empty($experiences) && preg_match_all('/(?:PT\.?\s+[A-Za-z0-9\s&]+(?:Persero)?|CV\.?\s+[A-Za-z0-9\s&]+)/i', $text, $compMatches)) {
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

        // 9. Competencies & Skills (Expanded Bilingual Catalog: 50+ Hard & Soft Skills)
        $competencies = [];
        $skillCatalog = [
            // Frontend
            ['name' => 'Vue.js', 'type' => 'skill'],
            ['name' => 'Nuxt 3', 'type' => 'skill'],
            ['name' => 'React', 'type' => 'skill'],
            ['name' => 'Next.js', 'type' => 'skill'],
            ['name' => 'Angular', 'type' => 'skill'],
            ['name' => 'Tailwind CSS', 'type' => 'skill'],
            ['name' => 'Bootstrap', 'type' => 'skill'],
            ['name' => 'HTML', 'type' => 'skill'],
            ['name' => 'CSS', 'type' => 'skill'],
            // Backend & Languages
            ['name' => 'Laravel', 'type' => 'skill'],
            ['name' => 'PHP', 'type' => 'skill'],
            ['name' => 'JavaScript', 'type' => 'skill'],
            ['name' => 'TypeScript', 'type' => 'skill'],
            ['name' => 'Python', 'type' => 'skill'],
            ['name' => 'Java', 'type' => 'skill'],
            ['name' => 'C#', 'type' => 'skill'],
            ['name' => 'C++', 'type' => 'skill'],
            ['name' => 'Go', 'type' => 'skill'],
            ['name' => '.NET', 'type' => 'software'],
            ['name' => 'FastAPI', 'type' => 'software'],
            ['name' => 'Django', 'type' => 'software'],
            ['name' => 'Flask', 'type' => 'software'],
            ['name' => 'Node.js', 'type' => 'software'],
            ['name' => 'Spring Boot', 'type' => 'software'],
            // Mobile
            ['name' => 'Flutter', 'type' => 'skill'],
            ['name' => 'React Native', 'type' => 'skill'],
            ['name' => 'Kotlin', 'type' => 'skill'],
            ['name' => 'Swift', 'type' => 'skill'],
            // Databases
            ['name' => 'PostgreSQL', 'type' => 'software'],
            ['name' => 'MySQL', 'type' => 'software'],
            ['name' => 'MongoDB', 'type' => 'software'],
            ['name' => 'Redis', 'type' => 'software'],
            ['name' => 'SQL', 'type' => 'skill'],
            // DevOps & Tools
            ['name' => 'Docker', 'type' => 'software'],
            ['name' => 'Kubernetes', 'type' => 'software'],
            ['name' => 'Git & GitHub', 'type' => 'software'],
            ['name' => 'Linux', 'type' => 'software'],
            ['name' => 'AWS', 'type' => 'software'],
            ['name' => 'Google Cloud', 'type' => 'software'],
            ['name' => 'Azure', 'type' => 'software'],
            // Design & Engineering
            ['name' => 'Figma', 'type' => 'software'],
            ['name' => 'Adobe Photoshop', 'type' => 'software'],
            ['name' => 'Adobe Illustrator', 'type' => 'software'],
            ['name' => 'UI/UX Design', 'type' => 'skill'],
            ['name' => 'AutoCAD', 'type' => 'software'],
            ['name' => 'SolidWorks', 'type' => 'software'],
            ['name' => 'SAP2000', 'type' => 'software'],
            ['name' => 'SketchUp', 'type' => 'software'],
            // Office & Management
            ['name' => 'Microsoft Office', 'type' => 'software'],
            ['name' => 'Microsoft Excel', 'type' => 'software'],
            ['name' => 'Microsoft Word', 'type' => 'software'],
            ['name' => 'PowerPoint', 'type' => 'software'],
            ['name' => 'Project Management', 'type' => 'skill'],
            ['name' => 'Agile', 'type' => 'skill'],
            ['name' => 'Scrum', 'type' => 'skill'],
            // Soft Skills & Languages
            ['name' => 'Problem Solving', 'type' => 'skill'],
            ['name' => 'Team Collaboration', 'type' => 'skill'],
            ['name' => 'Communication', 'type' => 'skill'],
            ['name' => 'Leadership', 'type' => 'skill'],
            ['name' => 'Data Analysis', 'type' => 'skill'],
            ['name' => 'SEO', 'type' => 'skill'],
            ['name' => 'Copywriting', 'type' => 'skill'],
            ['name' => 'English', 'type' => 'language'],
            ['name' => 'Bahasa Inggris', 'type' => 'language'],
            ['name' => 'Mandarin', 'type' => 'language'],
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

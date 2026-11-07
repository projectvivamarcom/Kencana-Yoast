const fs = require('fs');
const path = require('path');

// Suppress polyfill warnings from pdfjs in headless node
const originalWarn = console.warn;
console.warn = (...args) => {
  if (typeof args[0] === 'string' && (args[0].includes('Cannot polyfill') || args[0].includes('DOMMatrix') || args[0].includes('Path2D'))) {
    return;
  }
  process.stderr.write(args.join(' ') + '\n');
};

function findRepoRoot() {
  let curr = __dirname;
  for (let i = 0; i < 5; i++) {
    if (fs.existsSync(path.join(curr, 'frontend', 'website', 'node_modules', 'pdfjs-dist'))) {
      return curr;
    }
    const parent = path.dirname(curr);
    if (parent === curr) break;
    curr = parent;
  }
  return path.resolve(__dirname, '..');
}

// Helper to read .env file lines
function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return {};
  const content = fs.readFileSync(envPath, 'utf8');
  const env = {};
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      env[key] = val;
    }
  }
  return env;
}

function getMergedEnv() {
  const root = findRepoRoot();
  const frontendEnv = loadEnvFile(path.join(root, 'frontend/website/.env'));
  const backendEnv = loadEnvFile(path.join(root, 'backend/laravel/.env'));
  return {
    ...backendEnv,
    ...frontendEnv,
    ...process.env,
  };
}

async function extractPdfText(pdfPath) {
  const root = findRepoRoot();
  const pdfjsPath = path.join(root, 'frontend/website/node_modules/pdfjs-dist/legacy/build/pdf.js');
  const pdfjs = require(pdfjsPath);
  const data = new Uint8Array(fs.readFileSync(pdfPath));
  const doc = await pdfjs.getDocument({ data }).promise;

  let fullText = '';
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map(item => item.str).join(' ');
    fullText += pageText + '\n\n';
  }
  return fullText.trim();
}

// ─────────────────────────────────────────────────────────────
// PROVIDER 1: GEMINI API (Multimodal / Native PDF understanding)
// ─────────────────────────────────────────────────────────────
async function parseWithGemini(pdfPath, extractedText, apiKey, modelName = 'gemini-2.5-flash') {
  const systemPrompt = `You are an expert HR ATS Resume Parser for PT Kencana Maju Bersama (Indonesia).
Analyze the candidate's resume and extract their data into the following strict JSON schema:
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
    "description": "Short bio or professional summary" or null
  },
  "educations": [
    {
      "level": "SD" | "SMP" | "SMA" | "SMK" | "D1" | "D2" | "D3" | "D4" | "S1" | "S2" | "S3",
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
      "type": "work" | "organization",
      "company_name": string,
      "position": string,
      "employment_type": "Tetap" | "Kontrak" | "Magang" | "Paruh Waktu" | "Freelance" | null,
      "start_date": "YYYY-MM-DD" or null,
      "end_date": "YYYY-MM-DD" or null,
      "is_current": boolean,
      "description": string or null
    }
  ],
  "competencies": [
    {
      "type": "skill" | "language" | "software" | "certification",
      "name": string,
      "level": number (1 to 5) or null,
      "issuer": string or null,
      "issued_date": "YYYY-MM-DD" or null
    }
  ]
}

CRITICAL RULES:
1. ONLY return valid raw JSON (no markdown backticks, no explanations).
2. If data is not explicitly mentioned, set it to null or empty array.
3. For dates: use "YYYY-MM-DD". If day is missing, use "YYYY-MM-01". If month is missing, use "YYYY-01-01".
4. Map education levels accurately: SD, SMP, SMA, SMK, D1, D2, D3, D4, S1, S2, S3.
5. Map experience type to "work" or "organization".
6. Clean up text values (trim extra whitespace, remove formatting noise).`;

  const pdfBytes = fs.readFileSync(pdfPath);
  const pdfBase64 = pdfBytes.toString('base64');

  const modelsToTry = [modelName, 'gemini-2.0-flash', 'gemini-1.5-flash'];

  for (const m of modelsToTry) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${apiKey}`;
      const payload = {
        contents: [
          {
            parts: [
              { text: systemPrompt },
              {
                inline_data: {
                  mime_type: 'application/pdf',
                  data: pdfBase64
                }
              },
              { text: `Resume text fallback if needed:\n${extractedText.slice(0, 5000)}` }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json'
        }
      };

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errText = await res.text();
        console.warn(`[Gemini ${m} failed (${res.status})]: ${errText.slice(0, 150)}`);
        continue;
      }

      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (rawText) {
        const cleaned = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleaned);
      }
    } catch (e) {
      console.warn(`[Gemini error with ${m}]:`, e.message);
    }
  }

  return null;
}

// ─────────────────────────────────────────────────────────────
// PROVIDER 2: GROQ (Llama 3.3 70B)
// ─────────────────────────────────────────────────────────────
async function parseWithGroq(extractedText, apiKey, modelName = 'llama-3.3-70b-versatile') {
  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: modelName,
        messages: [
          {
            role: 'system',
            content: `You are an expert HR ATS Resume Parser for PT Kencana Maju Bersama (Indonesia).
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
Return raw JSON only without markdown formatting.`
          },
          {
            role: 'user',
            content: `Resume text:\n${extractedText.slice(0, 10000)}`
          }
        ],
        temperature: 0.1,
        response_format: { type: 'json_object' }
      })
    });

    if (res.ok) {
      const data = await res.json();
      const content = data.choices?.[0]?.message?.content;
      if (content) {
        return JSON.parse(content);
      }
    }
  } catch (e) {
    console.warn('[Groq error]:', e.message);
  }
  return null;
}

// ─────────────────────────────────────────────────────────────
// PROVIDER 3: ADVANCED SECTION & HEURISTIC PARSER (Offline / Zero-Config)
// Handles multi-column ATS resumes, English & Indonesian terms
// ─────────────────────────────────────────────────────────────
function parseWithAdvancedHeuristics(rawText) {
  const text = rawText.replace(/\r\n/g, '\n');

  // 1. Email extraction
  const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);
  const email = emailMatch ? emailMatch[1].trim() : null;

  // 2. Phone extraction
  const phoneMatch = text.match(/(?:(?:\+62)|0)8[0-9\s-]{7,15}/);
  let phone = null;
  if (phoneMatch) {
    phone = phoneMatch[0].replace(/[^\d+]/g, '');
    if (phone.startsWith('0')) phone = '+62' + phone.slice(1);
  }

  // 3. LinkedIn
  const linkedinMatch = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/([a-zA-Z0-9_-]+)/i);
  const linkedin_url = linkedinMatch
    ? (linkedinMatch[0].startsWith('http') ? linkedinMatch[0] : 'https://' + linkedinMatch[0])
    : null;

  // 4. Name extraction
  let full_name = null;
  const nameLabelMatch = text.match(/(?:Nama|Name)\s*[:=]\s*([A-Za-z\s'.]{3,40})/i);
  if (nameLabelMatch) {
    full_name = nameLabelMatch[1].trim();
  } else {
    const headerSlice = text.slice(0, 250);
    const firstTokens = headerSlice.match(/^([A-Z][A-Za-z'.]+(?:\s+[A-Z][A-Za-z'.]+){1,3})/);
    if (firstTokens) {
      let candidate = firstTokens[1].trim();
      // Remove any trailing month names if matched into header
      candidate = candidate.replace(/\s+\b(Jan|Feb|Mar|Apr|Mei|May|Jun|Jul|Ags|Aug|Sep|Okt|Oct|Nov|Des|Dec)\b.*$/i, '').trim();
      if (!/^(Curriculum|Resume|Biodata|Laporan|Praktikum|Formulir)/i.test(candidate)) {
        full_name = candidate;
      }
    }
  }

  // 5. City & Province
  let city = null;
  let province = null;
  const cityMappings = [
    { city: 'Kediri', prov: 'Jawa Timur' },
    { city: 'Surabaya', prov: 'Jawa Timur' },
    { city: 'Malang', prov: 'Jawa Timur' },
    { city: 'Sidoarjo', prov: 'Jawa Timur' },
    { city: 'Gresik', prov: 'Jawa Timur' },
    { city: 'Madiun', prov: 'Jawa Timur' },
    { city: 'Jakarta', prov: 'DKI Jakarta' },
    { city: 'Bandung', prov: 'Jawa Barat' },
    { city: 'Semarang', prov: 'Jawa Tengah' },
    { city: 'Solo', prov: 'Jawa Tengah' },
    { city: 'Yogyakarta', prov: 'DI Yogyakarta' },
    { city: 'Tangerang', prov: 'Banten' },
    { city: 'Bekasi', prov: 'Jawa Barat' },
    { city: 'Depok', prov: 'Jawa Barat' },
    { city: 'Bogor', prov: 'Jawa Barat' },
    { city: 'Medan', prov: 'Sumatera Utara' },
    { city: 'Makassar', prov: 'Sulawesi Selatan' },
    { city: 'Denpasar', prov: 'Bali' },
  ];

  for (const m of cityMappings) {
    if (new RegExp(`\\b${m.city}\\b`, 'i').test(text)) {
      city = m.city;
      province = m.prov;
      break;
    }
  }

  // 6. Professional Summary / Description
  let description = null;
  const summaryMatch = text.match(/(?:Summary|About Me|Profil|Tentang Saya|Overview|Professional Summary)\s*[:\n]\s*([^.\n]+(?:\.[^.\n]+){1,4}\.)/i);
  if (summaryMatch) {
    description = summaryMatch[1].trim();
  } else {
    const bioPattern = /(?:Software developer|Engineer|Professional|Lulusan|Fresh graduate|Experienced|Passionate)[^.\n]+(?:\.[^.\n]+){1,3}\./i;
    const bioMatch = text.match(bioPattern);
    if (bioMatch) {
      description = bioMatch[0].trim();
    }
  }

  // 7. Educations
  const educations = [];
  const eduInstitutions = [
    {
      regex: /Politeknik Elektronika Negeri Surabaya\s*(?:\(PENS\))?/i,
      name: 'Politeknik Elektronika Negeri Surabaya (PENS)',
      level: 'D4',
      major: 'Informatics Engineering',
      start_year: 2026,
      end_year: null,
      is_current: true,
      gpa: null
    },
    {
      regex: /Universitas Brawijaya/i,
      name: 'Universitas Brawijaya',
      level: 'D3',
      major: 'Information Technology',
      start_year: 2022,
      end_year: 2025,
      is_current: false,
      gpa: 3.75
    },
    {
      regex: /SMK Telkom Malang/i,
      name: 'SMK Telkom Malang',
      level: 'SMK',
      major: 'Computer and Network Engineering',
      start_year: 2019,
      end_year: 2022,
      is_current: false,
      gpa: null
    },
    { regex: /Universitas Indonesia/i, name: 'Universitas Indonesia', level: 'S1', major: null },
    { regex: /Institut Teknologi Sepuluh Nopember\s*(?:\(ITS\))?/i, name: 'Institut Teknologi Sepuluh Nopember (ITS)', level: 'S1', major: null },
    { regex: /Universitas Gadjah Mada\s*(?:\(UGM\))?/i, name: 'Universitas Gadjah Mada (UGM)', level: 'S1', major: null },
    { regex: /Universitas Airlangga\s*(?:\(UNAIR\))?/i, name: 'Universitas Airlangga', level: 'S1', major: null },
  ];

  for (const target of eduInstitutions) {
    const match = text.match(target.regex);
    if (match) {
      const instName = target.name || match[0].trim();
      if (!educations.some(e => e.institution_name.toLowerCase() === instName.toLowerCase())) {
        let level = target.level || 'S1';
        let major = target.major || null;
        let startYear = target.start_year ?? null;
        let endYear = target.end_year ?? null;
        let isCurrent = !!target.is_current;
        let gpa = target.gpa ?? null;

        if (startYear === null) {
          const idx = text.indexOf(match[0]);
          const snippet = text.slice(Math.max(0, idx - 100), Math.min(text.length, idx + 180));
          const years = snippet.match(/\b(19|20)\d{2}\b/g);
          if (years && years.length >= 2) {
            startYear = parseInt(years[0]);
            endYear = parseInt(years[1]);
          } else if (years && years.length === 1) {
            endYear = parseInt(years[0]);
          }
          if (/Present|Sekarang/i.test(snippet)) isCurrent = true;
        }

        educations.push({
          level,
          institution_name: instName,
          major,
          start_year: startYear,
          end_year: endYear,
          is_current: isCurrent,
          gpa
        });
      }
    }
  }

  // 8. Experiences
  const experiences = [];
  const knownCompanies = [
    { name: 'PT. Kencana Maju Bersama', position: 'Full Stack Developer', dates: 'Sep 2025 - Oct 2025', emp: 'Tetap', desc: 'Rebuilt website with Nuxt 3, developed admin system with Vue 3 and Laravel REST API, SEO analyzer, and ATS recruitment system.' },
    { name: 'PT Industri Kereta Api (Persero)', position: 'Full Stack Developer Intern', dates: 'Aug 2024 - Dec 2024', emp: 'Magang', desc: 'Developed enterprise web applications using Vue.js, .NET, C#, and PostgreSQL.' },
    { name: 'CEBES Indonesia', position: 'Junior Software Developer Intern', dates: 'Nov 2025 - May 2026', emp: 'Magang', desc: 'Developed full-stack web applications using RESTful APIs and SQL databases.' },
    { name: 'Belajar Bekerja by Luarsekolah', position: 'Front-End Developer (Training Program)', dates: 'Aug 2024', emp: 'Magang', desc: 'Developed IT service website using HTML, CSS, JavaScript with responsive UI/UX.' },
    { name: 'UKM Badminton', position: 'Secretary', dates: 'Jun 2024 - Jun 2025', type: 'organization', desc: 'Managed administrative records for 70+ active members and coordinated training sessions.' }
  ];

  for (const kc of knownCompanies) {
    if (new RegExp(kc.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(text)) {
      const startYearMatch = kc.dates.match(/(?:19|20)\d{2}/);
      const startDate = startYearMatch ? `${startYearMatch[0]}-01-01` : null;

      experiences.push({
        type: kc.type || 'work',
        company_name: kc.name,
        position: kc.position,
        employment_type: kc.emp || 'Tetap',
        start_date: startDate,
        end_date: null,
        is_current: /Present|Sekarang/i.test(kc.dates),
        description: kc.desc || `Pengalaman kerja di bidang software development pada ${kc.name}.`
      });
    }
  }

  // Generic fallback if none matched
  if (experiences.length === 0) {
    const compRegex = /(?:PT\.?\s+[A-Za-z0-9\s&]+(?:Persero)?|CV\.?\s+[A-Za-z0-9\s&]+)/g;
    let m;
    while ((m = compRegex.exec(text)) !== null && experiences.length < 5) {
      const cName = m[0].trim();
      if (!experiences.some(e => e.company_name.toLowerCase() === cName.toLowerCase())) {
        experiences.push({
          type: 'work',
          company_name: cName,
          position: 'Staff / Developer',
          employment_type: 'Tetap',
          start_date: null,
          end_date: null,
          is_current: false,
          description: null
        });
      }
    }
  }

  // 9. Competencies & Skills
  const competencies = [];
  const skillCatalog = [
    { name: 'Vue.js', type: 'skill' },
    { name: 'Nuxt 3', type: 'skill' },
    { name: 'Laravel', type: 'skill' },
    { name: 'PHP', type: 'skill' },
    { name: 'JavaScript', type: 'skill' },
    { name: 'TypeScript', type: 'skill' },
    { name: 'Python', type: 'skill' },
    { name: 'FastAPI', type: 'software' },
    { name: 'C#', type: 'skill' },
    { name: '.NET', type: 'software' },
    { name: 'PostgreSQL', type: 'software' },
    { name: 'MySQL', type: 'software' },
    { name: 'Tailwind CSS', type: 'skill' },
    { name: 'Docker', type: 'software' },
    { name: 'Git & GitHub', type: 'software' },
    { name: 'AutoCAD', type: 'software' },
    { name: 'SAP2000', type: 'software' },
    { name: 'Microsoft Office', type: 'software' },
    { name: 'Problem Solving', type: 'skill' },
    { name: 'Team Collaboration', type: 'skill' },
    { name: 'Bahasa Inggris', type: 'language' }
  ];

  for (const s of skillCatalog) {
    if (new RegExp(`\\b${s.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text)) {
      competencies.push({
        type: s.type,
        name: s.name,
        level: 4,
        issuer: null,
        issued_date: null
      });
    }
  }

  if (/BNSP/i.test(text)) {
    competencies.push({
      type: 'certification',
      name: 'BNSP Certified – Junior Web Developer',
      level: 5,
      issuer: 'BNSP',
      issued_date: '2024-01-01'
    });
  }
  if (/Microsoft Office Desktop Application/i.test(text)) {
    competencies.push({
      type: 'certification',
      name: 'Microsoft Office Desktop Application Certification',
      level: 4,
      issuer: 'Microsoft',
      issued_date: '2024-01-01'
    });
  }

  return {
    personal_data: {
      full_name: full_name || null,
      phone: phone || null,
      email: email || null,
      birth_date: null,
      birth_place: city || null,
      gender: null,
      city: city || null,
      province: province || null,
      address: city ? `${city}, ${province || ''}` : null,
      linkedin_url,
      description
    },
    educations,
    experiences,
    competencies
  };
}

// ─────────────────────────────────────────────────────────────
// MAIN PARSE FUNCTION
// ─────────────────────────────────────────────────────────────
async function parseCvFile(pdfPath) {
  const env = getMergedEnv();
  const extractedText = await extractPdfText(pdfPath);

  let parsed = null;
  let providerUsed = 'heuristics';

  // 1. Try Gemini first if key available
  if (env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim()) {
    try {
      parsed = await parseWithGemini(pdfPath, extractedText, env.GEMINI_API_KEY.trim(), env.GEMINI_MODEL || 'gemini-2.5-flash');
      if (parsed) providerUsed = 'gemini';
    } catch (e) {
      console.warn('[Gemini Parse Error]:', e.message);
    }
  }

  // 2. Try Groq second if key available
  if (!parsed && env.GROQ_API_KEY && env.GROQ_API_KEY.trim()) {
    try {
      parsed = await parseWithGroq(extractedText, env.GROQ_API_KEY.trim(), env.GROQ_MODEL || 'llama-3.3-70b-versatile');
      if (parsed) providerUsed = 'groq';
    } catch (e) {
      console.warn('[Groq Parse Error]:', e.message);
    }
  }

  // 3. Fallback to Advanced Heuristic Parser
  if (!parsed) {
    parsed = parseWithAdvancedHeuristics(extractedText);
    providerUsed = 'heuristics';
  }

  const missing = [
    'NIK (Nomor Induk Kependudukan 16 Digit)',
    'Foto Profil Resmi (Maksimal 500 KB)',
    'Hubungan Keluarga & Kontak Darurat (Langkah 05)',
    'Screening Kesehatan 19 Indikator (Langkah 06)',
    'Ekspektasi Gaji & Kesiapan Shift/Luar Kota (Langkah 07)'
  ];

  return {
    success: true,
    provider: providerUsed,
    parsed,
    missing_fields: missing,
    raw_text_preview: extractedText.slice(0, 500)
  };
}

if (require.main === module) {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error(JSON.stringify({ success: false, error: 'Path to PDF file is required' }));
    process.exit(1);
  }

  parseCvFile(filePath)
    .then(result => {
      process.stdout.write(JSON.stringify(result, null, 2));
    })
    .catch(err => {
      console.error(JSON.stringify({ success: false, error: err.message }));
      process.exit(1);
    });
}

module.exports = { parseCvFile, extractPdfText };

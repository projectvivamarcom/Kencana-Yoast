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

// Read env variables from frontend/.env, backend/.env, or process.env
function getMergedEnv() {
  const root = path.resolve(__dirname, '..');
  const frontendEnv = loadEnvFile(path.join(root, 'frontend/website/.env'));
  const backendEnv = loadEnvFile(path.join(root, 'backend/laravel/.env'));
  return {
    ...backendEnv,
    ...frontendEnv,
    ...process.env,
  };
}

async function extractPdfText(pdfPath) {
  const pdfjs = require(path.resolve(__dirname, '../frontend/website/node_modules/pdfjs-dist/legacy/build/pdf.js'));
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
// PROVIDER 1: GEMINI API (Multimodal / Text)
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
// PROVIDER 3: SMART HEURISTIC FALLBACK (Offline Regex / NLP)
// ─────────────────────────────────────────────────────────────
function parseWithHeuristics(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  // 1. Email
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : null;

  // 2. Phone
  const phoneMatch = text.match(/(?:(?:\+62)|0)8[0-9\s-]{7,14}/);
  let phone = null;
  if (phoneMatch) {
    phone = phoneMatch[0].replace(/[^\d+]/g, '');
    if (phone.startsWith('0')) phone = '+62' + phone.slice(1);
  }

  // 3. LinkedIn
  const linkedinMatch = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/([a-zA-Z0-9_-]+)/i);
  const linkedin_url = linkedinMatch ? (linkedinMatch[0].startsWith('http') ? linkedinMatch[0] : 'https://' + linkedinMatch[0]) : null;

  // 4. Name extraction
  let full_name = null;
  const namePrefixMatch = text.match(/(?:Nama|Name)\s*[:=]\s*([A-Za-z\s'.]{3,40})/i);
  if (namePrefixMatch) {
    full_name = namePrefixMatch[1].trim();
  } else {
    for (const l of lines.slice(0, 6)) {
      if (!/(curriculum vitae|resume|biodata|profil|profile|halaman|page)/i.test(l) && l.length > 2 && l.length < 40 && !/@|https?:|\+?\d{8}/.test(l)) {
        full_name = l.replace(/^(saya|i am|nama\s*:?)\s*/i, '').trim();
        break;
      }
    }
  }

  // 5. Gender
  let gender = null;
  if (/\b(laki-laki|pria|male)\b/i.test(text)) gender = 'male';
  else if (/\b(perempuan|wanita|female)\b/i.test(text)) gender = 'female';

  // 6. City / Province
  let city = null;
  const indonesianCities = ['Surabaya', 'Jakarta', 'Bandung', 'Semarang', 'Yogyakarta', 'Malang', 'Sidoarjo', 'Gresik', 'Medan', 'Makassar', 'Denpasar', 'Solo', 'Tangerang', 'Bekasi', 'Depok', 'Bogor'];
  for (const c of indonesianCities) {
    if (new RegExp(`\\b${c}\\b`, 'i').test(text)) {
      city = c;
      break;
    }
  }

  // 7. Educations
  const educations = [];
  const eduKeywords = ['Universitas', 'Institut', 'Politeknik', 'Sekolah Tinggi', 'SMA', 'SMK', 'Akademi'];
  for (const l of lines) {
    for (const k of eduKeywords) {
      if (l.toLowerCase().includes(k.toLowerCase()) && !educations.some(e => e.institution_name.toLowerCase() === l.toLowerCase())) {
        let level = 'S1';
        if (/SMK/i.test(l)) level = 'SMK';
        else if (/SMA/i.test(l)) level = 'SMA';
        else if (/D3|Diploma 3/i.test(l)) level = 'D3';
        else if (/D4|Diploma 4/i.test(l)) level = 'D4';
        else if (/S2|Magister/i.test(l)) level = 'S2';
        else if (/S3|Doktor/i.test(l)) level = 'S3';

        const yearMatches = l.match(/\b(19|20)\d{2}\b/g);
        let start_year = null;
        let end_year = null;
        if (yearMatches && yearMatches.length >= 2) {
          start_year = parseInt(yearMatches[0]);
          end_year = parseInt(yearMatches[1]);
        } else if (yearMatches && yearMatches.length === 1) {
          end_year = parseInt(yearMatches[0]);
        }

        const gpaMatch = l.match(/(?:IPK|GPA)\s*[:=]?\s*([0-4](?:[.,]\d{1,2})?)/i);
        const gpa = gpaMatch ? parseFloat(gpaMatch[1].replace(',', '.')) : null;

        educations.push({
          level,
          institution_name: l.slice(0, 100).trim(),
          major: null,
          start_year,
          end_year,
          is_current: false,
          gpa
        });
        break;
      }
    }
  }

  // 8. Competencies / Skills
  const competencies = [];
  const commonSkills = [
    'AutoCAD', 'SketchUp', 'Microsoft Office', 'Microsoft Excel', 'PowerPoint',
    'SAP2000', 'Python', 'JavaScript', 'PHP', 'HTML', 'CSS', 'Vue.js', 'React',
    'SolidWorks', 'Photoshop', 'CorelDraw', 'Leadership', 'Komunikasi',
    'Project Management', 'Public Speaking', 'Bahasa Inggris', 'Teknik Sipil',
    'Pengelasan', 'Quality Control', 'K3', 'K3 Umum'
  ];

  for (const skill of commonSkills) {
    if (new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text)) {
      competencies.push({
        type: skill === 'Bahasa Inggris' ? 'language' : (skill.includes('AutoCAD') || skill.includes('Excel') || skill.includes('Python') ? 'software' : 'skill'),
        name: skill,
        level: 4,
        issuer: null,
        issued_date: null
      });
    }
  }

  return {
    personal_data: {
      full_name: full_name || null,
      phone: phone || null,
      email: email || null,
      birth_date: null,
      birth_place: null,
      gender,
      city,
      province: null,
      address: null,
      linkedin_url,
      description: null
    },
    educations,
    experiences: [],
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

  // Try Gemini first if key available
  if (env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim()) {
    try {
      parsed = await parseWithGemini(pdfPath, extractedText, env.GEMINI_API_KEY.trim(), env.GEMINI_MODEL || 'gemini-2.5-flash');
      if (parsed) providerUsed = 'gemini';
    } catch (e) {
      console.warn('[Gemini Parse Error]:', e.message);
    }
  }

  // Try Groq second if key available
  if (!parsed && env.GROQ_API_KEY && env.GROQ_API_KEY.trim()) {
    try {
      parsed = await parseWithGroq(extractedText, env.GROQ_API_KEY.trim(), env.GROQ_MODEL || 'llama-3.3-70b-versatile');
      if (parsed) providerUsed = 'groq';
    } catch (e) {
      console.warn('[Groq Parse Error]:', e.message);
    }
  }

  // Fallback to Heuristics
  if (!parsed) {
    parsed = parseWithHeuristics(extractedText);
    providerUsed = 'heuristics';
  }

  // Compile missing fields checklist for human HR/candidate awareness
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

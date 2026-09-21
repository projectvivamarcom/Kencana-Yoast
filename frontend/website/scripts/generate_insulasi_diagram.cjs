const fs = require('fs');
const sharp = require('sharp');

// Create a high resolution SVG diagram
const svg = `
<svg width="1400" height="760" viewBox="0 0 1400 760" xmlns="http://www.w3.org/2000/svg" style="background:#ffffff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <!-- Header -->
  <rect width="1400" height="85" fill="#0f172a"/>
  <text x="60" y="52" fill="#ffffff" font-size="24" font-weight="bold" letter-spacing="1">STRUKTUR PENAMPANG BUBBLE INSULATION KENCANA®</text>
  <text x="1340" y="52" fill="#ef4444" font-size="14" font-weight="bold" text-anchor="end" letter-spacing="2">SNI &amp; STANDAR MUTU TERMAL</text>

  <!-- Sun Heat Reflection Illustration -->
  <g transform="translate(180, 150)">
    <!-- Sun Rays Incoming -->
    <path d="M 50 10 L 250 130" stroke="#f59e0b" stroke-width="4" stroke-dasharray="8 6"/>
    <polygon points="250,130 235,115 245,110" fill="#f59e0b"/>
    <text x="70" y="50" fill="#d97706" font-size="14" font-weight="bold">Radiasi Panas Matahari (100%)</text>
    
    <!-- Reflected Rays -->
    <path d="M 250 130 L 450 10" stroke="#ef4444" stroke-width="4"/>
    <polygon points="450,10 435,25 445,30" fill="#ef4444"/>
    <text x="350" y="50" fill="#dc2626" font-size="14" font-weight="bold">97% Panas Dipantulkan Balik</text>
  </g>

  <!-- Cross Section Layer Diagram -->
  <g transform="translate(180, 310)">
    <!-- Top Aluminium Foil Layer -->
    <rect x="0" y="0" width="750" height="24" rx="4" fill="url(#foilGrad)" stroke="#94a3b8" stroke-width="1.5"/>
    <text x="775" y="17" fill="#0f172a" font-size="15" font-weight="bold">1. Pure Aluminium Reflective Foil (Top)</text>
    <text x="775" y="34" fill="#64748b" font-size="12">Kemurnian 99.4%, Emisivitas 0.03 – 0.05</text>

    <!-- Air Bubble Core -->
    <g transform="translate(0, 28)">
      <rect x="0" y="0" width="750" height="90" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
      
      <!-- Individual Bubbles -->
      <defs>
        <radialGradient id="bubbleGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"/>
          <stop offset="60%" stop-color="#93c5fd" stop-opacity="0.4"/>
          <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.2"/>
        </radialGradient>
        <linearGradient id="foilGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f1f5f9"/>
          <stop offset="25%" stop-color="#cbd5e1"/>
          <stop offset="50%" stop-color="#ffffff"/>
          <stop offset="75%" stop-color="#cbd5e1"/>
          <stop offset="100%" stop-color="#94a3b8"/>
        </linearGradient>
      </defs>
      
      <!-- Bubble Rows -->
      ${Array.from({ length: 13 }).map((_, i) => `
        <circle cx="${40 + i * 55}" cy="30" r="23" fill="url(#bubbleGrad)" stroke="#60a5fa" stroke-width="1.5"/>
        <circle cx="${15 + i * 55}" cy="64" r="23" fill="url(#bubbleGrad)" stroke="#60a5fa" stroke-width="1.5"/>
      `).join('')}

      <text x="775" y="42" fill="#0f172a" font-size="15" font-weight="bold">2. Polyethylene Air Bubble Core</text>
      <text x="775" y="59" fill="#64748b" font-size="12">Ribuan kantong udara terperangkap</text>
      <text x="775" y="76" fill="#0284c7" font-size="12" font-weight="600">Peredam konduksi panas &amp; bising suara hujan</text>
    </g>

    <!-- Bottom Aluminium Foil Layer -->
    <g transform="translate(0, 122)">
      <rect x="0" y="0" width="750" height="24" rx="4" fill="url(#foilGrad)" stroke="#94a3b8" stroke-width="1.5"/>
      <text x="775" y="17" fill="#0f172a" font-size="15" font-weight="bold">3. Pure Aluminium Reflective Foil (Bottom)</text>
      <text x="775" y="34" fill="#64748b" font-size="12">Perlindungan ganda sisi bawah plafon</text>
    </g>

    <!-- Dimension Lines -->
    <!-- Thickness Dimension -->
    <line x1="-30" y1="0" x2="-30" y2="146" stroke="#0f172a" stroke-width="1.5"/>
    <line x1="-38" y1="0" x2="-22" y2="0" stroke="#0f172a" stroke-width="1.5"/>
    <line x1="-38" y1="146" x2="-22" y2="146" stroke="#0f172a" stroke-width="1.5"/>
    <text x="-45" y="78" fill="#0f172a" font-size="13" font-weight="bold" text-anchor="end">Tebal: 4 mm / 10 mm</text>

    <!-- Width Dimension -->
    <line x1="0" y1="170" x2="750" y2="170" stroke="#0f172a" stroke-width="1.5"/>
    <line x1="0" y1="162" x2="0" y2="178" stroke="#0f172a" stroke-width="1.5"/>
    <line x1="750" y1="162" x2="750" y2="178" stroke="#0f172a" stroke-width="1.5"/>
    <text x="375" y="195" fill="#0f172a" font-size="14" font-weight="bold" text-anchor="middle">Lebar Standar Roll: 1.200 mm (1,2 Meter)</text>
  </g>

  <!-- Technical Spec Summary Cards at Bottom -->
  <g transform="translate(100, 610)">
    <rect x="0" y="0" width="260" height="90" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>
    <text x="20" y="32" fill="#64748b" font-size="12" font-weight="bold">DAYA REFLEKTIF</text>
    <text x="20" y="65" fill="#dc2626" font-size="24" font-weight="900">97%</text>
    <text x="85" y="65" fill="#64748b" font-size="12">Radiant Heat</text>

    <rect x="300" y="0" width="260" height="90" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>
    <text x="320" y="32" fill="#64748b" font-size="12" font-weight="bold">REDUKSI TEMPERATUR</text>
    <text x="320" y="65" fill="#16a34a" font-size="24" font-weight="900">5°C – 15°C</text>
    <text x="450" y="65" fill="#64748b" font-size="12">Suhu Ruang</text>

    <rect x="600" y="0" width="260" height="90" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>
    <text x="620" y="32" fill="#64748b" font-size="12" font-weight="bold">KANDUNGAN FIBERGLASS</text>
    <text x="620" y="65" fill="#0284c7" font-size="24" font-weight="900">0%</text>
    <text x="670" y="65" fill="#64748b" font-size="12">Aman &amp; Tidak Gatal</text>

    <rect x="900" y="0" width="280" height="90" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>
    <text x="920" y="32" fill="#64748b" font-size="12" font-weight="bold">REDUKSI KEBISINGAN</text>
    <text x="920" y="65" fill="#7c3aed" font-size="24" font-weight="900">6 – 10 dB</text>
    <text x="1030" y="65" fill="#64748b" font-size="12">Suara Hujan Deras</text>
  </g>
</svg>
`;

async function generateDiagram() {
  await sharp(Buffer.from(svg))
    .png({ quality: 95 })
    .toFile('public/assets/pendukung/diagram_bubble_insulation_hd.png');
  console.log('Saved public/assets/pendukung/diagram_bubble_insulation_hd.png');
}

generateDiagram();

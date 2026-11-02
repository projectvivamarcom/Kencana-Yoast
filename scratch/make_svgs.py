import os

svg_partisi = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" width="100%" height="100%" fill="none" font-family="system-ui, -apple-system, sans-serif">
  <rect width="800" height="360" fill="#ffffff" rx="16"/>
  
  <!-- Title -->
  <text x="40" y="45" font-size="20" font-weight="bold" fill="#1e293b">Gambar Teknis <tspan fill="#dc2626">Para - Para Partisi</tspan></text>
  
  <!-- Profile 1: 30 x 54 mm -->
  <g transform="translate(50, 80)">
    <path d="M 20 40 L 40 40 L 40 180 L 110 180 L 110 40 L 130 40" stroke="#334155" stroke-width="3" fill="none" stroke-linejoin="round"/>
    <path d="M 30 40 L 30 50 M 120 40 L 120 50" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
    <text x="75" y="120" font-size="14" font-weight="bold" fill="#dc2626" text-anchor="middle">30x54</text>
    <line x1="40" y1="205" x2="110" y2="205" stroke="#64748b" stroke-width="1.5"/>
    <line x1="40" y1="195" x2="40" y2="215" stroke="#64748b" stroke-width="1.5"/>
    <line x1="110" y1="195" x2="110" y2="215" stroke="#64748b" stroke-width="1.5"/>
    <text x="75" y="225" font-size="13" fill="#475569" text-anchor="middle" font-weight="600">30 mm</text>
    <line x1="130" y1="40" x2="130" y2="180" stroke="#64748b" stroke-width="1.5"/>
    <line x1="122" y1="40" x2="138" y2="40" stroke="#64748b" stroke-width="1.5"/>
    <line x1="122" y1="180" x2="138" y2="180" stroke="#64748b" stroke-width="1.5"/>
    <text x="148" y="115" font-size="13" fill="#475569" text-anchor="start" font-weight="600">54 mm</text>
  </g>

  <!-- Profile 2: 30 x 79 mm -->
  <g transform="translate(230, 40)">
    <path d="M 20 20 L 40 20 L 40 220 L 110 220 L 110 20 L 130 20" stroke="#334155" stroke-width="3" fill="none" stroke-linejoin="round"/>
    <path d="M 30 20 L 30 30 M 120 20 L 120 30" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
    <text x="75" y="130" font-size="14" font-weight="bold" fill="#dc2626" text-anchor="middle">30x79</text>
    <line x1="40" y1="245" x2="110" y2="245" stroke="#64748b" stroke-width="1.5"/>
    <line x1="40" y1="235" x2="40" y2="255" stroke="#64748b" stroke-width="1.5"/>
    <line x1="110" y1="235" x2="110" y2="255" stroke="#64748b" stroke-width="1.5"/>
    <text x="75" y="265" font-size="13" fill="#475569" text-anchor="middle" font-weight="600">30 mm</text>
    <line x1="130" y1="20" x2="130" y2="220" stroke="#64748b" stroke-width="1.5"/>
    <line x1="122" y1="20" x2="138" y2="20" stroke="#64748b" stroke-width="1.5"/>
    <line x1="122" y1="220" x2="138" y2="220" stroke="#64748b" stroke-width="1.5"/>
    <text x="148" y="125" font-size="13" fill="#475569" text-anchor="start" font-weight="600">79 mm</text>
  </g>

  <!-- Profile 3: 72 x 24 mm -->
  <g transform="translate(420, 80)">
    <path d="M 20 40 L 40 40 L 40 100 L 190 100 L 190 40 L 210 40" stroke="#334155" stroke-width="3" fill="none" stroke-linejoin="round"/>
    <path d="M 30 40 L 30 50 M 200 40 L 200 50" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
    <text x="115" y="75" font-size="14" font-weight="bold" fill="#dc2626" text-anchor="middle">72x24</text>
    <line x1="40" y1="125" x2="190" y2="125" stroke="#64748b" stroke-width="1.5"/>
    <line x1="40" y1="115" x2="40" y2="135" stroke="#64748b" stroke-width="1.5"/>
    <line x1="190" y1="115" x2="190" y2="135" stroke="#64748b" stroke-width="1.5"/>
    <text x="115" y="145" font-size="13" fill="#475569" text-anchor="middle" font-weight="600">72 mm</text>
    <line x1="215" y1="40" x2="215" y2="100" stroke="#64748b" stroke-width="1.5"/>
    <line x1="207" y1="40" x2="223" y2="40" stroke="#64748b" stroke-width="1.5"/>
    <line x1="207" y1="100" x2="223" y2="100" stroke="#64748b" stroke-width="1.5"/>
    <text x="232" y="75" font-size="13" fill="#475569" text-anchor="start" font-weight="600">24 mm</text>
  </g>

  <!-- Profile 4: 114 x 24 mm -->
  <g transform="translate(420, 200)">
    <path d="M 10 30 L 25 30 L 25 80 L 285 80 L 285 30 L 300 30" stroke="#334155" stroke-width="3" fill="none" stroke-linejoin="round"/>
    <path d="M 18 30 L 18 40 M 292 30 L 292 40" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
    <text x="155" y="60" font-size="14" font-weight="bold" fill="#dc2626" text-anchor="middle">114x24</text>
    <line x1="25" y1="105" x2="285" y2="105" stroke="#64748b" stroke-width="1.5"/>
    <line x1="25" y1="95" x2="25" y2="115" stroke="#64748b" stroke-width="1.5"/>
    <line x1="285" y1="95" x2="285" y2="115" stroke="#64748b" stroke-width="1.5"/>
    <text x="155" y="125" font-size="13" fill="#475569" text-anchor="middle" font-weight="600">114 mm</text>
    <line x1="305" y1="30" x2="305" y2="80" stroke="#64748b" stroke-width="1.5"/>
    <line x1="297" y1="30" x2="313" y2="30" stroke="#64748b" stroke-width="1.5"/>
    <line x1="297" y1="80" x2="313" y2="80" stroke="#64748b" stroke-width="1.5"/>
    <text x="322" y="60" font-size="13" fill="#475569" text-anchor="start" font-weight="600">24 mm</text>
  </g>
</svg>'''

svg_hanger = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 240" width="100%" height="100%" fill="none" font-family="system-ui, -apple-system, sans-serif">
  <rect width="800" height="240" fill="#ffffff" rx="16"/>
  
  <!-- Title -->
  <text x="40" y="40" font-size="20" font-weight="bold" fill="#1e293b">Gambar Teknis <tspan fill="#dc2626">Hanger</tspan></text>
  
  <!-- Longitudinal View with Comb Teeth -->
  <g transform="translate(50, 70)">
    <rect x="0" y="20" width="450" height="15" fill="#cbd5e1" stroke="#334155" stroke-width="2" rx="2"/>
    <path d="M 10 35 L 10 55 L 25 55 L 30 35 M 60 35 L 60 55 L 75 55 L 80 35 M 110 35 L 110 55 L 125 55 L 130 35 M 160 35 L 160 55 L 175 55 L 180 35 M 210 35 L 210 55 L 225 55 L 230 35 M 260 35 L 260 55 L 275 55 L 280 35 M 310 35 L 310 55 L 325 55 L 330 35 M 360 35 L 360 55 L 375 55 L 380 35 M 410 35 L 410 55 L 425 55 L 430 35" stroke="#334155" stroke-width="2" fill="none" stroke-linejoin="round"/>
    <text x="225" y="90" font-size="13" fill="#64748b" text-anchor="middle" font-weight="600">Tampak Samping Rangka Hanger Interlocking</text>
  </g>

  <!-- Cross section (31 x 35 mm) -->
  <g transform="translate(560, 50)">
    <path d="M 30 20 L 50 15 L 110 15 L 130 20 L 130 45 L 125 50 L 130 55 L 130 115 M 30 20 L 30 45 L 35 50 L 30 55 L 30 115" stroke="#334155" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <line x1="30" y1="10" x2="130" y2="10" stroke="#64748b" stroke-width="1.5"/>
    <line x1="30" y1="3" x2="30" y2="17" stroke="#64748b" stroke-width="1.5"/>
    <line x1="130" y1="3" x2="130" y2="17" stroke="#64748b" stroke-width="1.5"/>
    <text x="80" y="0" font-size="13" fill="#dc2626" text-anchor="middle" font-weight="bold">31 mm</text>
    <line x1="150" y1="15" x2="150" y2="115" stroke="#64748b" stroke-width="1.5"/>
    <line x1="142" y1="15" x2="158" y2="15" stroke="#64748b" stroke-width="1.5"/>
    <line x1="142" y1="115" x2="158" y2="115" stroke="#64748b" stroke-width="1.5"/>
    <text x="168" y="70" font-size="13" fill="#dc2626" text-anchor="start" font-weight="bold">35 mm</text>
  </g>
</svg>'''

svg_combined = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 640" width="100%" height="100%" fill="none" font-family="system-ui, -apple-system, sans-serif">
  <rect width="840" height="640" fill="#ffffff" rx="20"/>
  <rect x="10" y="10" width="820" height="620" fill="none" stroke="#e2e8f0" stroke-width="2" rx="16"/>
  <g transform="translate(20, 15)">
    {svg_partisi[svg_partisi.find('>')+1:svg_partisi.rfind('</svg>')]}
  </g>
  <line x1="40" y1="380" x2="800" y2="380" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="6 6"/>
  <g transform="translate(20, 390)">
    {svg_hanger[svg_hanger.find('>')+1:svg_hanger.rfind('</svg>')]}
  </g>
</svg>'''

out_path = r'C:\Kencana-Yoast\frontend\website\public\images\products\para-para'
with open(os.path.join(out_path, 'teknis-para-para-partisi.svg'), 'w', encoding='utf-8') as f:
    f.write(svg_partisi)
with open(os.path.join(out_path, 'teknis-hanger.svg'), 'w', encoding='utf-8') as f:
    f.write(svg_hanger)
with open(os.path.join(out_path, 'teknis-para-para-lengkap.svg'), 'w', encoding='utf-8') as f:
    f.write(svg_combined)

print('Vector SVGs generated successfully!')


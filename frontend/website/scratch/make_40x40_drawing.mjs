import sharp from 'sharp';

const svg = `
<svg width="1024" height="715" viewBox="0 0 1024 715" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="1024" height="715" rx="40" fill="white" stroke="#E2E8F0" stroke-width="2"/>
  
  <!-- Outer Profile Square 40x40 -->
  <rect x="180" y="255" width="250" height="250" rx="14" fill="none" stroke="#2D3748" stroke-width="4"/>
  <!-- Inner Profile Square Wall -->
  <rect x="188" y="263" width="234" height="234" rx="10" fill="none" stroke="#718096" stroke-width="2"/>
  
  <!-- Dimension Lines Red -->
  <!-- Top Horizontal Dimension 40 -->
  <line x1="180" y1="255" x2="180" y2="185" stroke="#E53E3E" stroke-width="1.5"/>
  <line x1="430" y1="255" x2="430" y2="185" stroke="#E53E3E" stroke-width="1.5"/>
  <line x1="180" y1="195" x2="430" y2="195" stroke="#E53E3E" stroke-width="2"/>
  <!-- Arrows top -->
  <polygon points="180,195 195,190 195,200" fill="#E53E3E"/>
  <polygon points="430,195 415,190 415,200" fill="#E53E3E"/>
  <!-- Text 40 top -->
  <rect x="275" y="165" width="60" height="36" fill="white"/>
  <text x="305" y="192" fill="#E53E3E" font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="bold" text-anchor="middle">40</text>
  
  <!-- Right Vertical Dimension 40 -->
  <line x1="430" y1="255" x2="490" y2="255" stroke="#E53E3E" stroke-width="1.5"/>
  <line x1="430" y1="505" x2="490" y2="505" stroke="#E53E3E" stroke-width="1.5"/>
  <line x1="480" y1="255" x2="480" y2="505" stroke="#E53E3E" stroke-width="2"/>
  <!-- Arrows right -->
  <polygon points="480,255 475,270 485,270" fill="#E53E3E"/>
  <polygon points="480,505 475,490 485,490" fill="#E53E3E"/>
  <!-- Text 40 right -->
  <rect x="460" y="355" width="40" height="50" fill="white"/>
  <text x="480" y="390" fill="#E53E3E" font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="bold" text-anchor="middle" transform="rotate(-90 480 380)">40</text>
  
  <!-- Badge Pill: Ukuran 40 x 40 -->
  <rect x="580" y="340" width="220" height="50" rx="25" fill="#0A0A0A"/>
  <text x="690" y="373" fill="white" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="500" text-anchor="middle">Ukuran 40 x 40</text>
</svg>
`;

sharp(Buffer.from(svg))
  .png()
  .toFile('public/assets/struktural/Group-48096814-40x40.png')
  .then(() => console.log('Generated 40x40 diagram PNG'));


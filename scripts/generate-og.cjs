const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const width = 1200;
const height = 630;

// SVG with text
const svg = `
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${width}" height="${height}" fill="#050816"/>
  <!-- Grid lines decoration -->
  <line x1="0" y1="${height/2}" x2="${width}" y2="${height/2}" stroke="#7C3AED" stroke-opacity="0.1" stroke-width="1"/>
  <line x1="${width/2}" y1="0" x2="${width/2}" y2="${height}" stroke="#7C3AED" stroke-opacity="0.1" stroke-width="1"/>
  <!-- Accent circle -->
  <circle cx="${width*0.85}" cy="${height*0.5}" r="180" fill="#7C3AED" fill-opacity="0.08"/>
  <!-- Name -->
  <text x="${width/2}" y="260" font-family="sans-serif" font-size="72" font-weight="700" fill="#ffffff" text-anchor="middle">Shelema Ageri</text>
  <!-- Subtitle -->
  <text x="${width/2}" y="360" font-family="sans-serif" font-size="36" font-weight="500" fill="#7C3AED" text-anchor="middle">Full-Stack Developer | Computer Vision &amp; AI</text>
  <!-- URL -->
  <text x="${width/2}" y="460" font-family="sans-serif" font-size="22" fill="#64748b" text-anchor="middle">shelema-ageri-portfolio-versio-1.vercel.app</text>
</svg>
`;

const outputPath = path.join(__dirname, '..', 'public', 'og-image.png');

sharp(Buffer.from(svg))
  .png()
  .toFile(outputPath)
  .then(() => console.log('og-image.png generated at', outputPath))
  .catch(err => { console.error('Error generating og-image:', err); process.exit(1); });

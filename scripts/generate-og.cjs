const sharp = require('sharp');
const path = require('path');

const width = 1200;
const height = 630;

const svg = `
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050816"/>
      <stop offset="55%" stop-color="#172554"/>
      <stop offset="100%" stop-color="#4C1D95"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <circle cx="1090" cy="110" r="200" fill="#7C3AED" fill-opacity="0.16"/>
  <circle cx="110" cy="540" r="150" fill="#C4B5FD" fill-opacity="0.08"/>
  <rect x="100" y="160" width="84" height="5" rx="2.5" fill="#7C3AED"/>
  <text x="100" y="265" font-family="Arial, Segoe UI, sans-serif" font-size="82" font-weight="700" fill="#FFFFFF">Shelema Ageri</text>
  <text x="100" y="335" font-family="Arial, Segoe UI, sans-serif" font-size="34" font-weight="600" fill="#C4B5FD">Shelema Dev — Aspiring Full-Stack Web Developer</text>
  <text x="100" y="400" font-family="Arial, Segoe UI, sans-serif" font-size="26" font-weight="400" fill="#A78BFA">MERN Stack · React · Node.js · Express.js · MongoDB</text>
  <text x="100" y="485" font-family="Arial, Segoe UI, sans-serif" font-size="28" font-weight="600" fill="#E2E8F0">shelemaageri.vercel.app</text>
  <text x="100" y="530" font-family="Arial, Segoe UI, sans-serif" font-size="22" font-weight="400" fill="#94A3B8">Computer Science Student · Haramaya University</text>
</svg>
`;

const outputPath = path.join(__dirname, '..', 'public', 'og-image.png');

sharp(Buffer.from(svg))
  .png()
  .toFile(outputPath)
  .then(() => console.log('og-image.png generated at', outputPath))
  .catch((err) => {
    console.error('Error generating og-image:', err);
    process.exit(1);
  });

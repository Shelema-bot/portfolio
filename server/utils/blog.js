const path = require('path');

function toSlug(str = '') {
  return String(str)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-+|-+$)/g, '')
    .slice(0, 140);
}

function estimateReadingTime(markdown = '') {
  const plain = String(markdown)
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```[a-zA-Z0-9_-]*\n?/, '').replace(/```/, ''))
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|-]/g, ' ')
    .trim();

  const words = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
  return Math.max(1, Math.ceil(words / 200));
}

/**
 * Strips dangerous HTML tags, inline event handlers, and unsafe URL schemes
 * outside of Markdown code fences and inline code spans.
 */
function sanitizeMarkdown(input = '') {
  const text = String(input);
  const segments = text.split(/(```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]+`)/g);

  return segments
    .map((segment, idx) => {
      // Odd indices are code blocks / inline code — keep intact
      if (idx % 2 === 1) return segment;

      return segment
        // Remove dangerous container tags and their contents
        .replace(/<\s*(script|style|iframe|object|embed|form|svg|math)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
        // Remove dangerous self-closing or unclosed tags
        .replace(/<\s*(script|style|iframe|object|embed|form|input|button|meta|link|base)[^>]*\/?>/gi, '')
        // Strip inline event handler attributes (e.g. onerror=, onclick=)
        .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
        // Neutralize javascript:, vbscript:, data:text/html inside HTML attributes
        .replace(/(href|src)\s*=\s*(["']?)\s*(javascript|vbscript|data\s*:\s*text\/html):[^"'\s>]*/gi, '$1=$2#')
        // Neutralize unsafe URL schemes in Markdown links and images
        .replace(/(\[[^\]]*\]\(\s*)(?:javascript|vbscript|data\s*:\s*text\/html):[^)\s]*([^)]*\))/gi, '$1#$2');
    })
    .join('');
}

function isSafeUrl(url = '') {
  const trimmed = String(url).trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  const seen = new Set();
  const out = [];
  for (const raw of tags) {
    const cleaned = String(raw || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(cleaned);
    }
  }
  return out.slice(0, 12);
}

function escapeRegex(str = '') {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const ALLOWED_IMAGE_TYPES = new Map([
  ['image/jpeg', ['.jpg', '.jpeg']],
  ['image/png', ['.png']],
  ['image/webp', ['.webp']],
  ['image/gif', ['.gif']],
]);

function detectImageTypeFromBuffer(buffer) {
  if (!buffer || buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  // GIF: GIF87a or GIF89a
  if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x38) {
    return 'image/gif';
  }
  // WebP: RIFF....WEBP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return 'image/webp';
  }
  return null;
}

function validateImageFile(file) {
  if (!file || !file.buffer) {
    return { valid: false, error: 'No image file provided' };
  }
  const mime = String(file.mimetype || '').toLowerCase();
  const allowedExts = ALLOWED_IMAGE_TYPES.get(mime);
  if (!allowedExts) {
    return { valid: false, error: 'Only JPEG, PNG, WebP, and GIF images are allowed' };
  }
  const ext = path.extname(String(file.originalname || '')).toLowerCase();
  if (ext && !allowedExts.includes(ext)) {
    return { valid: false, error: 'File extension does not match image type' };
  }
  const detected = detectImageTypeFromBuffer(file.buffer);
  if (!detected || detected !== mime) {
    return { valid: false, error: 'Invalid or corrupted image file' };
  }
  return { valid: true, mime: detected };
}

async function ensureUniqueSlug(PostModel, rawSlug, excludeId = null) {
  const base = toSlug(rawSlug) || `post-${Date.now()}`;
  let candidate = base;
  let counter = 2;
  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await PostModel.exists(query);
    if (!exists) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

module.exports = {
  toSlug,
  estimateReadingTime,
  sanitizeMarkdown,
  isSafeUrl,
  normalizeTags,
  escapeRegex,
  escapeXml,
  validateImageFile,
  detectImageTypeFromBuffer,
  ensureUniqueSlug,
};

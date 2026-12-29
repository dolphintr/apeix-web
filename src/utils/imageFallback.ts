/**
 * Produces a crisp SVG data-URI fallback image so no card or slide
 * ever renders a broken image frame, even with invalid external URLs.
 */
export function createSvgFallback(title: string, subtitle = 'apeix.com.tr'): string {
  const safeTitle = escapeXml(title || 'Apeix Projesi');
  const safeSub = escapeXml(subtitle);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="60%" stop-color="#1e293b"/>
          <stop offset="100%" stop-color="#2c1810"/>
        </linearGradient>
        <radialGradient id="glow" cx="85%" cy="18%" r="48%">
          <stop offset="0%" stop-color="#f97316" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#f97316" stop-opacity="0"/>
        </radialGradient>
        <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
        </pattern>
      </defs>
      <rect width="1200" height="675" fill="url(#bg)"/>
      <rect width="1200" height="675" fill="url(#grid)"/>
      <rect width="1200" height="675" fill="url(#glow)"/>
      <rect x="64" y="64" width="60" height="60" rx="14" fill="#f97316"/>
      <text x="94" y="106" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="32" font-weight="800">A</text>
      <text x="64" y="340" fill="#fb923c" font-family="JetBrains Mono, monospace" font-size="22" font-weight="500">${safeSub}</text>
      <text x="64" y="405" fill="#f8fafc" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="52" font-weight="700">${safeTitle}</text>
      <rect x="64" y="445" width="120" height="4" rx="2" fill="#f97316"/>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .slice(0, 48);
}

/**
 * Reads a user-selected image File and compresses/resizes it via Canvas
 * so base64 data URLs stay well inside localStorage quota limits.
 */
export function compressImageFile(
  file: File,
  maxWidth = 1280,
  maxHeight = 720,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Lütfen geçerli bir görsel dosyası (PNG, JPG, WebP) seçin.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Dosya okunamadı.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Görsel yüklenemedi.'));
      img.onload = () => {
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        try {
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        } catch {
          resolve(reader.result as string);
        }
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function formatTurkishDate(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleaned = phoneDigits.replace(/\D/g, '');
  const normalized = cleaned.startsWith('0') ? `90${cleaned.slice(1)}` : cleaned;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

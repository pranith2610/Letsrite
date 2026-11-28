/**
 * Format a YYYY-MM-DD or ISO string into official letter format:
 * e.g., '01 October 2026' or '24 October 2026'
 */
export function formatDateToFormal(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const date = new Date(year, month, day);
      if (!isNaN(date.getTime())) {
        const dayStr = String(day).padStart(2, '0');
        const monthStr = date.toLocaleString('en-US', { month: 'long' });
        return `${dayStr} ${monthStr} ${year}`;
      }
    }
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const dayStr = String(d.getDate()).padStart(2, '0');
      const monthStr = d.toLocaleString('en-US', { month: 'long' });
      return `${dayStr} ${monthStr} ${d.getFullYear()}`;
    }
  } catch {
    // fallback
  }
  return dateStr;
}

/**
 * Clean & sanitize filename for PDF download
 * Pattern: Letter_[SenderName]_[Date].pdf
 */
export function getSafePdfFilename(fromName: string, dateStr: string): string {
  const cleanName = (fromName || 'Document')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 30);
  
  const cleanDate = (dateStr || new Date().toISOString().split('T')[0])
    .replace(/[^0-9-]/g, '')
    .replace(/-/g, '_');

  return `Letter_${cleanName}_${cleanDate}.pdf`;
}

/**
 * Text statistics: words, characters, paragraphs, estimated pages
 */
export interface ContentStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  paragraphs: number;
  estimatedPages: number;
  fitsSinglePage: boolean;
}

export function getContentStats(content: string): ContentStats {
  if (!content || !content.trim()) {
    return {
      words: 0,
      characters: 0,
      charactersNoSpaces: 0,
      paragraphs: 0,
      estimatedPages: 1,
      fitsSinglePage: true,
    };
  }

  const trimmed = content.trim();
  const words = trimmed.split(/\s+/).filter(Boolean).length;
  const characters = content.length;
  const charactersNoSpaces = content.replace(/\s/g, '').length;
  const paragraphs = content
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean).length;

  // An average A4 page with header, sender, recipient, subject, and sign-off
  // fits roughly 220-280 words comfortably.
  const estimatedPages = Math.max(1, Math.ceil(words / 240));
  const fitsSinglePage = words <= 250;

  return {
    words,
    characters,
    charactersNoSpaces,
    paragraphs,
    estimatedPages,
    fitsSinglePage,
  };
}

/**
 * Splits text into paragraphs, preserving line structures
 */
export function splitParagraphs(content: string): string[] {
  if (!content) return [];
  return content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

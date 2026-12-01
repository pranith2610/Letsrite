import jsPDF from 'jspdf';
import { AppSettings, LetterData } from '@/types/letter';
import {
  INSTITUTION_AFFILIATION,
  INSTITUTION_LOCATION,
  INSTITUTION_NAME,
} from '@/constants/defaults';
import { formatDateToFormal, getSafePdfFilename, splitParagraphs } from './formatters';

export interface GeneratePdfOptions {
  data: LetterData;
  settings?: AppSettings;
  includeCollegeHeader?: boolean;
  onProgress?: (stage: string) => void;
}

/**
 * Loads an image URL and returns a clean PNG base64 DataURL for jsPDF embedding.
 */
async function loadImageAsDataUrl(src: string): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  try {
    return await new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || 200;
          canvas.height = img.naturalHeight || 200;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(null);
            return;
          }
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL('image/png'));
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  } catch {
    return null;
  }
}

/**
 * Triggers a reliable file download across Desktop browsers, Mobile Chrome, Android PWA, and iOS Safari.
 */
function triggerPdfBlobDownload(pdf: jsPDF, filename: string): void {
  const blob = pdf.output('blob');
  const blobUrl = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();

  // Keep blob URL alive long enough for mobile DownloadManager / WebAPK to finish reading
  setTimeout(() => {
    if (document.body.contains(link)) {
      document.body.removeChild(link);
    }
    URL.revokeObjectURL(blobUrl);
  }, 30000);
}

/**
 * Draws a single justified line of words within maxWidth.
 */
function drawJustifiedLine(
  pdf: jsPDF,
  line: string,
  x: number,
  y: number,
  maxWidth: number
): void {
  const words = line.trim().split(/\s+/);
  if (words.length <= 1) {
    pdf.text(line.trim(), x, y);
    return;
  }

  const totalTextWidth = words.reduce((acc, w) => acc + pdf.getTextWidth(w), 0);
  const totalSpaceWidth = maxWidth - totalTextWidth;
  // Avoid unnatural huge gaps on sparse lines
  const spacePerGap = totalSpaceWidth / (words.length - 1);
  if (spacePerGap > 6 || spacePerGap < 0.5) {
    pdf.text(line.trim(), x, y);
    return;
  }

  let cursorX = x;
  for (let i = 0; i < words.length; i++) {
    pdf.text(words[i], cursorX, y);
    cursorX += pdf.getTextWidth(words[i]) + spacePerGap;
  }
}

/**
 * Generates a crisp, true-vector A4 PDF matching the official letter preview.
 * Works reliably across mobile Chrome, PWAs, and desktop regardless of active UI tab.
 */
export async function generateLetterPdf({
  data,
  settings,
  includeCollegeHeader,
  onProgress,
}: GeneratePdfOptions): Promise<{ success: boolean; filename: string; error?: string }> {
  const filename = getSafePdfFilename(data.fromName, data.date);

  try {
    onProgress?.('Building A4 vector document...');

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pageWidth = 210;
    const pageHeight = 297;
    const margin =
      settings?.marginSize === 'compact'
        ? 10
        : settings?.marginSize === 'spacious'
        ? 18
        : 12.7;
    const contentWidth = pageWidth - margin * 2;
    const maxBottomY = pageHeight - margin;

    const fontName = settings?.fontFamily === 'sans' ? 'helvetica' : 'times';
    const baseFontSize = 11.5;
    const lineHeight =
      settings?.lineSpacing === 'compact'
        ? 5.0
        : settings?.lineSpacing === 'relaxed'
        ? 6.4
        : 5.7;

    let y = margin;

    const ensureSpace = (neededMm: number) => {
      if (y + neededMm > maxBottomY) {
        pdf.addPage('a4', 'portrait');
        y = margin;
      }
    };

    const showHeader = includeCollegeHeader ?? data.includeCollegeHeader ?? false;

    // 1. OPTIONAL COLLEGE HEADER BANNER
    if (showHeader) {
      onProgress?.('Embedding institutional header...');
      const logoDataUrl = await loadImageAsDataUrl('/vsb_logo.png');

      const headerStartY = y;
      const logoSize = 15;
      if (logoDataUrl) {
        pdf.addImage(logoDataUrl, 'PNG', margin + 2, headerStartY, logoSize, logoSize);
      }

      const textCenterX = logoDataUrl ? pageWidth / 2 + 6 : pageWidth / 2;

      pdf.setFont(fontName, 'bold');
      pdf.setFontSize(12.5);
      pdf.setTextColor(15, 41, 66);
      pdf.text(INSTITUTION_NAME, textCenterX, headerStartY + 5, { align: 'center' });

      pdf.setFont('helvetica', 'italic');
      pdf.setFontSize(8.2);
      pdf.setTextColor(51, 65, 85);
      pdf.text(INSTITUTION_AFFILIATION, textCenterX, headerStartY + 10.2, { align: 'center' });

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8.2);
      pdf.setTextColor(71, 85, 105);
      pdf.text(
        'NH-209, Pollachi Main Road, Ealur Pirivu, Eachanari Post, Coimbatore - 642109, Tamil Nadu',
        pageWidth / 2,
        headerStartY + 16.5,
        { align: 'center' }
      );

      y = headerStartY + 19.5;
      pdf.setDrawColor(15, 41, 66);
      pdf.setLineWidth(0.6);
      pdf.line(margin, y, pageWidth - margin, y);
      y += 1.0;
      pdf.setDrawColor(148, 163, 184);
      pdf.setLineWidth(0.2);
      pdf.line(margin, y, pageWidth - margin, y);
      y += 7;
    }

    pdf.setTextColor(15, 23, 42);

    // 2. PLACE & DATE
    const placeVal = (data.place || 'Coimbatore').trim();
    const formattedDate = formatDateToFormal(data.date) || '01 October 2026';

    pdf.setFontSize(baseFontSize);
    pdf.setFont(fontName, 'bold');
    pdf.text('Place:', margin, y);
    const placeLabelW = pdf.getTextWidth('Place: ');
    pdf.setFont(fontName, 'normal');
    pdf.text(placeVal, margin + placeLabelW, y);
    y += 5.3;

    pdf.setFont(fontName, 'bold');
    pdf.text('Date:', margin, y);
    const dateLabelW = pdf.getTextWidth('Date: ');
    pdf.setFont(fontName, 'normal');
    pdf.text(formattedDate, margin + dateLabelW, y);
    y += 8.5;

    // 3. FROM SECTION
    ensureSpace(26);
    pdf.setFont(fontName, 'bold');
    pdf.setFontSize(10.5);
    pdf.text('FROM', margin, y);
    y += 5.2;

    pdf.setFontSize(baseFontSize);
    pdf.setFont(fontName, 'bold');
    const fromName = (data.fromName || 'SENDER NAME').trim().toUpperCase();
    pdf.text(fromName, margin, y);
    y += 5.0;

    pdf.setFont(fontName, 'normal');
    if (data.fromDesignation && data.fromDesignation.trim()) {
      const desLines = pdf.splitTextToSize(data.fromDesignation.trim(), contentWidth);
      for (const l of desLines) {
        ensureSpace(5);
        pdf.text(l, margin, y);
        y += 4.8;
      }
    }
    if (data.fromDepartment && data.fromDepartment.trim()) {
      const deptLines = pdf.splitTextToSize(data.fromDepartment.trim(), contentWidth);
      for (const l of deptLines) {
        ensureSpace(5);
        pdf.text(l, margin, y);
        y += 4.8;
      }
    }
    const fromInst = (data.fromInstitution || `${INSTITUTION_NAME}\n${INSTITUTION_LOCATION}`).trim();
    for (const rawLine of fromInst.split('\n')) {
      if (!rawLine.trim()) continue;
      const wrapped = pdf.splitTextToSize(rawLine.trim(), contentWidth);
      for (const l of wrapped) {
        ensureSpace(5);
        pdf.text(l, margin, y);
        y += 4.8;
      }
    }
    y += 4.5;

    // 4. TO SECTION
    ensureSpace(24);
    pdf.setFont(fontName, 'bold');
    pdf.setFontSize(10.5);
    pdf.text('TO', margin, y);
    y += 5.2;

    pdf.setFontSize(baseFontSize);
    pdf.setFont(fontName, 'bold');
    const toName = (data.toName || 'THE PRINCIPAL').trim().toUpperCase();
    pdf.text(toName, margin, y);
    y += 5.0;

    pdf.setFont(fontName, 'normal');
    if (data.toDesignation && data.toDesignation.trim()) {
      const toDesLines = pdf.splitTextToSize(data.toDesignation.trim(), contentWidth);
      for (const l of toDesLines) {
        ensureSpace(5);
        pdf.text(l, margin, y);
        y += 4.8;
      }
    }
    const toInst = (data.toInstitution || INSTITUTION_NAME).trim().toUpperCase();
    for (const l of pdf.splitTextToSize(toInst, contentWidth)) {
      ensureSpace(5);
      pdf.text(l, margin, y);
      y += 4.8;
    }
    const toAddr = (data.toAddressLine || INSTITUTION_LOCATION).trim().toUpperCase();
    for (const l of pdf.splitTextToSize(toAddr, contentWidth)) {
      ensureSpace(5);
      pdf.text(l, margin, y);
      y += 4.8;
    }
    y += 5.0;

    // 5. SALUTATION
    ensureSpace(8);
    const activeSalutation =
      data.salutation === 'Custom'
        ? data.customSalutation || 'Respected Sir/Madam,'
        : data.salutation || 'Respected Sir,';
    pdf.setFont(fontName, 'bold');
    pdf.setFontSize(baseFontSize);
    pdf.text(activeSalutation, margin, y);
    y += 7.0;

    // 6. SUBJECT
    if (data.subject && data.subject.trim()) {
      let subjectBody = data.subject.trim();
      const lower = subjectBody.toLowerCase();
      if (
        !lower.endsWith('– reg.') &&
        !lower.endsWith('- reg.') &&
        !lower.endsWith('regarding') &&
        !lower.endsWith('reg.')
      ) {
        subjectBody = `${subjectBody} – Reg.`;
      }

      const subIndent = 7;
      const subText = `Sub: ${subjectBody}`;
      pdf.setFont(fontName, 'bold');
      pdf.setFontSize(baseFontSize);
      const subLines: string[] = pdf.splitTextToSize(subText, contentWidth - subIndent);

      ensureSpace(subLines.length * 5.3 + 4);
      pdf.setDrawColor(15, 23, 42);
      pdf.setLineWidth(0.25);

      for (const line of subLines) {
        pdf.text(line, margin + subIndent, y);
        const w = pdf.getTextWidth(line);
        pdf.line(margin + subIndent, y + 0.9, margin + subIndent + w, y + 0.9);
        y += 5.3;
      }
      y += 4.0;
    }

    // 7. BODY PARAGRAPHS (with first-line indent + justified wrapping)
    pdf.setFont(fontName, 'normal');
    pdf.setFontSize(baseFontSize);

    const paragraphs = splitParagraphs(data.content);
    const paraIndent = 10;

    for (const para of paragraphs) {
      const normalized = para.replace(/\s+/g, ' ').trim();
      if (!normalized) continue;

      // Wrap first line within (contentWidth - paraIndent), then wrap remaining text within contentWidth
      const firstPass: string[] = pdf.splitTextToSize(normalized, contentWidth - paraIndent);
      const firstLine = firstPass[0] || '';
      const remainderText = normalized.startsWith(firstLine)
        ? normalized.slice(firstLine.length).trim()
        : firstPass.slice(1).join(' ').trim();
      const restLines: string[] = remainderText
        ? pdf.splitTextToSize(remainderText, contentWidth)
        : [];

      const allLines = [
        { text: firstLine, isFirst: true },
        ...restLines.map((t) => ({ text: t, isFirst: false })),
      ];

      for (let idx = 0; idx < allLines.length; idx++) {
        ensureSpace(lineHeight + 1);
        const item = allLines[idx];
        const isLastLineOfPara = idx === allLines.length - 1;
        const startX = item.isFirst ? margin + paraIndent : margin;
        const availW = item.isFirst ? contentWidth - paraIndent : contentWidth;

        if (!isLastLineOfPara) {
          drawJustifiedLine(pdf, item.text, startX, y, availW);
        } else {
          pdf.text(item.text.trim(), startX, y);
        }
        y += lineHeight;
      }

      y += 3.5; // Paragraph gap
    }

    // 8. THANKING YOU (Centered)
    ensureSpace(32);
    y += 4;
    pdf.setFont(fontName, 'bold');
    pdf.setFontSize(12.5);
    pdf.text('Thanking you,', pageWidth / 2, y, { align: 'center' });
    y += 10;

    // 9. CLOSING & SIGNATORY (Right-aligned)
    const rightX = pageWidth - margin;
    pdf.setFontSize(baseFontSize);
    pdf.setFont(fontName, 'bold');
    pdf.text((data.closing || 'Yours faithfully,').trim(), rightX, y, { align: 'right' });
    y += 7;

    const signatoryName = (data.signatoryName || data.fromName || '').trim().toUpperCase();
    if (signatoryName) {
      pdf.setFont(fontName, 'bold');
      pdf.text(signatoryName, rightX, y, { align: 'right' });
      y += 5;
    }

    if (data.signatoryDesignation && data.signatoryDesignation.trim()) {
      pdf.setFont(fontName, 'normal');
      pdf.setFontSize(10.5);
      for (const rawLine of data.signatoryDesignation.trim().split('\n')) {
        if (!rawLine.trim()) continue;
        ensureSpace(5);
        pdf.text(rawLine.trim(), rightX, y, { align: 'right' });
        y += 4.5;
      }
    }

    // 10. OPTIONAL HOD SIGN-OFF
    if (data.includeHodForward) {
      ensureSpace(22);
      y += 6;
      pdf.setDrawColor(203, 213, 225);
      pdf.setLineWidth(0.3);
      pdf.line(margin, y, pageWidth - margin, y);
      y += 8;

      pdf.setFont(fontName, 'bold');
      pdf.setFontSize(baseFontSize);
      pdf.text((data.hodName || 'Dr. Head of the Department').trim(), margin, y);
      y += 4.8;

      pdf.setFont(fontName, 'normal');
      pdf.setFontSize(10);
      pdf.setTextColor(51, 65, 85);
      pdf.text((data.hodDesignation || 'Head of Department / CSE').trim(), margin, y);
    }

    onProgress?.('Downloading PDF...');
    triggerPdfBlobDownload(pdf, filename);

    return { success: true, filename };
  } catch (err) {
    console.error('PDF Generation Error:', err);
    return {
      success: false,
      filename,
      error:
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while generating PDF.',
    };
  }
}

/**
 * Triggers clean browser print after ensuring any active mobile keyboard closes.
 */
export function triggerPrintLetter(): void {
  if (typeof window !== 'undefined') {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setTimeout(() => {
      window.print();
    }, 60);
  }
}

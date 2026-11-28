import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { getSafePdfFilename } from './formatters';

export interface GeneratePdfOptions {
  elementId: string;
  fromName: string;
  date: string;
  onProgress?: (stage: string) => void;
}

export async function generateLetterPdf({
  elementId,
  fromName,
  date,
  onProgress,
}: GeneratePdfOptions): Promise<{ success: boolean; filename: string; error?: string }> {
  const filename = getSafePdfFilename(fromName, date);

  try {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error(`Element #${elementId} not found in the DOM.`);
    }

    onProgress?.('Preparing document for capture...');

    // Save previous transform/scroll states if any
    const originalShadow = element.style.boxShadow;
    element.style.boxShadow = 'none';

    onProgress?.('Rendering high-resolution vector image...');

    // Render with 2x device pixel ratio for crystal clear printing text
    const canvas = await (html2canvas as any)(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,
      onclone: (clonedDoc: Document) => {
        // Ensure cloned element has no shadow or interactive guides
        const clonedElement = clonedDoc.getElementById(elementId);
        if (clonedElement) {
          clonedElement.style.boxShadow = 'none';
          clonedElement.style.border = 'none';
          // Hide any margin guides inside letter
          const guides = clonedElement.querySelectorAll('.print-guide-marker');
          guides.forEach((g: Element) => {
            (g as HTMLElement).style.display = 'none';
          });
        }
      },
    });

    // Restore styling
    element.style.boxShadow = originalShadow;

    onProgress?.('Building A4 PDF layout...');

    // Standard A4 dimensions in mm
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pdfWidth = 210;
    const pdfHeight = 297;

    const imgData = canvas.toDataURL('image/jpeg', 0.98);

    // Calculate image dimensions relative to A4 width
    const imgProps = pdf.getImageProperties(imgData);
    const canvasWidth = imgProps.width;
    const canvasHeight = imgProps.height;

    // Render full-width with matching aspect ratio
    const renderedHeight = (canvasHeight * pdfWidth) / canvasWidth;

    if (renderedHeight <= pdfHeight) {
      // Fits on a single page perfectly
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, renderedHeight);
    } else {
      // Multi-page handling: Slice canvas per A4 page height
      let heightLeft = renderedHeight;
      let position = 0;

      // Page 1
      pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, renderedHeight);
      heightLeft -= pdfHeight;

      // Subsequent pages
      while (heightLeft > 0) {
        position -= pdfHeight;
        pdf.addPage('a4', 'portrait');
        pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, renderedHeight);
        heightLeft -= pdfHeight;
      }
    }

    onProgress?.('Saving PDF...');
    pdf.save(filename);

    return { success: true, filename };
  } catch (err) {
    console.error('PDF Generation Error:', err);
    return {
      success: false,
      filename,
      error: err instanceof Error ? err.message : 'An unexpected error occurred while generating PDF.',
    };
  }
}

/**
 * Triggers clean browser print
 */
export function triggerPrintLetter(): void {
  if (typeof window !== 'undefined') {
    window.print();
  }
}

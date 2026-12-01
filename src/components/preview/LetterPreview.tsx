'use client';

import React, { useState } from 'react';
import { LetterData, AppSettings } from '@/types/letter';
import { formatDateToFormal, splitParagraphs } from '@/utils/formatters';
import { 
  ZoomIn, 
  ZoomOut, 
  Printer, 
  Download, 
  Copy, 
  Check, 
  Sliders,
  Loader2,
} from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import { triggerPrintLetter } from '@/utils/pdfGenerator';

interface LetterPreviewProps {
  data: LetterData;
  settings?: AppSettings;
  onDownloadPdf?: () => void;
  isDownloadingPdf?: boolean;
  onToggleHeader?: (enabled: boolean) => void;
}

export function LetterPreview({
  data,
  settings,
  onDownloadPdf,
  isDownloadingPdf = false,
  onToggleHeader,
}: LetterPreviewProps) {
  const { showToast } = useToast();
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [showGuides, setShowGuides] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [localLetterheadMode, setLocalLetterheadMode] = useState<boolean>(data.includeCollegeHeader ?? false);
  const [sheetHeight, setSheetHeight] = useState<number>(1123);
  const sheetRef = React.useRef<HTMLDivElement | null>(null);

  const letterheadMode = data.includeCollegeHeader ?? localLetterheadMode;

  const handleToggleHeader = () => {
    const next = !letterheadMode;
    setLocalLetterheadMode(next);
    onToggleHeader?.(next);
  };

  // Auto-fit zoom on small mobile screens on mount
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const screenWidth = window.innerWidth;
      if (screenWidth < 640) {
        const frame = requestAnimationFrame(() => {
          // Fits 794px A4 sheet cleanly within mobile screen width
          const autoZoom = Math.min(100, Math.max(38, Math.floor(((screenWidth - 24) / 794) * 100)));
          setZoomLevel(autoZoom);
        });
        return () => cancelAnimationFrame(frame);
      }
    }
  }, []);

  // Track exact A4 sheet height so zoomed mobile preview has zero dead scroll space
  React.useEffect(() => {
    const el = sheetRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const updateHeight = () => {
      if (el.offsetHeight > 0) {
        setSheetHeight(el.offsetHeight);
      }
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const formattedDate = formatDateToFormal(data.date);
  const paragraphs = splitParagraphs(data.content);

  // Active salutation
  const activeSalutation =
    data.salutation === 'Custom'
      ? data.customSalutation || 'Respected Sir/Madam,'
      : data.salutation || 'Respected Sir,';

  // Font family class
  const fontClass =
    settings?.fontFamily === 'georgia'
      ? 'font-formal-georgia'
      : settings?.fontFamily === 'sans'
      ? 'font-formal-sans'
      : 'font-formal-times';

  const handleCopyText = async () => {
    try {
      const fullText = `
Place: ${data.place || 'Coimbatore'}
Date: ${formattedDate}

FROM
${data.fromName ? data.fromName.trim() : '[SENDER NAME]'}
${data.fromDesignation ? data.fromDesignation.trim() + '\n' : ''}${data.fromDepartment ? data.fromDepartment.trim() + '\n' : ''}${data.fromInstitution || 'VSB COLLEGE OF ENGINEERING TECHNICAL CAMPUS\nCOIMBATORE - 642109'}

TO
${data.toName || 'THE PRINCIPAL'}
${data.toDesignation ? data.toDesignation.trim() + '\n' : ''}${data.toInstitution || 'VSB COLLEGE OF ENGINEERING TECHNICAL CAMPUS'}
${data.toAddressLine || 'COIMBATORE - 642109'}

${activeSalutation}

${data.subject ? `Sub: ${data.subject.trim()}\n` : ''}
${data.content || ''}

Thanking you,

${data.closing || 'Yours faithfully,'}
${data.signatoryName || data.fromName || '[NAME]'}
      `.trim();

      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      showToast('Letter text copied to clipboard', undefined, 'success', 2500);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Failed to copy text', 'Please check browser permissions.', 'error');
    }
  };

  const handleZoom = (delta: number) => {
    setZoomLevel((prev) => Math.min(150, Math.max(35, prev + delta)));
  };

  const scale = zoomLevel / 100;

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-200/70 overflow-hidden relative preview-wrapper">
      {/* Floating Canvas HUD / Action Toolbar */}
      <div className="h-12 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-3 sm:px-4 flex items-center justify-between z-10 shrink-0 no-print">
        {/* Left: View Mode Indicator & Letterhead switch */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleHeader}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
              letterheadMode
                ? 'bg-blue-50 border-blue-200 text-blue-700 font-semibold'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span>Header</span>
            <span className={`text-[10px] px-1 py-0.2 rounded font-mono ${letterheadMode ? 'bg-blue-200 text-blue-800' : 'bg-slate-100 text-slate-500'}`}>
              {letterheadMode ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>

        {/* Center / Right: Zoom & Utilities */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Zoom controls */}
          <div className="flex items-center bg-slate-100 border border-slate-200/80 rounded-lg p-0.5">
            <button
              onClick={() => handleZoom(-15)}
              className="p-1 text-slate-600 hover:text-slate-900 rounded hover:bg-white transition-colors"
              title="Zoom out"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono font-medium text-slate-700 px-1.5 min-w-[40px] text-center">
              {zoomLevel}%
            </span>
            <button
              onClick={() => handleZoom(15)}
              className="p-1 text-slate-600 hover:text-slate-900 rounded hover:bg-white transition-colors"
              title="Zoom in"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoomLevel(100)}
              className="px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 hover:text-slate-900 rounded hover:bg-white transition-colors border-l border-slate-200"
              title="Reset to 100%"
            >
              100%
            </button>
          </div>

          {/* Toggle Margins Guideline */}
          <button
            type="button"
            onClick={() => setShowGuides(!showGuides)}
            className={`hidden md:inline-flex items-center gap-1 p-1.5 rounded-lg border text-xs transition-colors ${
              showGuides
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
            title="Toggle Word Narrow (0.5in / 12.7mm) print margin guidelines"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="text-[11px] hidden lg:inline">Narrow Margins</span>
          </button>

          {/* Copy Text */}
          <button
            type="button"
            onClick={handleCopyText}
            className="inline-flex items-center gap-1 p-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
            title="Copy plain formatted text"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline text-emerald-700 font-semibold">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden sm:inline">Copy Text</span>
              </>
            )}
          </button>

          {/* Quick Print Button */}
          <button
            type="button"
            onClick={triggerPrintLetter}
            className="inline-flex items-center gap-1 p-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
            title="Print Letter"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden sm:inline">Print</span>
          </button>

          {/* Download PDF button */}
          {onDownloadPdf && (
            <button
              type="button"
              onClick={onDownloadPdf}
              disabled={isDownloadingPdf}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#0f2942] hover:bg-[#1e3a8a] text-white text-xs font-semibold transition-colors shadow-2xs disabled:opacity-60"
              title="Download PDF"
            >
              {isDownloadingPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-300" />
              ) : (
                <Download className="w-3.5 h-3.5 text-amber-300" />
              )}
              <span className="hidden sm:inline">{isDownloadingPdf ? 'Saving...' : 'PDF'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Scrollable Canvas Desk */}
      <div className="flex-1 overflow-auto p-3 sm:p-8 flex justify-center items-start preview-desk">
        <div
          style={{
            width: `${Math.round(794 * scale)}px`,
            height: `${Math.round(sheetHeight * scale)}px`,
          }}
          className="my-2 shrink-0 overflow-visible preview-scale-outer"
        >
          <div
            style={{
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
              transition: 'transform 0.15s ease-out',
              width: '794px',
            }}
            className="preview-scale-wrapper"
          >
            {/* A4 Sheet Container */}
            {/* Standard A4: 210mm x 297mm; Word Narrow Margins (0.5in / 12.7mm) */}
            <div
              ref={sheetRef}
              id="official-letter-sheet"
              className={`w-[794px] min-h-[1123px] bg-white paper-sheet-shadow text-black p-[12.7mm] relative ${fontClass} text-[15px] leading-[1.6] select-text transition-all duration-200`}
              style={{
                boxSizing: 'border-box',
              }}
            >
            {/* Visual Margin Guides (Dashed hairline guides visible only when toggled) */}
            {showGuides && (
              <div className="absolute inset-[12.7mm] border border-dashed border-blue-400/50 pointer-events-none print-guide-marker">
                <span className="absolute -top-4 left-0 text-[10px] text-blue-500 font-mono">
                  Word Narrow Margins (0.5in / 12.7mm)
                </span>
              </div>
            )}

            {/* OPTIONAL COLLEGE HEADER BANNER (if toggled on) */}
            {letterheadMode && (
              <div className="mb-6 pb-4 border-b-2 border-[#0f2942] text-center">
                <div className="flex items-center justify-center gap-4 mb-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/vsb_logo.png"
                    alt="VSB College Emblem"
                    className="w-16 h-16 object-contain shrink-0"
                  />
                  <div className="text-left sm:text-center">
                    <h1 className="text-[17px] font-bold tracking-wide uppercase text-[#0f2942] leading-tight">
                      VSB COLLEGE OF ENGINEERING TECHNICAL CAMPUS
                    </h1>
                    <p className="text-[11px] text-slate-700 italic font-sans font-medium mt-0.5">
                      (Approved by AICTE, New Delhi & Affiliated to Anna University, Chennai)
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-600 font-sans mt-1">
                  NH-209, Pollachi Main Road, Ealur Pirivu, Eachanari Post, Coimbatore - 642109, Tamil Nadu
                </p>
                <div className="h-0.5 w-full bg-[#0f2942] mt-2 mb-0.5" />
                <div className="h-px w-full bg-slate-400" />
              </div>
            )}

            {/* TOP LEFT CORNER: Place & Date */}
            <div className="mb-6 text-left space-y-0.5">
              <p className="text-slate-950 font-normal">
                <span className="font-semibold">Place:</span> {data.place || 'Coimbatore'}
              </p>
              <p className="text-slate-950 font-normal">
                <span className="font-semibold">Date:</span> {formattedDate || '01 October 2026'}
              </p>
            </div>

            {/* FROM SECTION */}
            <div className="mb-6">
              <p className="font-bold text-slate-950 uppercase tracking-wide text-[13px] mb-1">
                FROM
              </p>
              <div className="space-y-0.5 text-slate-950">
                <p className="font-bold uppercase tracking-tight">
                  {data.fromName ? data.fromName.trim() : 'PRANITH KUMAR P'}
                </p>
                {data.fromDesignation && (
                  <p className="font-normal">{data.fromDesignation.trim()}</p>
                )}
                {data.fromDepartment && (
                  <p className="font-normal">{data.fromDepartment.trim()}</p>
                )}
                <div className="whitespace-pre-line font-normal text-slate-900">
                  {data.fromInstitution || 'VSB COLLEGE OF ENGINEERING TECHNICAL CAMPUS\nCOIMBATORE - 642109'}
                </div>
              </div>
            </div>

            {/* TO SECTION */}
            <div className="mb-6">
              <p className="font-bold text-slate-950 uppercase tracking-wide text-[13px] mb-1">
                TO
              </p>
              <div className="space-y-0.5 text-slate-950">
                <p className="font-bold uppercase tracking-tight">
                  {data.toName || 'THE PRINCIPAL'}
                </p>
                {data.toDesignation && (
                  <p className="font-normal">{data.toDesignation.trim()}</p>
                )}
                <p className="font-normal uppercase">
                  {data.toInstitution || 'VSB COLLEGE OF ENGINEERING TECHNICAL CAMPUS'}
                </p>
                <p className="font-normal uppercase">
                  {data.toAddressLine || 'COIMBATORE - 642109'}
                </p>
              </div>
            </div>

            {/* SALUTATION */}
            <div className="mb-4">
              <p className="font-semibold text-slate-950">{activeSalutation}</p>
            </div>

            {/* SUBJECT (Visually distinct in final letter) */}
            {data.subject && data.subject.trim() && (
              <div className="mb-6 pl-4">
                <p className="font-bold text-slate-950 text-[15px] underline underline-offset-3">
                  <span className="font-bold mr-1">Sub:</span>
                  <span>{data.subject.trim()}</span>
                  {!data.subject.trim().endsWith('– Reg.') &&
                   !data.subject.trim().endsWith('- Reg.') &&
                   !data.subject.trim().endsWith('regarding') &&
                   !data.subject.trim().endsWith('reg.') && (
                    <span className="font-semibold ml-1">– Reg.</span>
                  )}
                </p>
              </div>
            )}

            {/* MAIN LETTER CONTENT */}
            <div className="space-y-4 mb-4 text-slate-950 text-justify">
              {paragraphs.length > 0 ? (
                paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="leading-[1.7] indent-8 tracking-normal"
                    style={{ textIndent: '2rem' }}
                  >
                    {p}
                  </p>
                ))
              ) : (
                <div className="italic text-slate-400 py-8 text-center border border-dashed border-slate-300 rounded-lg bg-slate-50/50 print:hidden">
                  <p>Letter body content will appear here.</p>
                  <p className="text-xs mt-1">Type in the left editor panel to see your formatted letter in real-time.</p>
                </div>
              )}
            </div>

            {/* THANKING YOU (Centered horizontally across the page, a bit bigger) */}
            <div className="w-full text-center my-8">
              <p className="font-semibold text-slate-950 text-[17px] tracking-wide">
                Thanking you,
              </p>
            </div>

            {/* CLOSING & SIGNATORY SECTION (Right-most) */}
            <div className="mt-6 flex flex-col items-end text-right print-avoid-break">
              <p className="font-semibold text-slate-950 mb-1">
                {data.closing || 'Yours faithfully,'}
              </p>
              <p className="font-bold text-slate-950 uppercase tracking-tight">
                {data.signatoryName || data.fromName || 'PRANITH KUMAR P'}
              </p>
              {data.signatoryDesignation && data.signatoryDesignation.trim() && (
                <div className="whitespace-pre-line text-sm text-slate-800 mt-0.5">
                  {data.signatoryDesignation.trim()}
                </div>
              )}
            </div>

            {/* OPTIONAL HOD SIGN-OFF NOTE */}
            {data.includeHodForward && (
              <div className="mt-8 pt-4 border-t border-slate-300 flex justify-between items-end print-avoid-break">
                <div className="space-y-0.5 pt-4">
                  <p className="font-bold text-slate-950">
                    {data.hodName || 'Dr. Head of the Department'}
                  </p>
                  <p className="text-xs text-slate-700">
                    {data.hodDesignation || 'Head of Department / CSE'}
                  </p>
                </div>
              </div>
            )}
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import { 
  FileText, 
  Printer, 
  Download, 
  Save, 
  PlusCircle, 
  Menu, 
  Check, 
  Loader2,
  FileCheck2,
  Sparkles,
} from 'lucide-react';

interface HeaderProps {
  letterTitle?: string;
  onTitleChange?: (newTitle: string) => void;
  saveStatus?: 'saved' | 'saving' | 'unsaved';
  lastSavedText?: string;
  onSaveDraft?: () => void;
  onPrint?: () => void;
  onDownloadPdf?: () => void;
  onNewLetter?: () => void;
  isDownloadingPdf?: boolean;
  onToggleMobileMenu?: () => void;
  onOpenAiModal?: () => void;
}

export function Header({
  letterTitle = 'Untitled Letter',
  onTitleChange,
  saveStatus = 'saved',
  lastSavedText = 'Saved locally',
  onSaveDraft,
  onPrint,
  onDownloadPdf,
  onNewLetter,
  isDownloadingPdf = false,
  onToggleMobileMenu,
  onOpenAiModal,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 shadow-xs flex items-center justify-between px-4 sm:px-6 app-header">
      {/* Left: Brand & Mobile Menu */}
      <div className="flex items-center gap-3 md:gap-4">
        {onToggleMobileMenu && (
          <button
            onClick={onToggleMobileMenu}
            className="md:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <Link href="/" className="flex items-center gap-2.5 group">
          {/* Modern Minimal letsrite Logo */}
          <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-white shadow-xs group-hover:bg-slate-800 transition-colors">
            <FileText className="w-5 h-5 text-blue-400" />
          </div>
          <div className="hidden sm:block">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-900 text-sm tracking-tight leading-none">
                letsrite
              </span>
              <span className="text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/60 px-1.5 py-0.5 rounded">
                Official
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium leading-none mt-1">
              Document Generator
            </p>
          </div>
        </Link>

        {/* Vertical divider */}
        <div className="hidden md:block h-6 w-px bg-slate-200" />

        {/* Document Title input */}
        <div className="hidden lg:flex items-center gap-2">
          {onTitleChange ? (
            <input
              type="text"
              value={letterTitle}
              onChange={(e) => onTitleChange(e.target.value)}
              className="text-sm font-semibold text-slate-800 bg-transparent hover:bg-slate-100 focus:bg-white focus:ring-1 focus:ring-blue-600 px-2 py-1 rounded border border-transparent focus:border-slate-300 transition-all max-w-[260px] truncate"
              placeholder="Enter letter title..."
              title="Click to rename letter"
            />
          ) : (
            <span className="text-sm font-semibold text-slate-800 max-w-[260px] truncate">
              {letterTitle}
            </span>
          )}
        </div>
      </div>

      {/* Center: Auto-save status pill */}
      <div className="hidden sm:flex items-center">
        {saveStatus === 'saving' ? (
          <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-1 rounded-full font-medium">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Saving draft...</span>
          </div>
        ) : saveStatus === 'unsaved' ? (
          <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-full font-medium">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>Unsaved edits</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-full font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{lastSavedText}</span>
          </div>
        )}
      </div>

      {/* Right: Action Buttons */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {onOpenAiModal && (
          <button
            type="button"
            onClick={onOpenAiModal}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-xs transition-colors shrink-0"
            title="Generate official letter with AI"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Draft</span>
          </button>
        )}

        {onNewLetter && (
          <button
            type="button"
            onClick={onNewLetter}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs"
            title="Create a new blank letter"
          >
            <PlusCircle className="w-3.5 h-3.5 text-slate-500" />
            <span>New Letter</span>
          </button>
        )}

        {onSaveDraft && (
          <button
            type="button"
            onClick={onSaveDraft}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 active:bg-slate-100 transition-colors shadow-2xs shrink-0"
            title="Save as Draft"
          >
            <Save className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Save</span>
          </button>
        )}

        {onPrint && (
          <button
            type="button"
            onClick={onPrint}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 active:bg-slate-100 transition-colors shadow-2xs"
            title="Print Letter (Ctrl+P)"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span>Print</span>
          </button>
        )}

        {onDownloadPdf && (
          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isDownloadingPdf}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors shadow-xs shrink-0"
            title="Export as high-resolution PDF"
          >
            {isDownloadingPdf ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span className="hidden sm:inline">Exporting...</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>PDF</span>
              </>
            )}
          </button>
        )}
      </div>
    </header>
  );
}

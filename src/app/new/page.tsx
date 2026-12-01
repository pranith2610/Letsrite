'use client';

import React, { useState, useEffect, useCallback, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { LetterData, AppSettings } from '@/types/letter';
import { INITIAL_LETTER_DATA } from '@/constants/defaults';
import { OFFICIAL_TEMPLATES } from '@/constants/templates';
import { 
  getDraftById, 
  saveDraft, 
  saveAutoSaveDraft, 
  getAutoSaveDraft, 
  getSettings 
} from '@/utils/storage';
import { generateLetterPdf, triggerPrintLetter } from '@/utils/pdfGenerator';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { LetterForm } from '@/components/editor/LetterForm';
import { LetterPreview } from '@/components/preview/LetterPreview';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { AiLetterModal } from '@/components/editor/AiLetterModal';
import { useToast } from '@/context/ToastContext';
import { Edit3, Eye } from 'lucide-react';

function LetterEditorInner() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [letterData, setLetterData] = useState<LetterData>(INITIAL_LETTER_DATA);
  const [settings, setSettings] = useState<AppSettings | undefined>(undefined);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [lastSavedText, setLastSavedText] = useState<string>('Ready');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDownloadingPdf, setIsDownloadingPdf] = useState<boolean>(false);
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState<boolean>(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);

  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialMount = useRef<boolean>(true);

  // Initialize data from query params or localStorage
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const loadedSettings = getSettings();
      setSettings(loadedSettings);

      const templateId = searchParams.get('template');
      const draftId = searchParams.get('draft');

      if (draftId) {
        const draft = getDraftById(draftId);
        if (draft) {
          setLetterData(draft.data);
          setLastSavedText('Draft loaded');
          showToast('Draft Loaded', draft.title, 'info');
          return;
        }
      }

      if (templateId) {
        const tmpl = OFFICIAL_TEMPLATES.find((t) => t.id === templateId);
        if (tmpl) {
          setLetterData({
            ...INITIAL_LETTER_DATA,
            title: tmpl.title,
            subject: tmpl.subject,
            salutation: tmpl.salutation,
            content: tmpl.content,
            closing: tmpl.closing,
            signatoryDesignation: tmpl.defaultSignatoryDesignation,
            place: loadedSettings.defaultPlace || 'Coimbatore',
            fromInstitution: loadedSettings.defaultFromInstitution,
            toName: loadedSettings.defaultToName,
            toInstitution: loadedSettings.defaultToInstitution,
            toAddressLine: loadedSettings.defaultToAddressLine,
          });
          setLastSavedText('Template applied');
          showToast('Template Applied', tmpl.title, 'success');
          return;
        }
      }

      // Check autosave if starting blank
      const autoSaved = getAutoSaveDraft();
      if (autoSaved && autoSaved.letter && (autoSaved.letter.fromName || autoSaved.letter.content)) {
        setLetterData(autoSaved.letter);
        setLastSavedText('Auto-saved draft restored');
      } else {
        setLetterData({
          ...INITIAL_LETTER_DATA,
          place: loadedSettings.defaultPlace || 'Coimbatore',
          fromInstitution: loadedSettings.defaultFromInstitution,
          toName: loadedSettings.defaultToName,
          toInstitution: loadedSettings.defaultToInstitution,
          toAddressLine: loadedSettings.defaultToAddressLine,
          salutation: loadedSettings.defaultSalutation || 'Respected Sir,',
          closing: loadedSettings.defaultClosing || 'Yours faithfully,',
        });
        setLastSavedText('New letter ready');
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [searchParams, showToast]);

  // Real-time Auto-save with debounce
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    setSaveStatus('unsaved');

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(() => {
      setSaveStatus('saving');
      saveAutoSaveDraft(letterData);
      setTimeout(() => {
        setSaveStatus('saved');
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setLastSavedText(`Auto-saved at ${timeStr}`);
      }, 400);
    }, 1800);

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [letterData]);

  // Form field update handler
  const handleDataChange = useCallback((updated: Partial<LetterData>) => {
    setLetterData((prev) => ({
      ...prev,
      ...updated,
      updatedAt: new Date().toISOString(),
    }));

    // Clear field-specific error if rectified
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(updated).forEach((key) => {
        if (next[key]) delete next[key];
      });
      return next;
    });
  }, []);

  // Validation logic
  const validateForm = (): boolean => {
    const errs: Record<string, string> = {};

    if (!letterData.fromName || !letterData.fromName.trim()) {
      errs.fromName = 'Sender name is required';
    }
    if (!letterData.content || !letterData.content.trim()) {
      errs.content = 'Letter content is required';
    }
    if (!letterData.signatoryName || !letterData.signatoryName.trim()) {
      errs.signatoryName = 'Signatory name is required';
    }

    setErrors(errs);

    if (Object.keys(errs).length > 0) {
      showToast(
        'Please complete required fields',
        'From Name, Main Content, and Signatory Name must be filled before export.',
        'error',
        4000
      );
      // Switch to edit tab if currently previewing on mobile
      setMobileTab('edit');
      return false;
    }

    return true;
  };

  // Save as permanent Draft
  const handleSaveDraft = () => {
    const draft = saveDraft(letterData);
    if (draft) {
      setLetterData((prev) => ({ ...prev, id: draft.id }));
      setSaveStatus('saved');
      setLastSavedText('Saved to drafts');
      showToast('Draft Saved', `Saved as "${draft.title}"`, 'success');
    } else {
      showToast('Save Failed', 'Could not save draft to local storage.', 'error');
    }
  };

  // Reset to clean template
  const handleConfirmReset = () => {
    const freshDefaults = getSettings();
    setLetterData({
      ...INITIAL_LETTER_DATA,
      place: freshDefaults.defaultPlace,
      fromInstitution: freshDefaults.defaultFromInstitution,
      toName: freshDefaults.defaultToName,
      toInstitution: freshDefaults.defaultToInstitution,
      toAddressLine: freshDefaults.defaultToAddressLine,
    });
    setErrors({});
    setIsResetModalOpen(false);
    showToast('Letter Reset', 'Form cleared back to institutional defaults.', 'info');
  };

  // PDF Export
  const handleDownloadPdf = async () => {
    if (!validateForm()) return;

    setIsDownloadingPdf(true);
    showToast('Generating PDF', 'Preparing A4 document...', 'info', 2000);

    const result = await generateLetterPdf({
      data: letterData,
      settings,
      includeCollegeHeader: letterData.includeCollegeHeader,
    });

    setIsDownloadingPdf(false);

    if (result.success) {
      showToast('PDF Downloaded', `Saved as ${result.filename}`, 'success', 3500);
    } else {
      showToast(
        'PDF Export Failed',
        result.error || 'Opening print dialog instead.',
        'error',
        4000
      );
      triggerPrintLetter();
    }
  };

  // Print Letter
  const handlePrint = () => {
    triggerPrintLetter();
  };

  // Apply AI-generated fields into current letter
  const handleApplyAiGenerated = (generated: {
    title?: string;
    subject?: string;
    salutation?: string;
    content?: string;
    closing?: string;
    suggestedDesignation?: string;
  }) => {
    setLetterData((prev) => ({
      ...prev,
      title: generated.title || prev.title,
      subject: generated.subject || prev.subject,
      salutation: generated.salutation || prev.salutation,
      content: generated.content || prev.content,
      closing: generated.closing || prev.closing,
      fromDesignation: generated.suggestedDesignation || prev.fromDesignation,
      signatoryName: prev.signatoryName || prev.fromName,
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 print-root">
      {/* App Header */}
      <Header
        letterTitle={letterData.title}
        onTitleChange={(title) => handleDataChange({ title })}
        saveStatus={saveStatus}
        lastSavedText={lastSavedText}
        onSaveDraft={handleSaveDraft}
        onPrint={handlePrint}
        onDownloadPdf={handleDownloadPdf}
        onNewLetter={() => setIsResetModalOpen(true)}
        isDownloadingPdf={isDownloadingPdf}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        onOpenAiModal={() => setIsAiModalOpen(true)}
      />

      {/* Main Body Shell */}
      <div className="flex-1 flex overflow-hidden print-body">
        {/* Sidebar */}
        <Sidebar
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        {/* Workspace Area */}
        <main className="flex-1 flex flex-col overflow-hidden print-main">
          {/* Mobile Tab Switcher */}
          <div className="md:hidden flex border-b border-slate-200 bg-white shrink-0 no-print">
            <button
              onClick={() => setMobileTab('edit')}
              className={`flex-1 py-3 text-xs font-bold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                mobileTab === 'edit'
                  ? 'border-[#0f2942] text-[#0f2942] bg-blue-50/50'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Details</span>
            </button>
            <button
              onClick={() => setMobileTab('preview')}
              className={`flex-1 py-3 text-xs font-bold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                mobileTab === 'preview'
                  ? 'border-[#0f2942] text-[#0f2942] bg-blue-50/50'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Live A4 Preview</span>
            </button>
          </div>

          {/* Split Screen Container (Side-by-Side on Desktop) */}
          <div className="flex-1 flex overflow-hidden print-split">
            {/* Left Panel: Letter Form */}
            <div
              className={`w-full md:w-[48%] lg:w-[45%] xl:w-[42%] flex flex-col overflow-hidden no-print ${
                mobileTab === 'preview' ? 'hidden md:flex' : 'flex'
              }`}
            >
              <LetterForm
                data={letterData}
                onChange={handleDataChange}
                settings={settings}
                errors={errors}
                onSaveDraft={handleSaveDraft}
                onReset={() => setIsResetModalOpen(true)}
                onDownloadPdf={handleDownloadPdf}
                onPrint={handlePrint}
                isDownloadingPdf={isDownloadingPdf}
                onOpenAiModal={() => setIsAiModalOpen(true)}
              />
            </div>

            {/* Right Panel: Live A4 Document Preview */}
            <div
              className={`w-full md:flex-1 flex flex-col overflow-hidden preview-panel-container ${
                mobileTab === 'edit' ? 'hidden md:flex' : 'flex'
              }`}
            >
              <LetterPreview
                data={letterData}
                settings={settings}
                onDownloadPdf={handleDownloadPdf}
                isDownloadingPdf={isDownloadingPdf}
                onToggleHeader={(enabled) => handleDataChange({ includeCollegeHeader: enabled })}
              />
            </div>
          </div>
        </main>
      </div>

      {/* Reset Confirmation Modal */}
      <ConfirmModal
        isOpen={isResetModalOpen}
        title="Start New Letter"
        message="Starting a new letter will clear the current letter fields. Any unsaved edits will be replaced. Make sure to save your draft first if you wish to keep it."
        confirmLabel="Clear & Start New"
        cancelLabel="Keep Current Letter"
        variant="warning"
        onConfirm={handleConfirmReset}
        onCancel={() => setIsResetModalOpen(false)}
      />

      {/* AI Letter Drafter Modal */}
      <AiLetterModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onApplyGenerated={handleApplyAiGenerated}
        currentSenderName={letterData.fromName}
        currentSenderDesignation={letterData.fromDesignation}
      />
    </div>
  );
}

export default function NewLetterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-xs text-slate-500">Loading Letter Workspace...</div>}>
      <LetterEditorInner />
    </Suspense>
  );
}

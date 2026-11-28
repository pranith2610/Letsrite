'use client';

import React, { useState } from 'react';
import { LetterData, AppSettings } from '@/types/letter';
import { 
  SALUTATION_OPTIONS, 
  CLOSING_OPTIONS, 
  INSTITUTION_NAME, 
  INSTITUTION_LOCATION 
} from '@/constants/defaults';
import { getContentStats } from '@/utils/formatters';
import { 
  Calendar, 
  MapPin, 
  User, 
  Building2, 
  Mail, 
  AlignLeft, 
  PenTool, 
  Lock, 
  Unlock, 
  Sparkles, 
  RotateCcw, 
  Save, 
  Download, 
  Printer, 
  Copy, 
  AlertCircle,
  CheckCircle2,
  FileCheck2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface LetterFormProps {
  data: LetterData;
  onChange: (updated: Partial<LetterData>) => void;
  settings?: AppSettings;
  errors?: Record<string, string>;
  onSaveDraft?: () => void;
  onReset?: () => void;
  onDownloadPdf?: () => void;
  onPrint?: () => void;
  isDownloadingPdf?: boolean;
  onOpenAiModal?: () => void;
}

export function LetterForm({
  data,
  onChange,
  settings,
  errors = {},
  onSaveDraft,
  onReset,
  onDownloadPdf,
  onPrint,
  isDownloadingPdf = false,
  onOpenAiModal,
}: LetterFormProps) {
  const [recipientUnlocked, setRecipientUnlocked] = useState(false);
  const [fromInstUnlocked, setFromInstUnlocked] = useState(false);

  // Collapsible sections state
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    meta: true,
    sender: true,
    recipient: true,
    subject: true,
    content: true,
    signature: true,
  });

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const stats = getContentStats(data.content);

  const quickSubjects = [
    'Permission to Conduct Technical Symposium',
    'Application for On-Duty (OD) Permission',
    'Requisition for College Auditorium & Computing Labs',
    'Permission to Organize Industrial Visit',
    'Departmental Budget & Consumables Approval',
  ];

  const handleCopySenderToSignatory = () => {
    onChange({
      signatoryName: data.fromName,
      signatoryDesignation: [data.fromDesignation, data.fromDepartment].filter(Boolean).join('\n') || data.fromDesignation,
    });
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/70 border-r border-slate-200/80 editor-panel">
      {/* AI QUICK DRAFT BANNER */}
      {onOpenAiModal && (
        <div className="p-3.5 bg-slate-900 text-white rounded-xl shadow-xs flex items-center justify-between gap-3 border border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                <span>Draft with Gemini AI</span>
                <span className="text-[9px] font-medium text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">Smart</span>
              </p>
              <p className="text-[11px] text-slate-300">
                Provide rough notes — AI generates your complete letter.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAiModal}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold transition-colors shadow-xs shrink-0 flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Draft</span>
          </button>
        </div>
      )}

      {/* SECTION 1: METADATA (Date & Place) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('meta')}
          className="w-full px-5 py-3.5 bg-slate-50/80 hover:bg-slate-100 flex items-center justify-between text-left transition-colors border-b border-slate-100"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                01. Letter Details (Date & Place)
              </h3>
              <p className="text-[11px] text-slate-500">
                Official dispatch location and date
              </p>
            </div>
          </div>
          {openSections.meta ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {openSections.meta && (
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="letter-place" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Place of Origin <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <MapPin className="w-4 h-4" />
                </div>
                <input
                  id="letter-place"
                  type="text"
                  value={data.place}
                  onChange={(e) => onChange({ place: e.target.value })}
                  placeholder="Coimbatore"
                  className="w-full pl-9 pr-3 py-2 text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                />
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">Default: Coimbatore</span>
            </div>

            <div>
              <label htmlFor="letter-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Date of Letter <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="letter-date"
                  type="date"
                  value={data.date}
                  onChange={(e) => onChange({ date: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                />
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">
                Formatted as formal text on the final letter
              </span>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 2: SENDER INFORMATION */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('sender')}
          className="w-full px-5 py-3.5 bg-slate-50/80 hover:bg-slate-100 flex items-center justify-between text-left transition-colors border-b border-slate-100"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                02. Sender Information (FROM)
              </h3>
              <p className="text-[11px] text-slate-500">
                Sender identification and department
              </p>
            </div>
          </div>
          {openSections.sender ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {openSections.sender && (
          <div className="p-5 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="from-name" className="text-xs font-semibold text-slate-700">
                  From Name <span className="text-rose-500">*</span>
                </label>
                {errors.fromName && (
                  <span className="text-[11px] font-semibold text-rose-600 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.fromName}
                  </span>
                )}
              </div>
              <input
                id="from-name"
                type="text"
                value={data.fromName}
                onChange={(e) => onChange({ fromName: e.target.value })}
                placeholder="e.g. PRANITH KUMAR P"
                className={`w-full px-3.5 py-2 text-xs font-semibold text-slate-900 bg-white border rounded-lg focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-colors uppercase ${
                  errors.fromName ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300'
                }`}
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Official name formatted in capital letters
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="from-designation" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Designation <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  id="from-designation"
                  type="text"
                  value={data.fromDesignation}
                  onChange={(e) => onChange({ fromDesignation: e.target.value })}
                  placeholder="e.g. Faculty Coordinator / Assistant Professor"
                  className="w-full px-3 py-2 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                />
              </div>

              <div>
                <label htmlFor="from-department" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Department <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  id="from-department"
                  type="text"
                  value={data.fromDepartment || ''}
                  onChange={(e) => onChange({ fromDepartment: e.target.value })}
                  placeholder="e.g. Department of Computer Science & Engg."
                  className="w-full px-3 py-2 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                />
              </div>
            </div>

            {/* FROM Institution card (Locked institutional info) */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-500" />
                  Sender Institution (Fixed Brand)
                </span>
                <button
                  type="button"
                  onClick={() => setFromInstUnlocked(!fromInstUnlocked)}
                  className="text-[10px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  {fromInstUnlocked ? <Unlock className="w-3 h-3 text-amber-600" /> : <Lock className="w-3 h-3 text-slate-400" />}
                  <span>{fromInstUnlocked ? 'Lock Institution' : 'Advanced Edit'}</span>
                </button>
              </div>

              {fromInstUnlocked ? (
                <textarea
                  rows={2}
                  value={data.fromInstitution}
                  onChange={(e) => onChange({ fromInstitution: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-mono text-slate-900 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600"
                />
              ) : (
                <div className="p-3 bg-slate-50 border border-slate-200/90 rounded-lg flex items-center justify-between">
                  <div className="text-xs font-semibold text-slate-800 leading-tight">
                    <p className="uppercase">{INSTITUTION_NAME}</p>
                    <p className="text-[11px] text-slate-500 font-normal">{INSTITUTION_LOCATION}</p>
                  </div>
                  <span className="text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                    Locked Default
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* SECTION 3: RECIPIENT INFORMATION (TO) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('recipient')}
          className="w-full px-5 py-3.5 bg-slate-50/80 hover:bg-slate-100 flex items-center justify-between text-left transition-colors border-b border-slate-100"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                03. Recipient Information (TO)
              </h3>
              <p className="text-[11px] text-slate-500">
                Pre-configured institutional authority
              </p>
            </div>
          </div>
          {openSections.recipient ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {openSections.recipient && (
          <div className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                Locked by default for official administrative accuracy
              </span>
              <button
                type="button"
                onClick={() => setRecipientUnlocked(!recipientUnlocked)}
                className="text-[10px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                {recipientUnlocked ? <Unlock className="w-3 h-3 text-amber-600" /> : <Lock className="w-3 h-3 text-slate-400" />}
                <span>{recipientUnlocked ? 'Lock Recipient' : 'Unlock & Edit'}</span>
              </button>
            </div>

            {recipientUnlocked ? (
              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Recipient Name</label>
                  <input
                    type="text"
                    value={data.toName}
                    onChange={(e) => onChange({ toName: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-bold text-slate-900 border rounded-lg uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Designation</label>
                  <input
                    type="text"
                    value={data.toDesignation}
                    onChange={(e) => onChange({ toDesignation: e.target.value })}
                    placeholder="e.g. Principal / Dean"
                    className="w-full px-3 py-2 text-xs text-slate-900 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Institution</label>
                  <input
                    type="text"
                    value={data.toInstitution}
                    onChange={(e) => onChange({ toInstitution: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-semibold text-slate-900 border rounded-lg uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Location / Address</label>
                  <input
                    type="text"
                    value={data.toAddressLine}
                    onChange={(e) => onChange({ toAddressLine: e.target.value })}
                    className="w-full px-3 py-2 text-xs text-slate-900 border rounded-lg uppercase"
                  />
                </div>
              </div>
            ) : (
              <div className="p-4 bg-slate-50 border border-slate-200/90 rounded-xl space-y-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Institutional Head
                  </span>
                  <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    Verified Preset
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-900 uppercase tracking-tight">
                  {data.toName || 'THE PRINCIPAL'}
                </p>
                {data.toDesignation && (
                  <p className="text-xs text-slate-700">{data.toDesignation}</p>
                )}
                <p className="text-xs font-medium text-slate-800 uppercase">
                  {data.toInstitution || INSTITUTION_NAME}
                </p>
                <p className="text-xs text-slate-600 uppercase">
                  {data.toAddressLine || INSTITUTION_LOCATION}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* SECTION 4: SALUTATION & SUBJECT */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('subject')}
          className="w-full px-5 py-3.5 bg-slate-50/80 hover:bg-slate-100 flex items-center justify-between text-left transition-colors border-b border-slate-100"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                04. Salutation & Subject
              </h3>
              <p className="text-[11px] text-slate-500">
                Formal greeting and subject headline
              </p>
            </div>
          </div>
          {openSections.subject ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {openSections.subject && (
          <div className="p-5 space-y-4">
            {/* Salutation selection */}
            <div>
              <label htmlFor="salutation-select" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Salutation
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SALUTATION_OPTIONS.map((opt) => {
                  const isSelected = data.salutation === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onChange({ salutation: opt })}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border text-center transition-colors ${
                        isSelected
                          ? 'bg-[#0f2942] text-white border-[#0f2942] shadow-xs'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {data.salutation === 'Custom' && (
                <div className="mt-2.5">
                  <input
                    type="text"
                    value={data.customSalutation || ''}
                    onChange={(e) => onChange({ customSalutation: e.target.value })}
                    placeholder="Enter custom salutation (e.g. Dear Dr. Principal,)"
                    className="w-full px-3 py-2 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              )}
            </div>

            {/* Quick subject pills */}
            <div>
              <label htmlFor="letter-subject" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Subject Line <span className="text-slate-400 font-normal">(Optional, displayed prominently)</span>
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {quickSubjects.map((sub, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onChange({ subject: sub })}
                    className="text-[10px] font-medium px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  >
                    + {sub}
                  </button>
                ))}
              </div>
              <div className="relative">
                <input
                  id="letter-subject"
                  type="text"
                  value={data.subject}
                  onChange={(e) => onChange({ subject: e.target.value })}
                  placeholder="e.g. Request for Permission to Conduct a 2-Day National Symposium"
                  className="w-full px-3 py-2 text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                />
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">
                Automatically rendered as <strong>Sub: [Subject] – Reg.</strong> in bold and underlined.
              </span>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 5: MAIN CONTENT EDITOR */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('content')}
          className="w-full px-5 py-3.5 bg-slate-50/80 hover:bg-slate-100 flex items-center justify-between text-left transition-colors border-b border-slate-100"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <AlignLeft className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  05. Letter Content (Body)
                </h3>
                {errors.content && (
                  <span className="text-[10px] font-semibold text-rose-600">
                    * Required
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                Main variable content with preserved paragraphs
              </p>
            </div>
          </div>
          {openSections.content ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {openSections.content && (
          <div className="p-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Write multiple paragraphs. Blank lines will be preserved as formal paragraph breaks.</span>
            </div>

            <textarea
              rows={9}
              value={data.content}
              onChange={(e) => onChange({ content: e.target.value })}
              placeholder="With reference to the subject cited above, I would like to bring to your kind notice that...&#10;&#10;In this regard, I kindly request you to grant permission..."
              className={`w-full p-4 text-xs font-normal text-slate-900 bg-white border rounded-xl focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 transition-all leading-relaxed ${
                errors.content ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
              }`}
            />

            {/* Smart Content Stats Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-50 border border-slate-200/80 rounded-lg text-[11px] font-medium text-slate-600">
              <div className="flex items-center gap-3">
                <span>
                  <strong>{stats.words}</strong> words
                </span>
                <span className="text-slate-300">•</span>
                <span>
                  <strong>{stats.characters}</strong> chars
                </span>
                <span className="text-slate-300">•</span>
                <span>
                  <strong>{stats.paragraphs}</strong> paragraphs
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {stats.fitsSinglePage ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-semibold">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Fits 1 A4 Page
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-[10px] font-semibold">
                    ~{stats.estimatedPages} Pages (Multi-page document)
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 6: CLOSING & SIGNATURE */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('signature')}
          className="w-full px-5 py-3.5 bg-slate-50/80 hover:bg-slate-100 flex items-center justify-between text-left transition-colors border-b border-slate-100"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <PenTool className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                06. Closing & Signatory Details
              </h3>
              <p className="text-[11px] text-slate-500">
                Formal valediction and signatory title
              </p>
            </div>
          </div>
          {openSections.signature ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {openSections.signature && (
          <div className="p-5 space-y-4">
            {/* Closing selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Complimentary Close
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CLOSING_OPTIONS.map((closeOpt) => (
                  <button
                    key={closeOpt}
                    type="button"
                    onClick={() => onChange({ closing: closeOpt })}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border text-center transition-colors ${
                      data.closing === closeOpt
                        ? 'bg-[#0f2942] text-white border-[#0f2942]'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {closeOpt}
                  </button>
                ))}
              </div>
            </div>

            {/* Signatory Name */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="signatory-name" className="text-xs font-semibold text-slate-700">
                  Signatory Name <span className="text-rose-500">*</span>
                </label>
                {data.fromName && (
                  <button
                    type="button"
                    onClick={handleCopySenderToSignatory}
                    className="text-[10px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy Sender Details</span>
                  </button>
                )}
              </div>
              <input
                id="signatory-name"
                type="text"
                value={data.signatoryName}
                onChange={(e) => onChange({ signatoryName: e.target.value })}
                placeholder="e.g. PRANITH KUMAR P"
                className={`w-full px-3 py-2 text-xs font-semibold text-slate-900 bg-white border rounded-lg focus:ring-1 focus:ring-blue-600 uppercase ${
                  errors.signatoryName ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300'
                }`}
              />
              {errors.signatoryName && (
                <span className="text-[10px] text-rose-600 mt-1 block">
                  {errors.signatoryName}
                </span>
              )}
            </div>

            {/* Signatory Designation */}
            <div>
              <label htmlFor="signatory-designation" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Signatory Designation <span className="text-slate-400 font-normal">(Multiple lines supported)</span>
              </label>
              <textarea
                id="signatory-designation"
                rows={2}
                value={data.signatoryDesignation}
                onChange={(e) => onChange({ signatoryDesignation: e.target.value })}
                placeholder="Faculty Coordinator&#10;Assistant Professor / CSE"
                className="w-full px-3 py-2 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600"
              />
            </div>

            {/* Optional HOD forwarding checkbox */}
            <div className="pt-2 border-t border-slate-100">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={data.includeHodForward ?? false}
                  onChange={(e) => onChange({ includeHodForward: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                />
                <span className="text-xs font-semibold text-slate-700">
                  Include Head of Department (HOD) sign-off
                </span>
              </label>

              {data.includeHodForward && (
                <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">HOD Name</label>
                    <input
                      type="text"
                      value={data.hodName || ''}
                      onChange={(e) => onChange({ hodName: e.target.value })}
                      placeholder="e.g. Dr. S. K. Rajasekaran"
                      className="w-full px-2.5 py-1.5 text-xs text-slate-900 border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">HOD Designation</label>
                    <input
                      type="text"
                      value={data.hodDesignation || ''}
                      onChange={(e) => onChange({ hodDesignation: e.target.value })}
                      placeholder="e.g. Head of Department / CSE"
                      className="w-full px-2.5 py-1.5 text-xs text-slate-900 border border-slate-300 rounded-md"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM ACTION BAR */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Reset</span>
            </button>
          )}

          {onSaveDraft && (
            <button
              type="button"
              onClick={onSaveDraft}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors shadow-2xs"
            >
              <Save className="w-3.5 h-3.5 text-slate-500" />
              <span>Save Draft</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {onPrint && (
            <button
              type="button"
              onClick={onPrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors shadow-2xs"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600" />
              <span>Print</span>
            </button>
          )}

          {onDownloadPdf && (
            <button
              type="button"
              onClick={onDownloadPdf}
              disabled={isDownloadingPdf}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#0f2942] hover:bg-[#1e3a8a] disabled:opacity-60 rounded-lg transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5 text-amber-300" />
              <span>{isDownloadingPdf ? 'Generating...' : 'Download PDF'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

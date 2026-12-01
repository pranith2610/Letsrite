'use client';

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  X, 
  Key, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  ExternalLink,
  HelpCircle,
  Wand2,
  FileText
} from 'lucide-react';
import { useToast } from '@/context/ToastContext';

interface AiGeneratedData {
  title: string;
  subject: string;
  salutation: string;
  content: string;
  closing: string;
  suggestedDesignation?: string;
}

interface AiLetterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyGenerated: (generated: AiGeneratedData) => void;
  currentSenderName?: string;
  currentSenderDesignation?: string;
}

const QUICK_PROMPTS = [
  {
    label: 'Symposium Permission',
    prompt: 'Request permission to conduct a Two-Day National Level Technical Symposium on 15th and 16th October 2026 for CSE students, inviting keynote speakers from tech companies.',
    type: 'Permission',
  },
  {
    label: 'On-Duty (OD) Leave',
    prompt: 'Apply for 3 days On-Duty (OD) permission from 12.10.2026 to 14.10.2026 to present a research paper at an AICTE sponsored conference in NIT Trichy. Class compensation arranged.',
    type: 'Leave',
  },
  {
    label: 'Lab & Auditorium Allocation',
    prompt: 'Requisition for College Main Auditorium and CSE Computing Lab 1 for conducting a 24-hour inter-college Hackathon on 24th October with Wi-Fi and power backup.',
    type: 'Requisition',
  },
  {
    label: 'Medical Leave Application',
    prompt: 'Application for 2 days leave on 5th and 6th October due to viral fever. Doctor prescription attached. My lectures will be compensated by a colleague.',
    type: 'Leave',
  },
];

export function AiLetterModal({
  isOpen,
  onClose,
  onApplyGenerated,
  currentSenderName = '',
  currentSenderDesignation = '',
}: AiLetterModalProps) {
  const { showToast } = useToast();

  const [prompt, setPrompt] = useState<string>('');
  const [letterType, setLetterType] = useState<string>('Permission');
  const [apiKey, setApiKey] = useState<string>('');
  const [showKeyConfig, setShowKeyConfig] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Load custom API key from localStorage if saved
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const frame = requestAnimationFrame(() => {
        const storedKey =
          window.localStorage.getItem('letsrite_gemini_api_key_override') ||
          window.localStorage.getItem('vsb_gemini_api_key_override') ||
          '';
        setApiKey(storedKey);
      });
      return () => cancelAnimationFrame(frame);
    }
  }, []);

  if (!isOpen) return null;

  const handleSaveApiKey = (newKey: string) => {
    setApiKey(newKey);
    if (typeof window !== 'undefined') {
      if (newKey.trim()) {
        window.localStorage.setItem('letsrite_gemini_api_key_override', newKey.trim());
      } else {
        window.localStorage.removeItem('letsrite_gemini_api_key_override');
      }
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setErrorMessage('Please describe the letter you want to generate.');
      return;
    }

    setErrorMessage('');
    setIsGenerating(true);

    try {
      const res = await fetch('/api/generate-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          senderName: currentSenderName,
          senderRole: currentSenderDesignation,
          letterType,
          apiKeyOverride: apiKey.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data.needsApiKey) {
          setShowKeyConfig(true);
        }
        throw new Error(data.error || 'Failed to generate letter.');
      }

      // Success
      onApplyGenerated(data.letter);
      showToast(
        'AI Letter Generated!',
        'Your letter has been drafted. You can now edit any section in the editor.',
        'success',
        4000
      );
      onClose();
    } catch (err: unknown) {
      console.error('AI Generation Failed:', err);
      setErrorMessage(
        err instanceof Error ? err.message : 'Something went wrong while generating your letter.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-800 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold shadow-xs shrink-0">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <span>AI Letter Drafter</span>
                <span className="text-[10px] font-medium bg-slate-800 text-slate-200 border border-slate-700 px-1.5 py-0.5 rounded">
                  Gemini
                </span>
              </h3>
              <p className="text-[11px] text-slate-300 line-clamp-1">
                Provide rough notes — Gemini drafts your official letter
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isGenerating}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs">
          {/* Instructions */}
          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              What do you want this letter to be about? <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
              placeholder="e.g. I need permission to organize a 2-day national workshop on Artificial Intelligence and Cloud Computing on Nov 14-15 in CSE labs, with guest speakers from tech companies..."
              className="w-full p-3.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 leading-relaxed placeholder:text-slate-400"
            />
          </div>

          {/* Quick Examples */}
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
              Quick One-Click Prompts:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((qp, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setPrompt(qp.prompt);
                    setLetterType(qp.type);
                    if (errorMessage) setErrorMessage('');
                  }}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 hover:bg-blue-50 hover:text-blue-800 text-slate-700 border border-slate-200 transition-colors"
                >
                  ⚡ {qp.label}
                </button>
              ))}
            </div>
          </div>

          {/* Letter Type Filter */}
          <div className="pt-1">
            <span className="text-[11px] font-bold text-slate-700 block mb-1.5">
              Letter Category:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {['Permission', 'Leave', 'Requisition', 'General'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setLetterType(type)}
                  className={`py-1.5 px-3 rounded-lg border text-center font-medium transition-colors ${
                    letterType === type
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed">
                <p className="font-semibold">{errorMessage}</p>
                {errorMessage.includes('API key') && (
                  <p className="mt-1 text-slate-600">
                    Paste your Gemini API key below or set <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">GEMINI_API_KEY</code> in your <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">.env.local</code> file.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Collapsible API Key Configuration */}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowKeyConfig(!showKeyConfig)}
              className="flex items-center justify-between w-full text-left text-slate-600 hover:text-slate-900 py-1"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <Key className="w-3.5 h-3.5 text-amber-500" />
                <span>API Key Setup & Configuration</span>
                {apiKey ? (
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                    Key Configured
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400">
                    (Click to configure)
                  </span>
                )}
              </div>
              <span className="text-[11px] text-blue-600 font-medium">
                {showKeyConfig ? 'Hide' : 'Configure'}
              </span>
            </button>

            {showKeyConfig && (
              <div className="mt-2.5 p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-semibold text-slate-700">
                      Gemini API Key (Optional Override)
                    </label>
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <span>Get Free API Key</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => handleSaveApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-600"
                  />
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  💡 <strong>Where to paste:</strong> You can paste your Gemini key right here in this field (saved locally in your browser), OR add <code className="font-mono bg-white px-1 py-0.5 rounded border">GEMINI_API_KEY=your_key_here</code> to your <code className="font-mono bg-white px-1 py-0.5 rounded border">.env.local</code> file.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-4 sm:px-6 py-3.5 bg-slate-50 border-t border-slate-100">
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isGenerating}
              className="flex-1 sm:flex-none px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="flex-1 sm:flex-none px-4 sm:px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Drafting...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>Draft Letter</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

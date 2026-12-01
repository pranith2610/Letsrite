'use client';

import React, { useState, useEffect } from 'react';
import { AppSettings } from '@/types/letter';
import { getSettings, saveSettings, resetSettings } from '@/utils/storage';
import { SALUTATION_OPTIONS, CLOSING_OPTIONS } from '@/constants/defaults';
import { 
  Building2, 
  MapPin, 
  Mail, 
  Type, 
  Save, 
  RotateCcw, 
  Check, 
  ShieldCheck, 
  Lock,
  Sliders,
  Sparkles,
  Key,
  ExternalLink,
} from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export function SettingsForm() {
  const { showToast } = useToast();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [apiKey, setApiKey] = useState<string>('');

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setSettings(getSettings());
      if (typeof window !== 'undefined') {
        setApiKey(
          window.localStorage.getItem('letsrite_gemini_api_key_override') ||
            window.localStorage.getItem('vsb_gemini_api_key_override') ||
            ''
        );
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  if (!settings) {
    return <div className="p-8 text-center text-slate-400">Loading settings...</div>;
  }

  const handleChange = (partial: Partial<AppSettings>) => {
    setSettings((prev) => (prev ? { ...prev, ...partial } : null));
  };

  const handleSave = () => {
    if (!settings) return;
    saveSettings(settings);
    if (typeof window !== 'undefined') {
      if (apiKey.trim()) {
        window.localStorage.setItem('letsrite_gemini_api_key_override', apiKey.trim());
      } else {
        window.localStorage.removeItem('letsrite_gemini_api_key_override');
      }
    }
    showToast('Settings saved successfully', 'Your institutional defaults and AI configuration have been updated.', 'success');
  };

  const handleReset = () => {
    const defaults = resetSettings();
    setSettings(defaults);
    showToast('Settings reset to official defaults', undefined, 'info');
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Official Institutional Defaults Notice */}
      <div className="p-4 bg-blue-50/70 border border-blue-200/80 rounded-2xl flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
        <div className="text-xs text-blue-900 leading-relaxed">
          <p className="font-bold">Official Institutional Configuration</p>
          <p className="mt-0.5 text-blue-800">
            These settings determine the pre-filled defaults when starting a new official letter. The institutional standards are preserved on system reset.
          </p>
        </div>
      </div>

      {/* CARD 1: INSTITUTION & RECIPIENT */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200/80 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-blue-900" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Institutional Brand Defaults
          </h3>
        </div>

        <div className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">
              Default Place of Origin
            </label>
            <div className="relative max-w-sm">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={settings.defaultPlace}
                onChange={(e) => handleChange({ defaultPlace: e.target.value })}
                className="w-full pl-9 pr-3 py-2 border rounded-lg font-medium text-slate-900 focus:ring-1 focus:ring-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">
              Default Sender Institution (FROM block)
            </label>
            <textarea
              rows={2}
              value={settings.defaultFromInstitution}
              onChange={(e) => handleChange({ defaultFromInstitution: e.target.value })}
              className="w-full p-3 border rounded-lg font-mono text-slate-900 uppercase focus:ring-1 focus:ring-blue-600"
            />
          </div>

          <div className="pt-2 border-t border-slate-100">
            <label className="block font-semibold text-slate-700 mb-1.5">
              Default Institutional Recipient (TO block)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-[11px] text-slate-500 block mb-1">Recipient Name</span>
                <input
                  type="text"
                  value={settings.defaultToName}
                  onChange={(e) => handleChange({ defaultToName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg font-bold text-slate-900 uppercase"
                />
              </div>

              <div>
                <span className="text-[11px] text-slate-500 block mb-1">Designation</span>
                <input
                  type="text"
                  value={settings.defaultToDesignation}
                  onChange={(e) => handleChange({ defaultToDesignation: e.target.value })}
                  placeholder="Optional"
                  className="w-full px-3 py-2 border rounded-lg text-slate-900"
                />
              </div>

              <div>
                <span className="text-[11px] text-slate-500 block mb-1">Institution</span>
                <input
                  type="text"
                  value={settings.defaultToInstitution}
                  onChange={(e) => handleChange({ defaultToInstitution: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg uppercase text-slate-900"
                />
              </div>

              <div>
                <span className="text-[11px] text-slate-500 block mb-1">Location / Postal Code</span>
                <input
                  type="text"
                  value={settings.defaultToAddressLine}
                  onChange={(e) => handleChange({ defaultToAddressLine: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg uppercase text-slate-900"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CARD 2: DOCUMENT TYPOGRAPHY & LETTERHEAD */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200/80 flex items-center gap-2">
          <Type className="w-4 h-4 text-blue-900" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Document Typography & Layout
          </h3>
        </div>

        <div className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-2">
              Default Letter Font Family
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'times', label: 'Times New Roman', sub: 'Classical Official Academic' },
                { id: 'georgia', label: 'Georgia', sub: 'Elegant Serif' },
                { id: 'sans', label: 'Clean System Sans', sub: 'Modern Administrative' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => handleChange({ fontFamily: f.id as AppSettings['fontFamily'] })}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    settings.fontFamily === f.id
                      ? 'border-[#0f2942] bg-blue-50/50 shadow-2xs ring-1 ring-[#0f2942]'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <p className="font-bold text-slate-900 text-xs">{f.label}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{f.sub}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                Default Salutation
              </label>
              <select
                value={settings.defaultSalutation}
                onChange={(e) => handleChange({ defaultSalutation: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-slate-900 bg-white"
              >
                {SALUTATION_OPTIONS.filter((o) => o !== 'Custom').map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                Default Complimentary Close
              </label>
              <select
                value={settings.defaultClosing}
                onChange={(e) => handleChange({ defaultClosing: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-slate-900 bg-white"
              >
                {CLOSING_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* CARD 3: GEMINI AI ENGINE CONFIGURATION */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-blue-900 to-[#0f2942] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Google Gemini AI Engine Configuration
            </h3>
          </div>
          <span className="text-[10px] font-mono bg-white/20 text-amber-300 px-2 py-0.5 rounded">
            Free Tier Available
          </span>
        </div>

        <div className="p-6 space-y-4 text-xs">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold text-slate-800 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-amber-500" />
                Gemini API Key
              </label>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                <span>Get Free Key at Google AI Studio</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Paste your Gemini API key (e.g. AIzaSy...)"
              className="w-full px-3 py-2 border rounded-lg font-mono text-slate-900 bg-white focus:ring-1 focus:ring-blue-600"
            />
            <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
              💡 <strong>Where to paste:</strong> Paste your Gemini key here and click &ldquo;Save Changes&rdquo; below (stored securely in browser localStorage), OR add <code className="font-mono bg-slate-100 px-1 py-0.5 rounded border">GEMINI_API_KEY=your_key</code> in a <code className="font-mono bg-slate-100 px-1 py-0.5 rounded border">.env.local</code> file in your project root.
            </p>
          </div>
        </div>
      </div>

      {/* ACTION BAR */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors shadow-2xs"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
          <span>Reset to Official Defaults</span>
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#0f2942] hover:bg-[#1e3a8a] rounded-lg shadow-sm transition-colors"
        >
          <Save className="w-4 h-4 text-amber-300" />
          <span>Save Changes</span>
        </button>
      </div>
    </div>
  );
}

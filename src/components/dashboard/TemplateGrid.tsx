'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { OFFICIAL_TEMPLATES } from '@/constants/templates';
import { LetterTemplate } from '@/types/letter';
import { 
  BookTemplate, 
  ArrowRight, 
  FileText, 
  Check, 
  Sparkles, 
  Tag,
  Eye,
  X
} from 'lucide-react';

interface TemplateGridProps {
  onSelectTemplate?: (template: LetterTemplate) => void;
  limit?: number;
}

export function TemplateGrid({ onSelectTemplate, limit }: TemplateGridProps) {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [previewTemplate, setPreviewTemplate] = useState<LetterTemplate | null>(null);

  const categories = ['All', 'General', 'Events & Academics', 'Infrastructure', 'Personal & Duty', 'Administrative'];

  const filtered = selectedCategory === 'All'
    ? OFFICIAL_TEMPLATES
    : OFFICIAL_TEMPLATES.filter((t) => t.category === selectedCategory);

  const displayedTemplates = limit ? filtered.slice(0, limit) : filtered;

  const handleUse = (tmpl: LetterTemplate) => {
    if (onSelectTemplate) {
      onSelectTemplate(tmpl);
    } else {
      router.push(`/new?template=${tmpl.id}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedCategory === cat
                ? 'bg-[#0f2942] text-white shadow-2xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Templates */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {displayedTemplates.map((tmpl) => (
          <div
            key={tmpl.id}
            className="bg-white rounded-xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
          >
            <div className="p-5">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-200/60 px-2 py-0.5 rounded">
                  {tmpl.category}
                </span>
                <span className="text-[11px] font-mono text-slate-400">Official</span>
              </div>

              <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-900 transition-colors line-clamp-1">
                {tmpl.title}
              </h4>

              <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                {tmpl.description}
              </p>

              <div className="mt-3.5 p-2.5 bg-slate-50 border border-slate-100 rounded-lg">
                <p className="text-[11px] font-medium text-slate-700 line-clamp-1 italic">
                  &ldquo;{tmpl.subject}&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap gap-1 mt-3">
                {tmpl.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPreviewTemplate(tmpl)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>

              <button
                type="button"
                onClick={() => handleUse(tmpl)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#0f2942] hover:bg-[#1e3a8a] rounded-lg transition-colors shadow-2xs group-hover:bg-[#1e3a8a]"
              >
                <span>Use Template</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Template Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/60">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                  {previewTemplate.category}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">
                  {previewTemplate.title}
                </h3>
              </div>
              <button
                onClick={() => setPreviewTemplate(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div>
                <span className="font-bold text-slate-500 uppercase text-[10px]">Subject</span>
                <p className="mt-1 font-semibold text-slate-900 p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                  Sub: {previewTemplate.subject}
                </p>
              </div>

              <div>
                <span className="font-bold text-slate-500 uppercase text-[10px]">Body Content Preview</span>
                <div className="mt-1 p-4 bg-slate-50 rounded-lg border border-slate-200 font-formal-times text-slate-800 whitespace-pre-line leading-relaxed text-[13px]">
                  {previewTemplate.content}
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                <span>Closing: <strong>{previewTemplate.closing}</strong></span>
                <span>Default Signatory: <strong>{previewTemplate.defaultSignatoryDesignation}</strong></span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
              >
                Close Preview
              </button>
              <button
                type="button"
                onClick={() => {
                  const t = previewTemplate;
                  setPreviewTemplate(null);
                  handleUse(t);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-[#0f2942] hover:bg-[#1e3a8a] rounded-lg shadow-sm"
              >
                Start Letter with this Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

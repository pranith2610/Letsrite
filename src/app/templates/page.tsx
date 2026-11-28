'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { TemplateGrid } from '@/components/dashboard/TemplateGrid';
import { BookTemplate, Sparkles, Plus } from 'lucide-react';

export default function TemplatesPage() {
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header
        onNewLetter={() => router.push('/new')}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      />

      <div className="flex-1 flex">
        <Sidebar
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-6 overflow-y-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">
                <BookTemplate className="w-4 h-4" />
                <span>Template Library</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                Official Institutional Letter Templates
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Choose a pre-structured template for permissions, events, leave applications, or departmental requisitions.
              </p>
            </div>

            <button
              onClick={() => router.push('/new')}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Blank Letter</span>
            </button>
          </div>

          <TemplateGrid />
        </main>
      </div>
    </div>
  );
}

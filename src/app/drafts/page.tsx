'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { DraftsList } from '@/components/dashboard/DraftsList';
import { Archive, Plus } from 'lucide-react';

export default function DraftsPage() {
  const router = useRouter();
  const [draftsCount, setDraftsCount] = useState<number>(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header
        onNewLetter={() => router.push('/new')}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      />

      <div className="flex-1 flex">
        <Sidebar
          draftsCount={draftsCount}
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-6 overflow-y-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">
                <Archive className="w-4 h-4" />
                <span>Local Storage Drafts</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                Saved Letter Drafts
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                All letters you create are stored safely in your browser. You can duplicate, modify, or delete them anytime.
              </p>
            </div>

            <button
              onClick={() => router.push('/new')}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Letter</span>
            </button>
          </div>

          <DraftsList onDraftCountChange={setDraftsCount} />
        </main>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { TemplateGrid } from '@/components/dashboard/TemplateGrid';
import { DraftsList } from '@/components/dashboard/DraftsList';
import { getAllDrafts } from '@/utils/storage';
import { 
  Plus, 
  FileText, 
  Sparkles, 
  BookTemplate, 
  ShieldCheck, 
  Printer, 
  Download, 
  ArrowRight,
  Clock,
  Layers,
  CheckCircle2,
  Building
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [draftsCount, setDraftsCount] = useState<number>(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const list = getAllDrafts();
    setDraftsCount(list.length);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Header */}
      <Header
        onNewLetter={() => router.push('/new')}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      />

      <div className="flex-1 flex">
        {/* Sidebar */}
        <Sidebar
          draftsCount={draftsCount}
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        {/* Dashboard Content */}
        <main className="flex-1 p-4 sm:p-8 max-w-6xl mx-auto w-full space-y-6 overflow-y-auto">
          {/* Header Banner */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Official Letter Generator
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 font-normal">
                Quick, formatted academic letters with live A4 preview and PDF export.
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                href="/new"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Create Letter</span>
              </Link>

              <Link
                href="/templates"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-colors"
              >
                <BookTemplate className="w-4 h-4 text-slate-300" />
                <span>Templates</span>
              </Link>
            </div>
          </div>

          {/* Section: Recent Drafts */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">Recent Drafts</h2>
              <Link
                href="/drafts"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>All ({draftsCount})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <DraftsList limit={3} onDraftCountChange={setDraftsCount} />
          </section>

          {/* Section: Templates */}
          <section className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">Templates</h2>
              <Link
                href="/templates"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <TemplateGrid limit={6} />
          </section>
        </main>
      </div>
    </div>
  );
}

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
        <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-8 overflow-y-auto">
          {/* Hero Banner */}
          <div className="relative overflow-hidden bg-slate-900 text-white rounded-2xl p-6 sm:p-10 shadow-sm border border-slate-800">
            {/* Background Decorative Subtle Tint */}
            <div className="absolute right-0 top-0 w-96 h-96 bg-blue-600/10 rounded-full pointer-events-none blur-3xl" />

            <div className="relative z-10 max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-medium text-slate-200 border border-white/10">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                <span>letsrite • Official Document Generator</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                Official Institutional Letter Generator
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                Generate clean, professionally formatted official letters in seconds. Simply input your details and message content—institutional headers, formal salutations, A4 alignment, and print-ready document exports are automatically prepared.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="/new"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs sm:text-sm shadow-xs transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Letter</span>
                </Link>

                <Link
                  href="/templates"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs sm:text-sm border border-slate-700 transition-colors"
                >
                  <BookTemplate className="w-4 h-4 text-slate-300" />
                  <span>Explore Templates</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Quick Value Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <Building className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Pre-configured Letterhead</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                  Fixed Coimbatore institutional recipient preset.
                </p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Real-Time A4 Live Preview</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                  Every character typed synchronizes directly on the desk canvas.
                </p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Clean PDF Engine</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                  Client-side vector A4 rendering with zero desktop software required.
                </p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <Printer className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Dedicated Print Mode</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                  Strict print CSS removes UI elements for formal letterhead prints.
                </p>
              </div>
            </div>
          </div>

          {/* Section: Recent Drafts */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Your Saved Drafts</h2>
                <p className="text-xs text-slate-500">Pick up right where you left off</p>
              </div>
              <Link
                href="/drafts"
                className="text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1"
              >
                <span>View All ({draftsCount})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <DraftsList limit={3} onDraftCountChange={setDraftsCount} />
          </section>

          {/* Section: Official Templates */}
          <section className="space-y-4 pt-4 border-t border-slate-200/70">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Official Letter Templates</h2>
                <p className="text-xs text-slate-500">
                  Pre-structured drafts designed specifically for academic workflows
                </p>
              </div>
              <Link
                href="/templates"
                className="text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1"
              >
                <span>All Templates</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <TemplateGrid />
          </section>
        </main>
      </div>
    </div>
  );
}

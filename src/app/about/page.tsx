'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Info, ExternalLink, User } from 'lucide-react';

export default function AboutPage() {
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

        <main className="flex-1 p-4 sm:p-8 max-w-4xl mx-auto w-full space-y-6 overflow-y-auto">
          <div className="pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">
              <Info className="w-4 h-4" />
              <span>About</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              About LetsRite
            </h1>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-5">
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-slate-900">LetsRite</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                A clean, fast official letter generator with live A4 preview, AI-assisted drafting, and instant PDF &amp; print export.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Created by
                  </p>
                  <p className="text-sm font-bold text-slate-900">
                    Pranith Kumar
                  </p>
                </div>
              </div>

              <a
                href="https://www.linkedin.com/in/pranith-kumar-7437463a4/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                <span>LinkedIn</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

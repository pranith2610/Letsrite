'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { SettingsForm } from '@/components/settings/SettingsForm';
import { Settings as SettingsIcon, ShieldCheck } from 'lucide-react';

export default function SettingsPage() {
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
          <div className="pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">
              <SettingsIcon className="w-4 h-4" />
              <span>System Preferences</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Institutional & Formatting Settings
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Customize institutional defaults, default recipient, document typography, and spacing for all future letters.
            </p>
          </div>

          <SettingsForm />
        </main>
      </div>
    </div>
  );
}

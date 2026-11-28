'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  FileEdit, 
  LayoutDashboard, 
  BookTemplate, 
  Archive, 
  Settings as SettingsIcon,
  ShieldCheck,
  Plus,
  ExternalLink
} from 'lucide-react';

interface SidebarProps {
  draftsCount?: number;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({ draftsCount = 0, isOpenMobile = false, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      name: 'Create Letter',
      href: '/new',
      icon: FileEdit,
      badge: 'Active',
      highlight: true,
    },
    {
      name: 'Dashboard',
      href: '/',
      icon: LayoutDashboard,
    },
    {
      name: 'Templates',
      href: '/templates',
      icon: BookTemplate,
      badge: '5',
    },
    {
      name: 'Saved Drafts',
      href: '/drafts',
      icon: Archive,
      badge: draftsCount > 0 ? String(draftsCount) : undefined,
    },
    {
      name: 'Settings',
      href: '/settings',
      icon: SettingsIcon,
    },
  ];

  const content = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Quick Action Button */}
      <div className="p-4 border-b border-slate-100">
        <Link
          href="/new"
          onClick={onCloseMobile}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#0f2942] hover:bg-[#1e3a8a] text-white rounded-xl font-semibold text-xs transition-all shadow-xs group"
        >
          <Plus className="w-4 h-4 text-amber-300 group-hover:rotate-90 transition-transform duration-200" />
          <span>New Official Letter</span>
        </Link>
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
          Workspace
        </p>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-blue-50 text-[#0f2942] font-bold border-l-4 border-[#0f2942]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#0f2942]' : 'text-slate-500'}`} />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-medium ${
                    isActive
                      ? 'bg-blue-100 text-[#0f2942]'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Institutional Credentials Badge */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/70">
        <div className="p-3 bg-white border border-slate-200/90 rounded-xl shadow-2xs">
          <div className="flex items-center gap-2 mb-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-[11px] font-bold text-slate-800 uppercase tracking-tight">
              letsrite
            </span>
          </div>
          <p className="text-[10px] text-slate-500 leading-tight">
            Academic & Official Letter Drafter
          </p>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[9px] text-slate-400 font-medium">
            <span>Official Format</span>
            <span className="text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded font-mono">
              Ready
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden md:flex flex-col w-56 shrink-0 h-[calc(100vh-4rem)] sticky top-16 app-sidebar z-20">
        {content}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-40 md:hidden bg-slate-900/50 backdrop-blur-xs flex">
          <div className="w-64 h-full bg-white shadow-xl animate-slideRight">
            {content}
          </div>
          <div className="flex-1" onClick={onCloseMobile} />
        </div>
      )}
    </>
  );
}

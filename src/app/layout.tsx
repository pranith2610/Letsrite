import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ToastProvider } from '@/context/ToastContext';
import { PwaRegister } from '@/components/PwaRegister';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#0f172a',
};

export const metadata: Metadata = {
  title: 'letsrite | Official Letter Generator',
  description:
    'Generate professionally formatted official letters with letsrite. Live A4 preview, Vercel-ready PDF export, dedicated print formatting, and institutional templates.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'letsrite',
  },
  keywords: [
    'letsrite',
    'Official Letter Generator',
    'Academic Letterhead',
    'Permission Letter Generator',
    'A4 PDF Generator',
  ],
  authors: [{ name: 'letsrite Team' }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <PwaRegister />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}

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
  metadataBase: new URL('https://letsrite.vercel.app'),
  title: {
    default: 'letsrite | Free Official Letter Generator & Academic Letter Drafter',
    template: '%s | letsrite',
  },
  description:
    'letsrite is the fastest free official letter generator. Create formal academic letters, college permission requests, leave letters, and official documents with live A4 preview, AI drafting, and instant PDF download.',
  keywords: [
    'letsrite',
    'lets write',
    'letter writing',
    'official letter generator',
    'formal letter format',
    'academic letter generator',
    'college permission letter',
    'leave letter generator',
    'A4 official letter draft',
    'letter to principal',
    'free letter maker',
    'AI letter drafter',
  ],
  authors: [{ name: 'letsrite' }],
  creator: 'letsrite',
  publisher: 'letsrite',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  manifest: '/manifest.json',
  icons: {
    icon: '/icon-192.png',
    apple: '/icon-192.png',
  },
  openGraph: {
    title: 'letsrite | Free Official Letter Generator',
    description:
      'Generate professional, perfectly formatted official and academic letters in seconds. Live A4 preview, AI auto-draft, and instant PDF download.',
    url: 'https://letsrite.vercel.app',
    siteName: 'letsrite',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'letsrite | Free Official Letter Generator',
    description: 'Instant official and academic letter generator with live A4 preview and PDF export.',
  },
  verification: {
    google: 'AAyZMBGiQOxn1m3FKLQAWKBMjYyajABKBqiAb_EA3rM',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'letsrite',
  },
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

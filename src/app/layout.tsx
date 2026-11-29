import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';

const themeScript = `(function () {
  try {
    var stored = localStorage.getItem('theme');
    if (stored === 'dark') document.documentElement.classList.add('dark');
    if (stored === 'light') document.documentElement.classList.remove('dark');
  } catch (error) {}
})();`;

export const metadata: Metadata = {
  applicationName: 'Vanguard Starter',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Vanguard Starter',
  },
  title: {
    default:
      'Vanguard Starter — Free, open-source SaaS, AI, and agentic foundation',
    template: '%s · Vanguard Starter',
  },
  description:
    'A free, open-source foundation for building modern SaaS, AI applications, and agentic products.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f8fa' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1120' },
  ],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-app text-text-primary min-h-screen font-sans antialiased">
        {children}
      </body>
    </html>
  );
}

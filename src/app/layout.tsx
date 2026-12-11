import type { Metadata, Viewport } from 'next';
import './globals.css';
import { dirFor } from '@/lib/i18n';
import { getLang } from '@/lib/lang-server';

export const metadata: Metadata = {
  title: { default: 'CAREERX — self-hosted career platform', template: '%s · CAREERX' },
  description:
    'CAREERX connects candidates, employers and learning in one place: CV builder, career assistant, job marketplace, skills assessments and hiring dashboards.',
  applicationName: 'CAREERX',
  icons: { icon: '/icon.svg', apple: '/icon.svg' },
};

export const viewport: Viewport = {
  themeColor: '#0b1220',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} dir={dirFor(lang)}>
      <body>{children}<footer style={{textAlign:"center",padding:"14px 16px",fontSize:13,opacity:0.75}}><span dir="rtl" lang="ar">© احمد عصام محمد توفيق حسن</span></footer></body>
    </html>
  );
}

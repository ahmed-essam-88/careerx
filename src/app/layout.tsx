import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'CAREERX — AI-powered career platform', template: '%s · CAREERX' },
  description:
    'CAREERX connects candidates, employers and learning in one place: CV builder, AI career assistant, job marketplace, skills assessments and hiring dashboards.',
  applicationName: 'CAREERX',
  icons: { icon: '/icon.svg', apple: '/icon.svg' },
};

export const viewport: Viewport = {
  themeColor: '#0b1220',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}<footer style={{textAlign:"center",padding:"14px 16px",fontSize:13,opacity:0.75}}><span dir="rtl" lang="ar">© احمد عصام محمد توفيق حسن</span></footer></body>
    </html>
  );
}

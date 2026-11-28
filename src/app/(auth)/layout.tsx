import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between bg-ink p-10 text-white lg:flex">
        <div className="pointer-events-none absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 30% 20%, #5c82ff 0, transparent 45%), radial-gradient(circle at 70% 80%, #10b981 0, transparent 40%)' }} />
        <Link href="/" className="relative flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-brand-400 to-mint-500 text-sm font-black text-ink">CX</span>
          <span className="text-sm font-bold tracking-wide">CAREERX</span>
        </Link>
        <div className="relative max-w-md">
          <h2 className="text-3xl font-semibold leading-snug">The career platform that keeps your whole search in one place.</h2>
          <ul className="mt-6 space-y-3 text-sm text-slate-300">
            <li className="flex gap-2"><Sparkles size={16} className="mt-0.5 text-mint-400" /> AI feedback grounded in your real profile</li>
            <li className="flex gap-2"><Sparkles size={16} className="mt-0.5 text-mint-400" /> CV builder with live preview and PDF export</li>
            <li className="flex gap-2"><Sparkles size={16} className="mt-0.5 text-mint-400" /> Job tracking from application to offer</li>
          </ul>
        </div>
        <p className="relative text-xs text-slate-500">Free and open source. No paid APIs, no card required.</p>
      </div>
      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}

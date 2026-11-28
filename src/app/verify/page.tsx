import { redirect } from 'next/navigation';

export default function VerifyIndex() {
  async function go(formData: FormData) {
    'use server';
    const code = String(formData.get('code') ?? '').trim();
    redirect(code ? `/verify/${encodeURIComponent(code)}` : '/verify');
  }

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4">
      <form action={go} className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-card">
        <h1 className="text-lg font-semibold text-slate-900">Verify a CAREERX certificate</h1>
        <p className="mt-1 text-sm text-slate-600">Enter the code printed on the certificate.</p>
        <input name="code" className="input mt-4" placeholder="CX-XXXXXXXXXX" required />
        <button className="btn-primary mt-3 w-full">Verify</button>
      </form>
    </div>
  );
}

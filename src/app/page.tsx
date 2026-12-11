import Link from 'next/link';
import {
  Sparkles, FileText, Briefcase, GraduationCap, ShieldCheck, ArrowRight, Check,
  Bot, BarChart3, Building2, Users, Lock, Server,
} from 'lucide-react';
import { getPlans } from '@/lib/account';
import { planFeature, planName, formatMoney } from '@/lib/utils';
import { getSessionUser } from '@/lib/auth';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";
import { LangToggle } from '@/components/LangToggle';

const FEATURES = [
  { icon: Bot, title: 'Career assistant', titleAr: 'المساعد المهني', body: 'CV feedback, job-description analysis, skills gaps, interview prep, bios and cover letters - grounded in your real profile.', bodyAr: 'ملاحظات على سيرتك وتحليل إعلانات الوظائف وفجوات المهارات والتحضير للمقابلات والنبذة وخطابات التقديم، مبنية على بياناتك الحقيقية.' },
  { icon: FileText, title: 'CV builder', titleAr: 'محرر السيرة', body: 'Three templates, live preview, profile sync, multiple versions and one-click PDF export.', bodyAr: 'ثلاثة قوالب ومعاينة فورية ومزامنة مع بياناتك ونسخ متعددة وتصدير PDF بضغطة.' },
  { icon: Briefcase, title: 'Job marketplace', titleAr: 'سوق الوظائف', body: 'Search and filter real listings, save roles, apply with a saved CV and track every stage.', bodyAr: 'ابحث وفلتر الوظائف الحقيقية، احفظ اللي يعجبك، قدّم بسيرة محفوظة وتابع كل مرحلة.' },
  { icon: GraduationCap, title: 'Skills and learning', titleAr: 'المهارات والتعلم', body: 'Assessments with certificates, free learning paths, progress tracking and a portfolio builder.', bodyAr: 'اختبارات بشهادات ومسارات تعلم مجانية ومتابعة تقدم وبناء ملف أعمال.' },
  { icon: Building2, title: 'Employer workspace', titleAr: 'مساحة أصحاب العمل', body: 'Verified company profiles, job publishing, applicant pipeline, interviews and recruitment analytics.', bodyAr: 'ملفات شركات موثقة ونشر وظائف ومسار متقدمين ومقابلات وتحليلات توظيف.' },
  { icon: ShieldCheck, title: 'Admin console', titleAr: 'لوحة الإدارة', body: 'Users, companies, moderation, plans, payments, analytics, audit logs and provider settings.', bodyAr: 'المستخدمين والشركات والمراجعة والخطط والمدفوعات والتحليلات وسجل العمليات وإعدادات المزوّد.' },
];

export default async function LandingPage() {
  const lang = await getLang();
  const [plans, user] = await Promise.all([getPlans(), getSessionUser()]);

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-400 to-mint-500 text-sm font-black text-ink">CX</span>
            <span className="text-sm font-bold tracking-wide text-white">CAREERX</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            <a href="#features" className="hover:text-white">{t(lang, "Features", "الميزات")}</a>
            <a href="#how" className="hover:text-white">{t(lang, "How it works", "بيشتغل إزاي")}</a>
            <a href="#plans" className="hover:text-white">{t(lang, "Plans", "الخطط")}</a>
            <a href="#free" className="hover:text-white">{t(lang, "Free and open", "مجاني ومفتوح")}</a>
          </nav>
          <LangToggle lang={lang} />
          <div className="flex items-center gap-2">
            {user ? (
              <Link href="/dashboard" className="btn-primary btn-sm">{t(lang, "Open dashboard", "افتح لوحة التحكم")}</Link>
            ) : (
              <>
                <Link href="/login" className="btn-ghost btn-sm text-slate-300 hover:text-white">{t(lang, "Sign in", "تسجيل الدخول")}</Link>
                <Link href="/register" className="btn-primary btn-sm">{t(lang, "Get started", "ابدأ")}</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute inset-0 opacity-[0.18]" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, #5c82ff 0, transparent 45%), radial-gradient(circle at 80% 0%, #10b981 0, transparent 40%)' }} />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-200">
              <Sparkles size={13} /> {t(lang, "Career platform with a self-hosted assistant", "منصة مهنية بمساعد مستضاف بنفسك")}
            </span>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              {t(lang, "Your whole career,", "كل رحلتك المهنية،")}<br />
              <span className="bg-gradient-to-r from-brand-300 to-mint-400 bg-clip-text text-transparent">{t(lang, "in one workspace.", "في مساحة واحدة.")}</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">{t(lang, "Build an ATS-ready CV, get honest feedback, find and apply to jobs, prove your skills with assessments, and manage hiring from one platform - built entirely with free and open-source tools.", "اعمل سيرة جاهزة لأنظمة التوظيف، وخد ملاحظات صريحة، ودوّر وقدّم على وظائف، وأثبت مهاراتك بالاختبارات، وأدر التوظيف من منصة واحدة مبنية بالكامل بأدوات مجانية ومفتوحة المصدر.")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/register" className="btn-primary">{t(lang, "Create free account", "اعمل حساب مجاني")} <ArrowRight size={16} /></Link>
              <Link href="/login" className="btn-secondary bg-white/5 text-white border-white/20 hover:bg-white/10">{t(lang, "Sign in", "تسجيل الدخول")}</Link>
            </div>
            <dl className="mt-9 grid max-w-lg grid-cols-3 gap-4 text-sm">
              {[[t(lang, '8', '8'), t(lang, 'Career tools', 'أدوات مهنية')], [t(lang, '3', '3'), t(lang, 'CV templates', 'قالب سيرة')], [t(lang, '0', '0'), t(lang, 'Cost to run', 'تكلفة التشغيل')]].map(([value, label]) => (
                <div key={label}>
                  <dt className="text-2xl font-semibold text-white">{value}</dt>
                  <dd className="text-xs text-slate-400">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative animate-fade-up">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 shadow-2xl backdrop-blur">
              <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
                <span>{t(lang, "Application pipeline", "مسار الطلبات")}</span><span className="text-mint-400">{t(lang, "live", "منشور")}</span>
              </div>
              <div className="space-y-2">
                {[
                  ['Frontend Developer', 'Nile Labs', t(lang, 'Interview', 'مقابلة'), 'bg-amber-400/15 text-amber-300'],
                  ['Data Analyst', 'Cairo Insights', t(lang, 'Shortlisted', 'قائمة مختصرة'), 'bg-brand-400/15 text-brand-200'],
                  ['Product Designer', 'Delta Studio', t(lang, 'Offer', 'عرض'), 'bg-emerald-400/15 text-emerald-300'],
                  ['Junior Backend Engineer', 'Sahara Cloud', t(lang, 'In review', 'تحت المراجعة'), 'bg-slate-400/15 text-slate-300'],
                ].map(([role, company, stage, tone]) => (
                  <div key={role} className="flex items-center justify-between rounded-lg border border-white/10 bg-ink-soft px-3 py-2.5">
                    <div>
                      <p className="text-sm font-medium text-white">{role}</p>
                      <p className="text-xs text-slate-400">{company} · {t(lang, 'sample', 'تجريبي')}</p>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] ${tone}`}>{stage}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 rounded-lg border border-white/10 bg-ink-soft p-3">
                <p className="text-xs text-slate-400">{t(lang, "Career assistant", "المساعد المهني")}</p>
                <p className="mt-1 text-sm text-slate-200">{t(lang, "“Your CV shows strong React work. Add one measurable result per bullet, and add Docker - it appears in 6 of the 8 roles you saved.”", "«سيرتك بتوضح شغل React قوي. ضيف نتيجة قابلة للقياس لكل نقطة، وضيف Docker لأنه مطلوب في 6 من 8 وظائف حفظتها.»")}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Everything a job search needs", "كل اللي محتاجه في البحث عن شغل")}</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">{t(lang, "Separate experiences for candidates, employers and administrators, backed by one PostgreSQL-ready schema.", "تجارب منفصلة للمتقدمين وأصحاب العمل والإدارة، على مخطط قاعدة بيانات واحد جاهز لـ PostgreSQL.")}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card card-pad transition hover:-translate-y-0.5 hover:shadow-lg">
              <span className="inline-grid h-10 w-10 place-items-center rounded-lg bg-brand-50 text-brand-700"><f.icon size={19} /></span>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">{t(lang, f.title, f.titleAr)}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{t(lang, f.body, f.bodyAr)}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="border-y border-slate-200 bg-slate-50/70">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-3">
          {[
            ['1', t(lang, 'Build your profile', 'ابنِ ملفك'), t(lang, 'Add education, experience, projects and skills once. Everything else reads from it.', 'ضيف تعليمك وخبرتك ومشاريعك ومهاراتك مرة واحدة، وكل حاجة تانية بتقرأ منها.')],
            ['2', t(lang, 'Sharpen your application', 'قوّي طلبك'), t(lang, 'Run reviews, close skill gaps with free resources, and export a tailored CV.', 'اعمل مراجعات، وكمّل فجوات المهارات بمصادر مجانية، وصدّر سيرة مخصصة.')],
            ['3', t(lang, 'Apply and track', 'قدّم وتابع'), t(lang, 'Apply with a saved CV, follow each stage, and keep every message in one place.', 'قدّم بسيرة محفوظة، وتابع كل مرحلة، وخلّي كل الرسائل في مكان واحد.')],
          ].map(([step, title, body]) => (
            <div key={step}>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-sm font-semibold text-white">{step}</span>
              <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="plans" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">{t(lang, "Simple plans", "خطط بسيطة")}</h2>
        <p className="mt-2 text-sm text-slate-600">{t(lang, "Premium is activated by bank transfer verified by an administrator. No card details are ever stored.", "الخطة المدفوعة بتتفعّل بتحويل بنكي تأكده الإدارة. مفيش بيانات كارت بتتخزن.")}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {plans.map((plan) => (
            <div key={plan.code} className={`card card-pad ${plan.code === 'PREMIUM' ? 'ring-2 ring-brand-500' : ''}`}>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900">{planName(plan.name, lang)}</h3>
                {plan.code === 'PREMIUM' ? <span className="badge-brand">{t(lang, "Most popular", "الأكثر استخدامًا")}</span> : null}
              </div>
              <p className="mt-3 text-3xl font-semibold text-slate-900">
                {plan.priceCents === 0 ? t(lang, 'Free', 'مجاني') : formatMoney(plan.priceCents, plan.currency)}
                {plan.priceCents > 0 ? <span className="text-sm font-normal text-slate-500"> {t(lang, "/ month", "/ شهر")}</span> : null}
              </p>
              <ul className="mt-4 space-y-2 text-sm text-slate-600">
                {plan.features.map((f) => <li key={f} className="flex gap-2"><Check size={15} className="mt-0.5 text-mint-600" /> {planFeature(f, lang)}</li>)}
              </ul>
              <Link href="/register" className={`mt-6 w-full ${plan.code === 'PREMIUM' ? 'btn-primary' : 'btn-secondary'}`}>{t(lang, 'Start', 'ابدأ')} {planName(plan.name, lang)}</Link>
            </div>
          ))}
        </div>
      </section>

      <section id="free" className="border-t border-slate-200 bg-ink text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 className="text-2xl font-semibold">{t(lang, "Free to run, open to own", "مجاني في التشغيل ومفتوح للامتلاك")}</h2>
            <p className="mt-2 max-w-xl text-sm text-slate-300">{t(lang, "CAREERX runs on Next.js, PostgreSQL or SQLite, self-hosted authentication and a free shared model service for the assistant. There are no paid APIs, no Firebase, no card-on-file services. Every dependency, its licence and its limits is listed in FREE_SERVICES.md, and LOCAL_SETUP.md gets you running offline.", "CAREERX شغّال على Next.js وPostgreSQL أو SQLite، بمصادقة مستضافة بنفسك وخدمة موديل مشتركة مجانية للمساعد. مفيش APIs مدفوعة ولا Firebase ولا خدمات بتحفظ كروت. كل اعتمادية ورخصتها وحدودها مكتوبة في FREE_SERVICES.md، وLOCAL_SETUP.md بيشغّلك أوفلاين.")}</p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-300">
              {[["No paid APIs","بدون APIs مدفوعة"],["No card required","بدون كارت"],["Self-hosted auth","مصادقة مستضافة"],["Owner-controlled payments","مدفوعات بيد المالك"],["Full source","الكود كامل"]].map(([en, ar]) => (
                <span key={en} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1"><Lock size={12} /> {lang === 'ar' ? ar : en}</span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[[t(lang,'Users','المستخدمون'), Users], [t(lang,'Analytics','التحليلات'), BarChart3], [t(lang,'Server','السيرفر'), Server], [t(lang,'Security','الأمان'), ShieldCheck]].map(([label, Icon]) => {
              const I = Icon as typeof Users;
              return (
                <div key={label as string} className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
                  <I size={17} className="text-mint-400" />
                  <p className="mt-2 text-xs text-slate-300">{label as string}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:px-6">
          <p>© {new Date().getFullYear()} CAREERX. {t(lang, 'Demo companies and jobs are labelled as sample data.', 'الشركات والوظائف التجريبية معلّمة كبيانات تجريبية.')}</p>
          <div className="flex gap-4">
            <Link href="/login" className="hover:text-slate-800">{t(lang, "Sign in", "تسجيل الدخول")}</Link>
            <Link href="/register" className="hover:text-slate-800">{t(lang, "Create account", "إنشاء حساب")}</Link>
            <Link href="/verify" className="hover:text-slate-800">{t(lang, "Verify a certificate", "تحقق من شهادة")}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

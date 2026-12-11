import type { Job } from '@prisma/client';
import { getLang } from "@/lib/lang-server";
import { t } from "@/lib/i18n";
import { enumLabel } from '@/lib/utils';

export async function JobForm({ action, job, submitLabel }: { action: (formData: FormData) => Promise<void>; job?: Job; submitLabel: string }) {
  const lang = await getLang();
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      {job ? <input type="hidden" name="id" value={job.id} /> : null}
      <div className="sm:col-span-2">
        <label className="label" htmlFor="title">{t(lang, "Job title", "المسمى الوظيفي")}</label>
        <input id="title" name="title" className="input" required defaultValue={job?.title ?? ''} placeholder={t(lang, "Junior Frontend Developer", "مطور واجهات مبتدئ")} />
      </div>
      <div>
        <label className="label" htmlFor="category">{t(lang, "Category", "التصنيف")}</label>
        <input id="category" name="category" className="input" required defaultValue={job?.category ?? ''} placeholder={t(lang, "Engineering", "هندسة")} />
      </div>
      <div>
        <label className="label" htmlFor="location">{t(lang, "Location", "المكان")}</label>
        <input id="location" name="location" className="input" required defaultValue={job?.location ?? ''} placeholder="Cairo, Egypt" />
      </div>
      <div>
        <label className="label" htmlFor="employmentType">{t(lang, "Employment type", "نوع التوظيف")}</label>
        <select id="employmentType" name="employmentType" className="select" defaultValue={job?.employmentType ?? 'FULL_TIME'}>
          {['FULL_TIME', 'PART_TIME', 'INTERNSHIP', 'CONTRACT', 'FREELANCE'].map((t) => <option key={t} value={t}>{enumLabel(t, lang)}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="experienceLevel">{t(lang, "Experience level", "مستوى الخبرة")}</label>
        <select id="experienceLevel" name="experienceLevel" className="select" defaultValue={job?.experienceLevel ?? 'ENTRY'}>
          {['INTERN', 'ENTRY', 'MID', 'SENIOR', 'LEAD'].map((l) => <option key={l} value={l}>{enumLabel(l.toUpperCase(), lang)}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="salaryMin">{t(lang, "Salary from (monthly)", "الراتب من (شهري)")}</label>
        <input id="salaryMin" name="salaryMin" type="number" min="0" className="input" defaultValue={job?.salaryMin ?? ''} />
      </div>
      <div>
        <label className="label" htmlFor="salaryMax">{t(lang, "Salary to (monthly)", "الراتب لحد (شهري)")}</label>
        <input id="salaryMax" name="salaryMax" type="number" min="0" className="input" defaultValue={job?.salaryMax ?? ''} />
      </div>
      <div>
        <label className="label" htmlFor="currency">{t(lang, "Currency", "العملة")}</label>
        <input id="currency" name="currency" className="input" defaultValue={job?.currency ?? 'EGP'} maxLength={3} />
      </div>
      <div className="flex items-end gap-4 pb-2">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" name="remote" value="1" defaultChecked={job?.remote ?? false} className="h-4 w-4" /> {t(lang, "Remote", "عن بعد")}
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" name={t(lang, "publish", "نشر")} value="1" defaultChecked={job?.status === 'PUBLISHED'} className="h-4 w-4" /> {t(lang, "Publish now", "انشر دلوقتي")}
        </label>
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="description">{t(lang, "Description", "الوصف")}</label>
        <textarea id="description" name="description" className="textarea" rows={5} required defaultValue={job?.description ?? ''} />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="responsibilities">{t(lang, "Responsibilities", "المسؤوليات")}</label>
        <textarea id="responsibilities" name="responsibilities" className="textarea" rows={3} defaultValue={job?.responsibilities ?? ''} />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="requirements">{t(lang, "Requirements", "المتطلبات")}</label>
        <textarea id="requirements" name="requirements" className="textarea" rows={3} defaultValue={job?.requirements ?? ''} />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="skills">{t(lang, "Skills (comma separated)", "المهارات (مفصولة بفاصلة)")}</label>
        <input id="skills" name="skills" className="input" defaultValue={job?.skillsCsv ?? ''} placeholder="React, TypeScript, Git" />
      </div>
      <div className="sm:col-span-2"><button className="btn-primary w-full">{submitLabel}</button></div>
    </form>
  );
}

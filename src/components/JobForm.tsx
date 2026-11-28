import type { Job } from '@prisma/client';

export function JobForm({ action, job, submitLabel }: { action: (formData: FormData) => Promise<void>; job?: Job; submitLabel: string }) {
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      {job ? <input type="hidden" name="id" value={job.id} /> : null}
      <div className="sm:col-span-2">
        <label className="label" htmlFor="title">Job title</label>
        <input id="title" name="title" className="input" required defaultValue={job?.title ?? ''} placeholder="Junior Frontend Developer" />
      </div>
      <div>
        <label className="label" htmlFor="category">Category</label>
        <input id="category" name="category" className="input" required defaultValue={job?.category ?? ''} placeholder="Engineering" />
      </div>
      <div>
        <label className="label" htmlFor="location">Location</label>
        <input id="location" name="location" className="input" required defaultValue={job?.location ?? ''} placeholder="Cairo, Egypt" />
      </div>
      <div>
        <label className="label" htmlFor="employmentType">Employment type</label>
        <select id="employmentType" name="employmentType" className="select" defaultValue={job?.employmentType ?? 'FULL_TIME'}>
          {['FULL_TIME', 'PART_TIME', 'INTERNSHIP', 'CONTRACT', 'FREELANCE'].map((t) => <option key={t} value={t}>{t.replace('_', ' ').toLowerCase()}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="experienceLevel">Experience level</label>
        <select id="experienceLevel" name="experienceLevel" className="select" defaultValue={job?.experienceLevel ?? 'ENTRY'}>
          {['INTERN', 'ENTRY', 'MID', 'SENIOR', 'LEAD'].map((l) => <option key={l} value={l}>{l.toLowerCase()}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="salaryMin">Salary from (monthly)</label>
        <input id="salaryMin" name="salaryMin" type="number" min="0" className="input" defaultValue={job?.salaryMin ?? ''} />
      </div>
      <div>
        <label className="label" htmlFor="salaryMax">Salary to (monthly)</label>
        <input id="salaryMax" name="salaryMax" type="number" min="0" className="input" defaultValue={job?.salaryMax ?? ''} />
      </div>
      <div>
        <label className="label" htmlFor="currency">Currency</label>
        <input id="currency" name="currency" className="input" defaultValue={job?.currency ?? 'EGP'} maxLength={3} />
      </div>
      <div className="flex items-end gap-4 pb-2">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" name="remote" value="1" defaultChecked={job?.remote ?? false} className="h-4 w-4" /> Remote
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" name="publish" value="1" defaultChecked={job?.status === 'PUBLISHED'} className="h-4 w-4" /> Publish now
        </label>
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="description">Description</label>
        <textarea id="description" name="description" className="textarea" rows={5} required defaultValue={job?.description ?? ''} />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="responsibilities">Responsibilities</label>
        <textarea id="responsibilities" name="responsibilities" className="textarea" rows={3} defaultValue={job?.responsibilities ?? ''} />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="requirements">Requirements</label>
        <textarea id="requirements" name="requirements" className="textarea" rows={3} defaultValue={job?.requirements ?? ''} />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="skills">Skills (comma separated)</label>
        <input id="skills" name="skills" className="input" defaultValue={job?.skillsCsv ?? ''} placeholder="React, TypeScript, Git" />
      </div>
      <div className="sm:col-span-2"><button className="btn-primary w-full">{submitLabel}</button></div>
    </form>
  );
}

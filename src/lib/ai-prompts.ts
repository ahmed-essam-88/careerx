export type AiTool =
  | 'cv-review' | 'jd-analysis' | 'skills-gap' | 'interview-prep'
  | 'bio-writer' | 'career-path' | 'learning-plan' | 'cover-letter';

export const AI_TOOLS: Array<{ id: AiTool; title: string; description: string; icon: string }> = [
  { id: 'cv-review', title: 'CV feedback', description: 'Structured review of your CV against a target role.', icon: 'FileCheck2' },
  { id: 'jd-analysis', title: 'Job description analysis', description: 'What a posting really asks for and how you match.', icon: 'ScanSearch' },
  { id: 'skills-gap', title: 'Skills gap analysis', description: 'Missing skills ranked by impact, with free ways to close them.', icon: 'Target' },
  { id: 'interview-prep', title: 'Interview preparation', description: 'Likely questions and answer outlines built from your profile.', icon: 'MessagesSquare' },
  { id: 'bio-writer', title: 'Professional bio', description: 'Short, medium and long bios from facts you supply.', icon: 'PenLine' },
  { id: 'career-path', title: 'Career path ideas', description: 'Realistic next roles with the reasoning behind each.', icon: 'Compass' },
  { id: 'learning-plan', title: 'Learning plan', description: 'A week-by-week plan using only free resources.', icon: 'CalendarCheck2' },
  { id: 'cover-letter', title: 'Cover letter', description: 'A letter grounded in your real experience, never invented.', icon: 'Mail' },
];

const SYSTEM = `You are CAREERX's career assistant, used by students, graduates and job seekers.

Hard rules:
- Use ONLY the facts inside the CANDIDATE DATA and JOB DATA blocks. Never invent employers, job titles, dates, degrees, certifications, metrics or skills.
- If a fact needed for a strong answer is missing, write a bracketed placeholder like [add: measurable result] instead of guessing.
- Never promise a job, salary or outcome. Never state that a requirement is met when the data does not show it.
- Explain your reasoning in plain language a 20-year-old graduate can act on.
- Answer in Markdown with short headings and bullet points. No preamble, no filler.`;

const clip = (text: string, max = 6000) => (text.length > max ? `${text.slice(0, max)}\n[truncated]` : text);

export function buildPrompt(tool: AiTool, input: Record<string, string | undefined>): { system: string; user: string } {
  const candidate = clip(input.candidateData ?? 'No profile data provided.', 7000);
  const job = clip(input.jobData ?? '', 4000);
  const extra = clip(input.extra ?? '', 2000);

  const blocks = (body: string) => `CANDIDATE DATA\n"""\n${candidate}\n"""\n${job ? `\nJOB DATA\n"""\n${job}\n"""\n` : ''}${extra ? `\nEXTRA CONTEXT\n"""\n${extra}\n"""\n` : ''}\n${body}`;

  switch (tool) {
    case 'cv-review':
      return {
        system: SYSTEM,
        user: blocks(`Review this candidate's CV for the target role${input.targetRole ? ` (${input.targetRole})` : ''}.
Return:
1. **Overall fit** - one paragraph, honest.
2. **Strengths** - 3-5 bullets that quote or reference the CV.
3. **Gaps and risks** - what a recruiter would question.
4. **Rewrite suggestions** - before/after for the 3 weakest bullets.
5. **Score** - a 0-100 readiness score with a one-line justification.`),
      };
    case 'jd-analysis':
      return {
        system: SYSTEM,
        user: blocks(`Analyse the job posting and compare it with the candidate.
Return:
1. **What the employer really wants** - 5 bullets, separating must-haves from nice-to-haves.
2. **Match table** - | Requirement | Evidence in profile | Status (met / partial / missing) |. Use "missing" honestly.
3. **Keywords** the candidate should use in the application.
4. **Two questions to ask** the employer.
5. **Fit score** 0-100 with justification.`),
      };
    case 'skills-gap':
      return {
        system: SYSTEM,
        user: blocks(`Compare the candidate's current skills with the target role${input.targetRole ? ` (${input.targetRole})` : ''}.
Return a table: | Skill | Current level | Needed level | Priority | Free way to learn | - then a 3-step plan for the next 30 days. Only suggest genuinely free resources (documentation, freeCodeCamp, MDN, CS50, YouTube channels, open courseware). Do not invent course names.`),
      };
    case 'interview-prep':
      return {
        system: SYSTEM,
        user: blocks(`Prepare the candidate for an interview for ${input.targetRole || 'the target role'}.
Return:
1. **Likely questions** - 8 questions, mixing behavioural and technical for this role.
2. **Answer outlines** - for each, a STAR outline that references the candidate's real projects only, with [add: ...] where evidence is missing.
3. **Questions to ask them** - 3.
4. **Logistics checklist** - 5 items.`),
      };
    case 'bio-writer':
      return {
        system: SYSTEM,
        user: blocks(`Write three professional bios from the candidate data: **Short (40 words)**, **Medium (90 words)** and **Long (160 words)**. First person, confident, no clichés, no invented facts. If a detail is missing, use a placeholder rather than inventing it.`),
      };
    case 'career-path':
      return {
        system: SYSTEM,
        user: blocks(`Suggest three realistic next roles for this candidate.
For each: role title, why it fits (referencing actual profile evidence), the 2-3 skills to strengthen, expected search difficulty (low/medium/high) and one concrete next step this week. End with a short note on which path you would pick first and why.`),
      };
    case 'learning-plan':
      return {
        system: SYSTEM,
        user: blocks(`Build a week-by-week learning plan${input.weeks ? ` of ${input.weeks} weeks` : ' of 8 weeks'}${input.hoursPerWeek ? ` at about ${input.hoursPerWeek} hours per week` : ''} to close the gaps for ${input.targetRole || 'the target role'}.
Return a table: | Week | Focus | Free resource | Deliverable |. Every resource must be free and real. Finish with how the candidate can prove progress (portfolio piece, certificate from a free provider, project).`),
      };
    case 'cover-letter':
      return {
        system: SYSTEM,
        user: blocks(`Write a cover letter (max 280 words) for this job.
Rules: use only real evidence from the candidate data; mirror the job's language; no invented achievements; no "I am writing to apply" opener. Leave [add: ...] placeholders for anything that would require a fact not present. After the letter, list the placeholders you used and why.`),
      };
    default:
      return { system: SYSTEM, user: blocks('Give the candidate three concrete, useful next steps.') };
  }
}

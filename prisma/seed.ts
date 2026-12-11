import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const hash = (password: string) => bcrypt.hash(password, 11);

const SKILLS: Array<[string, string]> = [
  ['JavaScript', 'Engineering'], ['TypeScript', 'Engineering'], ['React', 'Engineering'], ['Next.js', 'Engineering'],
  ['Node.js', 'Engineering'], ['Python', 'Engineering'], ['SQL', 'Data'], ['PostgreSQL', 'Data'],
  ['Data analysis', 'Data'], ['Excel', 'Data'], ['Power BI', 'Data'], ['Machine learning', 'Data'],
  ['UI design', 'Design'], ['Figma', 'Design'], ['UX research', 'Design'], ['Accessibility', 'Design'],
  ['Product management', 'Product'], ['Agile / Scrum', 'Product'], ['Technical writing', 'Communication'],
  ['English', 'Communication'], ['Arabic', 'Communication'], ['Customer support', 'Operations'],
  ['Digital marketing', 'Marketing'], ['SEO', 'Marketing'], ['Content writing', 'Marketing'],
  ['Docker', 'DevOps'], ['Git', 'DevOps'], ['Linux', 'DevOps'], ['Testing', 'Engineering'], ['Project management', 'Product'],
];

const ASSESSMENTS = [
  {
    skill: 'JavaScript', title: 'JavaScript fundamentals',
    description: 'Ten-minute check of the core language: scope, types, async and arrays.',
    questions: [
      { q: 'What does `typeof null` return?', options: ['"null"', '"object"', '"undefined"', '"number"'], answer: 1, explain: 'This is a long-standing JavaScript quirk.' },
      { q: 'Which declaration is block scoped?', options: ['var', 'let', 'function', 'global'], answer: 1, explain: 'let and const are block scoped.' },
      { q: 'What does `Array.prototype.map` return?', options: ['The original array', 'A new array', 'undefined', 'A number'], answer: 1, explain: 'map creates a new array of the same length.' },
      { q: 'Which value is falsy?', options: ['"0"', '[]', '0', '{}'], answer: 2, explain: 'Only 0, "", null, undefined, NaN and false are falsy.' },
      { q: 'What is a Promise?', options: ['A synchronous callback', 'An object representing a future value', 'A CSS feature', 'A loop'], answer: 1, explain: 'Promises represent eventual completion.' },
      { q: '`===` differs from `==` because it…', options: ['is faster', 'compares types too', 'only works on numbers', 'is deprecated'], answer: 1, explain: 'Strict equality avoids coercion.' },
      { q: 'Which method adds to the end of an array?', options: ['shift', 'unshift', 'push', 'pop'], answer: 2, explain: 'push appends.' },
      { q: 'What is a closure?', options: ['A closed loop', 'A function remembering its lexical scope', 'A CSS rule', 'A network request'], answer: 1, explain: 'Functions keep access to their defining scope.' },
    ],
  },
  {
    skill: 'SQL', title: 'SQL essentials',
    description: 'Filtering, joins and aggregation for analyst roles.',
    questions: [
      { q: 'Which clause filters rows before grouping?', options: ['HAVING', 'WHERE', 'ORDER BY', 'LIMIT'], answer: 1, explain: 'WHERE runs before GROUP BY; HAVING runs after.' },
      { q: 'INNER JOIN returns…', options: ['All rows from both tables', 'Rows matching in both tables', 'Only left rows', 'Only right rows'], answer: 1, explain: 'It keeps matching pairs only.' },
      { q: 'Which function counts rows?', options: ['SUM()', 'COUNT()', 'AVG()', 'MAX()'], answer: 1, explain: 'COUNT counts rows or non-null values.' },
      { q: 'Which statement changes existing rows?', options: ['INSERT', 'UPDATE', 'SELECT', 'CREATE'], answer: 1, explain: 'UPDATE modifies rows.' },
      { q: 'A primary key must be…', options: ['a number', 'unique and not null', 'a foreign key', 'indexed only'], answer: 1, explain: 'Uniqueness and non-null are required.' },
      { q: 'ORDER BY sorts…', options: ['before filtering', 'after grouping and filtering', 'only numbers', 'only text'], answer: 1, explain: 'Sorting is one of the last steps.' },
    ],
  },
  {
    skill: 'React', title: 'React fundamentals',
    description: 'Components, props, state and hooks.',
    questions: [
      { q: 'What are props?', options: ['Internal state', 'Read-only inputs from a parent', 'Global variables', 'CSS classes'], answer: 1, explain: 'Props flow down and are read-only.' },
      { q: 'Which hook stores local state?', options: ['useEffect', 'useState', 'useMemo', 'useRef'], answer: 1, explain: 'useState holds component state.' },
      { q: 'A key in a list should be…', options: ['the array index always', 'stable and unique', 'random', 'optional'], answer: 1, explain: 'Stable keys keep identity across renders.' },
      { q: 'useEffect with [] runs…', options: ['every render', 'once after mount', 'never', 'only on unmount'], answer: 1, explain: 'An empty dependency array runs once.' },
      { q: 'Lifting state up means…', options: ['moving state to a shared parent', 'deleting state', 'using Redux', 'calling an API'], answer: 0, explain: 'Shared state moves to the closest common parent.' },
      { q: 'JSX is…', options: ['HTML', 'syntax that compiles to function calls', 'a CSS preprocessor', 'a database'], answer: 1, explain: 'JSX compiles to createElement calls.' },
    ],
  },
];

const RESOURCES: Array<[string, string, string, string, string, string, string]> = [
  ['freeCodeCamp Responsive Web Design', 'freeCodeCamp', 'https://www.freecodecamp.org/learn/2022/responsive-web-design/', 'HTML/CSS', 'BEGINNER', 'COURSE', 'Hands-on certification, entirely free.'],
  ['JavaScript.info', 'javascript.info', 'https://javascript.info/', 'JavaScript', 'BEGINNER', 'DOCS', 'Modern JavaScript tutorial from basics to advanced.'],
  ['MDN JavaScript guide', 'MDN', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', 'JavaScript', 'BEGINNER', 'DOCS', 'Reference documentation maintained by Mozilla.'],
  ['React documentation', 'React', 'https://react.dev/learn', 'React', 'BEGINNER', 'DOCS', 'Official tutorials and reference.'],
  ['Next.js Learn', 'Vercel', 'https://nextjs.org/learn', 'Next.js', 'INTERMEDIATE', 'COURSE', 'Build a full-stack app step by step.'],
  ['Node.js documentation', 'Node.js', 'https://nodejs.org/en/learn', 'Node.js', 'BEGINNER', 'DOCS', 'Official guides.'],
  ['CS50x', 'Harvard', 'https://cs50.harvard.edu/x/', 'Python', 'BEGINNER', 'COURSE', 'Harvard introduction to computer science, free to audit.'],
  ['Python for Everybody', 'py4e', 'https://www.py4e.com/', 'Python', 'BEGINNER', 'COURSE', 'Free textbook, videos and exercises.'],
  ['SQLBolt', 'SQLBolt', 'https://sqlbolt.com/', 'SQL', 'BEGINNER', 'PRACTICE', 'Interactive SQL lessons in the browser.'],
  ['PostgreSQL tutorial', 'PostgreSQL Tutorial', 'https://www.postgresqltutorial.com/', 'PostgreSQL', 'BEGINNER', 'DOCS', 'Practical Postgres guides.'],
  ['Kaggle Learn', 'Kaggle', 'https://www.kaggle.com/learn', 'Data analysis', 'BEGINNER', 'COURSE', 'Short free courses with notebooks.'],
  ['Microsoft Excel training', 'Microsoft', 'https://support.microsoft.com/en-us/excel', 'Excel', 'BEGINNER', 'DOCS', 'Official Excel training.'],
  ['Power BI learning paths', 'Microsoft Learn', 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi', 'Power BI', 'INTERMEDIATE', 'COURSE', 'Free Microsoft learning paths.'],
  ['fast.ai Practical Deep Learning', 'fast.ai', 'https://course.fast.ai/', 'Machine learning', 'INTERMEDIATE', 'COURSE', 'Free course, runs on free notebooks.'],
  ['Google Machine Learning Crash Course', 'Google', 'https://developers.google.com/machine-learning/crash-course', 'Machine learning', 'BEGINNER', 'COURSE', 'Free with interactive exercises.'],
  ['Figma Learn', 'Figma', 'https://help.figma.com/hc/en-us/categories/360002051613-Getting-started', 'Figma', 'BEGINNER', 'DOCS', 'Free design tool and official tutorials.'],
  ['Refactoring UI resources', 'Refactoring UI', 'https://www.refactoringui.com/', 'UI design', 'INTERMEDIATE', 'BOOK', 'Free articles; paid book is optional.'],
  ['Web Content Accessibility Guidelines', 'W3C', 'https://www.w3.org/WAI/standards-guidelines/wcag/', 'Accessibility', 'INTERMEDIATE', 'DOCS', 'The standard for accessible interfaces.'],
  ['Atlassian Agile Coach', 'Atlassian', 'https://www.atlassian.com/agile', 'Agile / Scrum', 'BEGINNER', 'DOCS', 'Free guides on agile practice.'],
  ['Google Digital Garage', 'Google', 'https://learndigital.withgoogle.com/digitalgarage', 'Digital marketing', 'BEGINNER', 'COURSE', 'Free marketing courses and certificates.'],
  ['Google SEO starter guide', 'Google', 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide', 'SEO', 'BEGINNER', 'DOCS', 'Official search optimisation guide.'],
  ['Docker getting started', 'Docker', 'https://docs.docker.com/get-started/', 'Docker', 'INTERMEDIATE', 'DOCS', 'Official Docker tutorials.'],
  ['Pro Git', 'git-scm', 'https://git-scm.com/book/en/v2', 'Git', 'BEGINNER', 'BOOK', 'Free, complete Git book.'],
  ['Linux Journey', 'Linux Journey', 'https://linuxjourney.com/', 'Linux', 'BEGINNER', 'COURSE', 'Free lessons from beginner to advanced.'],
  ['Test Automation University', 'Applitools', 'https://testautomationu.applitools.com/', 'Testing', 'INTERMEDIATE', 'COURSE', 'Free testing courses.'],
  ['Google Project Management certificate (audit)', 'Coursera', 'https://www.coursera.org/professional-certificates/google-project-management', 'Project management', 'BEGINNER', 'COURSE', 'Audit the course material for free.'],
  ['Technical Writing One', 'Google', 'https://developers.google.com/tech-writing/one', 'Technical writing', 'BEGINNER', 'COURSE', 'Free technical writing course.'],
  ['BBC Learning English', 'BBC', 'https://www.bbc.co.uk/learningenglish/', 'English', 'BEGINNER', 'COURSE', 'Free lessons and audio.'],
];

const COMPANIES = [
  { name: 'Nile Labs', tagline: 'Product studio building fintech tools', industry: 'Software', size: '11-50', location: 'Cairo, Egypt', color: '#2442d8' },
  { name: 'Cairo Insights', tagline: 'Data and analytics consultancy', industry: 'Data & Analytics', size: '51-200', location: 'Cairo, Egypt', color: '#0f766e' },
  { name: 'Delta Studio', tagline: 'Design partner for startups', industry: 'Design', size: '1-10', location: 'Alexandria, Egypt', color: '#7c3aed' },
  { name: 'Sahara Cloud', tagline: 'Managed cloud for regional SMEs', industry: 'Cloud infrastructure', size: '51-200', location: 'Remote', color: '#b45309' },
  { name: 'Alexandria Robotics', tagline: 'Automation for warehouses', industry: 'Hardware', size: '11-50', location: 'Alexandria, Egypt', color: '#be123c' },
];

const JOBS = [
  { company: 'Nile Labs', title: 'Junior Frontend Developer', category: 'Engineering', level: 'ENTRY', type: 'FULL_TIME', location: 'Cairo, Egypt', remote: true, skills: 'JavaScript,React,TypeScript,Git', salary: [18000, 26000], desc: 'Join a small product team shipping a payments dashboard used by Egyptian SMEs. You will work with designers and a senior engineer on real features from week one.' },
  { company: 'Nile Labs', title: 'Backend Engineer (Node.js)', category: 'Engineering', level: 'MID', type: 'FULL_TIME', location: 'Cairo, Egypt', remote: true, skills: 'Node.js,PostgreSQL,SQL,Docker', salary: [30000, 45000], desc: 'Own services behind our payments API: design schemas, build endpoints, and keep the platform reliable.' },
  { company: 'Cairo Insights', title: 'Data Analyst', category: 'Data', level: 'ENTRY', type: 'FULL_TIME', location: 'Cairo, Egypt', remote: false, skills: 'SQL,Excel,Data analysis,Power BI', salary: [15000, 22000], desc: 'Turn client data into dashboards and decisions. You will work with two senior analysts and present findings to clients.' },
  { company: 'Cairo Insights', title: 'Junior Data Scientist', category: 'Data', level: 'MID', type: 'FULL_TIME', location: 'Cairo, Egypt', remote: true, skills: 'Python,Machine learning,SQL', salary: [28000, 40000], desc: 'Build and evaluate models for demand forecasting and customer segmentation.' },
  { company: 'Delta Studio', title: 'Product Designer', category: 'Design', level: 'MID', type: 'FULL_TIME', location: 'Alexandria, Egypt', remote: false, skills: 'Figma,UI design,UX research', salary: [22000, 32000], desc: 'Design mobile-first products for early-stage clients, from discovery to handoff.' },
  { company: 'Delta Studio', title: 'UI Design Intern', category: 'Design', level: 'INTERN', type: 'INTERNSHIP', location: 'Alexandria, Egypt', remote: true, skills: 'Figma,UI design', salary: [6000, 9000], desc: 'A three-month paid internship with mentorship and a real portfolio project.' },
  { company: 'Sahara Cloud', title: 'DevOps Engineer', category: 'Engineering', level: 'SENIOR', type: 'FULL_TIME', location: 'Remote', remote: true, skills: 'Linux,Docker,PostgreSQL,Git', salary: [45000, 65000], desc: 'Own infrastructure for regional customers: containers, backups, monitoring and incident response.' },
  { company: 'Sahara Cloud', title: 'Technical Support Specialist', category: 'Operations', level: 'ENTRY', type: 'FULL_TIME', location: 'Remote', remote: true, skills: 'Customer support,English,Linux', salary: [12000, 17000], desc: 'Help customers deploy and troubleshoot, with a clear path into engineering.' },
  { company: 'Alexandria Robotics', title: 'Embedded Software Engineer', category: 'Engineering', level: 'MID', type: 'FULL_TIME', location: 'Alexandria, Egypt', remote: false, skills: 'Python,Linux,Testing', salary: [26000, 38000], desc: 'Write firmware and control software for warehouse robots.' },
  { company: 'Alexandria Robotics', title: 'Product Manager', category: 'Product', level: 'MID', type: 'FULL_TIME', location: 'Alexandria, Egypt', remote: false, skills: 'Product management,Agile / Scrum,English', salary: [30000, 45000], desc: 'Own the roadmap for our picking automation line, working closely with hardware and customers.' },
  { company: 'Cairo Insights', title: 'Marketing Content Writer', category: 'Marketing', level: 'ENTRY', type: 'PART_TIME', location: 'Remote', remote: true, skills: 'Content writing,SEO,English', salary: [8000, 12000], desc: 'Write case studies and SEO articles about data work for a B2B audience.' },
  { company: 'Nile Labs', title: 'QA Engineer', category: 'Engineering', level: 'ENTRY', type: 'CONTRACT', location: 'Remote', remote: true, skills: 'Testing,JavaScript,Git', salary: [15000, 22000], desc: 'Build and run the test suite for our web apps; six-month contract with extension likely.' },
];

async function main() {
  console.log('Seeding CAREERX...');

  const settings: Record<string, string> = {
    'site.name': 'CAREERX',
    'site.tagline': 'The career platform that works as hard as you do.',
    'site.supportEmail': 'support@careerx.local',
    'payments.enabled': 'true',
    'payments.currency': 'EGP',
    'payments.bankName': '',
    'payments.accountName': '',
    'payments.accountNumber': '',
    'payments.iban': '',
    'payments.instructions': 'Transfer the plan amount, then paste the transfer reference. An administrator verifies it and activates the plan.',
    'payments.revenueAccount': '',
    'jobs.autoPublish': 'false',
  };
  for (const [key, value] of Object.entries(settings)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }

  await prisma.plan.upsert({
    where: { code: 'FREE' },
    update: {},
    create: {
      code: 'FREE', name: 'Starter', priceCents: 0, currency: 'EGP',
      featuresJson: JSON.stringify(['20 assistant runs per month', '2 saved CVs', 'Unlimited applications', 'Skills assessments and certificates']),
      aiRunsPerMonth: 20, cvLimit: 2, jobPostsLimit: 1,
    },
  });
  await prisma.plan.upsert({
    where: { code: 'PREMIUM' },
    update: {},
    create: {
      code: 'PREMIUM', name: 'Premium', priceCents: 24900, currency: 'EGP',
      featuresJson: JSON.stringify(['400 assistant runs per month', '30 saved CVs', 'Priority support', 'Employer listing credits']),
      aiRunsPerMonth: 400, cvLimit: 30, jobPostsLimit: 10,
    },
  });

  for (const [name, category] of SKILLS) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    await prisma.skill.upsert({ where: { slug }, update: {}, create: { name, slug, category } });
  }

  for (const assessment of ASSESSMENTS) {
    const skill = await prisma.skill.findUnique({ where: { slug: assessment.skill.toLowerCase().replace(/[^a-z0-9]+/g, '-') } });
    if (!skill) continue;
    const existing = await prisma.assessment.findFirst({ where: { skillId: skill.id, title: assessment.title } });
    if (existing) continue;
    await prisma.assessment.create({
      data: {
        skillId: skill.id, title: assessment.title, description: assessment.description, passScore: 70,
        questionsJson: JSON.stringify(assessment.questions),
      },
    });
  }

  const slugOf = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  for (const [title, provider, url, skillName, level, format, description] of RESOURCES) {
    const existing = await prisma.learningResource.findFirst({ where: { title } });
    if (existing) continue;
    const linkedSkill = await prisma.skill.findUnique({ where: { slug: slugOf(skillName) } });
    await prisma.learningResource.create({
      data: { title, provider, url, level, format, description, free: true, skillSlug: linkedSkill?.slug ?? null },
    });
  }

  const adminEmail = (process.env.ADMIN_EMAIL ?? 'admin@careerx.local').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? (process.env.NODE_ENV === 'production' ? '' : 'CareerX-Admin-2026');
  if (adminPassword) {
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: { role: 'ADMIN' },
      create: {
        email: adminEmail, name: process.env.ADMIN_NAME ?? 'CAREERX Admin', role: 'ADMIN',
        passwordHash: await hash(adminPassword), emailVerified: true, profile: { create: {} },
        subscription: { create: { planCode: 'PREMIUM', status: 'ACTIVE', source: 'SEED' } },
      },
    });
  }

  const demoEmail = 'demo@careerx.local';
  const demo = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {},
    create: {
      email: demoEmail, name: 'Demo Candidate', role: 'USER', emailVerified: true,
      headline: 'Junior frontend developer', location: 'Alexandria, Egypt', phone: '+20 100 000 0000',
      summary: 'Frontend developer focused on React and TypeScript. I like shipping small, useful products and measuring whether they work.',
      githubUrl: 'https://github.com/example', passwordHash: await hash('Demo-Candidate-2026'),
      profile: {
        create: {
          educationJson: JSON.stringify([{ school: 'Alexandria University', degree: 'BSc', field: 'Computer Science', start: '2022', end: '2026', grade: '3.4/4', details: '' }]),
          experienceJson: JSON.stringify([{ company: 'Freelance', role: 'Frontend developer', location: 'Remote', start: '2025', end: '', current: true, bullets: ['Built a booking flow in React that cut drop-off from 41% to 22%', 'Shipped a design system with 18 components'] }]),
          projectsJson: JSON.stringify([{ name: 'CAREERX demo project', description: 'A job tracker built with Next.js and SQLite.', tech: 'Next.js, TypeScript', link: '' }]),
          languagesJson: JSON.stringify([{ name: 'Arabic', level: 'Native' }, { name: 'English', level: 'Professional' }]),
          interestsJson: JSON.stringify(['Football', 'Open source']),
        },
      },
      subscription: { create: { planCode: 'FREE', status: 'ACTIVE', source: 'SEED' } },
    },
  });

  const employerEmail = 'employer@careerx.local';
  const employer = await prisma.user.upsert({
    where: { email: employerEmail },
    update: {},
    create: {
      email: employerEmail, name: 'Demo Employer', role: 'USER', emailVerified: true,
      passwordHash: await hash('Demo-Employer-2026'), profile: { create: {} },
      subscription: { create: { planCode: 'PREMIUM', status: 'ACTIVE', source: 'SEED' } },
    },
  });

  const companies: Record<string, string> = {};
  for (const company of COMPANIES) {
    const slug = company.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const existing = await prisma.company.findUnique({ where: { slug } });
    const record = existing ?? await prisma.company.create({
      data: {
        name: company.name, slug, tagline: company.tagline, industry: company.industry, size: company.size,
        location: company.location, logoColor: company.color, isSample: true,
        verificationStatus: company.name === 'Nile Labs' ? 'VERIFIED' : 'PENDING',
        about: `${company.name} is sample company data seeded for evaluation of CAREERX.`,
        website: 'https://example.com',
      },
    });
    companies[company.name] = record.id;
  }

  const firstCompanyId = companies['Nile Labs'];
  const membership = await prisma.companyMember.findFirst({ where: { companyId: firstCompanyId, userId: employer.id } });
  if (!membership) {
    await prisma.companyMember.create({ data: { companyId: firstCompanyId, userId: employer.id, role: 'OWNER' } });
  }

  const jobIds: string[] = [];
  for (const job of JOBS) {
    const companyId = companies[job.company];
    if (!companyId) continue;
    const existing = await prisma.job.findFirst({ where: { companyId, title: job.title } });
    const record = existing ?? await prisma.job.create({
      data: {
        companyId, title: job.title, category: job.category, employmentType: job.type, experienceLevel: job.level,
        location: job.location, remote: job.remote, skillsCsv: job.skills, description: job.desc,
        requirements: 'Please include a CV and a short note on relevant work. Sample listing for evaluation.',
        responsibilities: 'Work with the team on the responsibilities described above.',
        salaryMin: job.salary[0], salaryMax: job.salary[1], currency: 'EGP', status: 'PUBLISHED',
        isSample: true, featured: job.title === 'Junior Frontend Developer', postedById: employer.id,
      },
    });
    jobIds.push(record.id);
  }

  if (jobIds.length > 0) {
    const existingApp = await prisma.application.findUnique({ where: { jobId_userId: { jobId: jobIds[0], userId: demo.id } } });
    if (!existingApp) {
      const app = await prisma.application.create({
        data: {
          jobId: jobIds[0], userId: demo.id, coverLetter: 'Sample application seeded for the demo account.',
          status: 'REVIEWING', isSample: true,
          events: {
            create: [
              { status: 'SUBMITTED', note: 'Application submitted', actorId: demo.id },
              { status: 'REVIEWING', note: 'Hiring team opened the application', actorId: employer.id },
            ],
          },
        },
      });
      await prisma.message.create({ data: { applicationId: app.id, senderId: employer.id, recipientId: demo.id, body: 'Thanks for applying - could you share a link to a recent project?' } });
    }
  }

  for (const [slug, level] of [['javascript', 3], ['react', 3], ['git', 2]] as Array<[string, number]>) {
    const skill = await prisma.skill.findUnique({ where: { slug } });
    if (!skill) continue;
    await prisma.userSkill.upsert({
      where: { userId_skillId: { userId: demo.id, skillId: skill.id } },
      update: {},
      create: { userId: demo.id, skillId: skill.id, level, source: 'SELF' },
    });
  }

  console.log('Seed complete.');
  console.log(`Admin: ${adminEmail}${adminPassword ? '' : ' (no password set - set ADMIN_PASSWORD)'}`);
  console.log('Demo candidate: demo@careerx.local / Demo-Candidate-2026');
  console.log('Demo employer: employer@careerx.local / Demo-Employer-2026');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

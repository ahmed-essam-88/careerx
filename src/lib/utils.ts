export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
}

export function csvToList(csv: string | null | undefined): string[] {
  if (!csv) return [];
  return csv
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function listToCsv(list: string[]): string {
  return Array.from(new Set(list.map((s) => s.trim()).filter(Boolean))).join(',');
}

export function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function formatMoney(cents: number, currency = 'EGP'): string {
  const amount = cents / 100;
  try {
    return new Intl.NumberFormat('en-EG', { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return '—';
  const d = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(d);
}

export function formatDateTime(value: Date | string | null | undefined): string {
  if (!value) return '—';
  const d = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(d);
}

export function timeAgo(value: Date | string, lang: 'en' | 'ar' = 'en'): string {
  const d = typeof value === 'string' ? new Date(value) : value;
  const diff = Date.now() - d.getTime();
  const mins = Math.round(diff / 60000);
  const hours = Math.round(mins / 60);
  const days = Math.round(hours / 24);
  if (lang === 'ar') {
    if (mins < 1) return 'الآن';
    if (mins < 60) return `قبل ${mins} دقيقة`;
    if (hours < 24) return `قبل ${hours} ساعة`;
    if (days < 30) return `قبل ${days} يوم`;
    return formatDate(d);
  }
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 30) return `${days}d ago`;
  return formatDate(d);
}


export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function randomCode(prefix = ''): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 10; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `${prefix}${out}`;
}

export function truncate(text: string, max = 160): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

export const STATUS_LABELS: Record<string, string> = {
  SUBMITTED: 'Submitted', REVIEWING: 'In review', SHORTLISTED: 'Shortlisted',
  INTERVIEW: 'Interview', OFFER: 'Offer', HIRED: 'Hired', REJECTED: 'Not selected',
  WITHDRAWN: 'Withdrawn', DRAFT: 'Draft', PUBLISHED: 'Published', CLOSED: 'Closed',
  PENDING: 'Pending', AWAITING_VERIFICATION: 'Awaiting verification', PAID: 'Paid',
  FAILED: 'Failed', REFUNDED: 'Refunded', CANCELED: 'Canceled', OPEN: 'Open',
  RESOLVED: 'Resolved', DISMISSED: 'Dismissed', ACTIVE: 'Active', SUSPENDED: 'Suspended',
  UNVERIFIED: 'Unverified', VERIFIED: 'Verified', REJECTED_COMPANY: 'Rejected',
};

const STATUS_LABELS_AR: Record<string, string> = {
  SUBMITTED: 'متقدم', REVIEWING: 'تحت المراجعة', SHORTLISTED: 'قائمة مختصرة',
  INTERVIEW: 'مقابلة', OFFER: 'عرض', HIRED: 'تم التعيين', REJECTED: 'لم يتم الاختيار',
  WITHDRAWN: 'مسحوب', DRAFT: 'مسودة', PUBLISHED: 'منشور', CLOSED: 'مقفول',
  PENDING: 'قيد الانتظار', AWAITING_VERIFICATION: 'بانتظار التأكيد', PAID: 'مدفوع',
  FAILED: 'فشل', REFUNDED: 'مسترد', CANCELED: 'ملغي', OPEN: 'مفتوح',
  RESOLVED: 'تم الحل', DISMISSED: 'مرفوض', ACTIVE: 'نشط', SUSPENDED: 'موقوف',
  UNVERIFIED: 'غير موثق', VERIFIED: 'موثق', REJECTED_COMPANY: 'مرفوض',
};

const ENUM_AR: Record<string, string> = {
  FULL_TIME: 'دوام كامل', PART_TIME: 'دوام جزئي', CONTRACT: 'عقد', INTERNSHIP: 'تدريب',
  TEMPORARY: 'مؤقت', FREELANCE: 'عمل حر', REMOTE: 'عن بعد', HYBRID: 'هجين', ONSITE: 'من المكتب',
  JUNIOR: 'مبتدئ', MID: 'متوسط', SENIOR: 'خبير', LEAD: 'قائد فريق', ENTRY: 'مبتدئ',
  COURSE: 'كورس', VIDEO: 'فيديو', BOOK: 'كتاب', ARTICLE: 'مقال', DOCS: 'توثيق', INTERACTIVE: 'تفاعلي',
  MANUAL: 'مضاف يدويًا', ASSESSMENT: 'اختبار', CV: 'السيرة', PROFILE: 'البيانات',
  BEGINNER: 'مبتدئ', INTERMEDIATE: 'متوسط', ADVANCED: 'متقدم',
};

export function enumLabel(value: string, lang: 'en' | 'ar' = 'en'): string {
  if (lang === 'ar') return ENUM_AR[value] ?? value.replace(/_/g, ' ').toLowerCase();
  return value.replace(/_/g, ' ').toLowerCase();
}


const FEATURE_AR: Record<string, string> = {
  '2 saved CVs': 'سيرتان محفوظتان',
  '30 saved CVs': '30 سيرة محفوظة',
  'Unlimited applications': 'طلبات غير محدودة',
  'Skills assessments and certificates': 'اختبارات مهارات وشهادات',
  'Priority support': 'دعم أولوية',
  'Employer listing credits': 'أرصدة إعلانات وظائف',
};

const PLAN_NAME_AR: Record<string, string> = { Starter: 'ستارتر', Premium: 'بريميوم' };

/** Plan display name, kept as a name but shown in the active script. */
export function planName(name: string, lang: 'en' | 'ar' = 'en'): string {
  return lang === 'ar' ? PLAN_NAME_AR[name] ?? name : name;
}

/** Plan feature text stored in the database, shown in the active language. */
export function planFeature(feature: string, lang: 'en' | 'ar' = 'en'): string {
  if (lang !== 'ar') return feature;
  const fixed = FEATURE_AR[feature];
  if (fixed) return fixed;
  const runs = feature.match(/^(\d+)\s+(?:AI\s+)?runs per month$/i);
  if (runs) return `${runs[1]} محاولة مساعد في الشهر`;
  return feature;
}

export function statusLabel(status: string, lang: 'en' | 'ar' = 'en'): string {
  const map = lang === 'ar' ? STATUS_LABELS_AR : STATUS_LABELS;
  return map[status] ?? status;
}

export const APPLICATION_STAGES = ['SUBMITTED', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'OFFER', 'HIRED'] as const;

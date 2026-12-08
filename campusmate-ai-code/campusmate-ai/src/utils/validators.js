/**
 * Input sanitization, validation, and academic calculation helpers.
 */

export function sanitizeText(value, maxLen = 2000) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeMultiline(value, maxLen = 5000) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function isStrongPassword(password) {
  return typeof password === 'string' && password.length >= 6;
}

export function calculateGrade(total, maxMarks = 100) {
  const pct = maxMarks > 0 ? (total / maxMarks) * 100 : 0;
  if (pct >= 90) return { grade: 'O', points: 10 };
  if (pct >= 80) return { grade: 'A+', points: 9 };
  if (pct >= 70) return { grade: 'A', points: 8 };
  if (pct >= 60) return { grade: 'B+', points: 7 };
  if (pct >= 50) return { grade: 'B', points: 6 };
  if (pct >= 40) return { grade: 'C', points: 5 };
  return { grade: 'F', points: 0 };
}

export function calculateSGPA(subjects = []) {
  if (!subjects.length) return 0;
  let totalCredits = 0;
  let weightedPoints = 0;
  subjects.forEach((sub) => {
    const credits = Number(sub.credits) || 4;
    const total = (Number(sub.internal) || 0) + (Number(sub.external) || 0);
    const max = Number(sub.maxMarks) || 100;
    const { points } = calculateGrade(total, max);
    totalCredits += credits;
    weightedPoints += credits * points;
  });
  return totalCredits > 0 ? Number((weightedPoints / totalCredits).toFixed(2)) : 0;
}

export function calculateCGPA(results = []) {
  if (!results.length) return 0;
  const sum = results.reduce((acc, r) => acc + (Number(r.sgpa) || calculateSGPA(r.subjects)), 0);
  return Number((sum / results.length).toFixed(2));
}

export function calculateAttendanceSummary(records = [], requiredPct = 75) {
  const total = records.length;
  const present = records.filter((r) => r.status === 'Present').length;
  const absent = total - present;
  const percentage = total > 0 ? Number(((present / total) * 100).toFixed(1)) : 100;
  const isBelowThreshold = total > 0 && percentage < requiredPct;

  const bySubjectMap = {};
  records.forEach((rec) => {
    const key = rec.subjectName || rec.subjectId || 'General';
    if (!bySubjectMap[key]) {
      bySubjectMap[key] = { subject: key, total: 0, present: 0, absent: 0 };
    }
    bySubjectMap[key].total += 1;
    if (rec.status === 'Present') bySubjectMap[key].present += 1;
    else bySubjectMap[key].absent += 1;
  });

  const bySubject = Object.values(bySubjectMap).map((item) => ({
    ...item,
    percentage: item.total > 0 ? Number(((item.present / item.total) * 100).toFixed(1)) : 0
  }));

  return { total, present, absent, percentage, isBelowThreshold, bySubject };
}

export function formatDate(isoOrDate) {
  if (!isoOrDate) return '—';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return String(isoOrDate);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

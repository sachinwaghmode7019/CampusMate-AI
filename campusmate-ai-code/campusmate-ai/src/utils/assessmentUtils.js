/**
 * Academic evaluation, analytics, ranking, and bulk question parsing utilities
 * for the Daily Academic Assessment platform.
 */

export const ASSESSMENT_SUBJECTS = [
  'Mathematics',
  'C Programming',
  'Python',
  'AIML',
  'Engineering Mathematics',
  'Machine Learning',
  'Aptitude'
];

export const DIFFICULTY_LEVELS = ['Basic', 'Intermediate', 'Advanced'];

export const DURATION_PRESETS = [10, 15, 20, 30, 45, 60];

export const QUESTION_COUNT_OPTIONS = [10, 11, 12, 13, 14, 15];

export function getLocalDateKey(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function daysOffsetDateKey(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return getLocalDateKey(d);
}

export function daysOffsetIso(offsetDays = 0, hour = 10, minute = 30) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function formatTimer(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationLabel(seconds) {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  if (mins === 0) return `${rem}s`;
  return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
}

export function getAcademicStanding(percentage) {
  const pct = Number(percentage) || 0;
  if (pct >= 85) return 'Distinction';
  if (pct >= 70) return 'First Class';
  if (pct >= 55) return 'Second Class';
  if (pct >= 40) return 'Pass';
  return 'Needs Improvement';
}

/**
 * Automatically evaluates a student's submitted assessment attempt.
 */
export function evaluateAssessmentAttempt({
  assessment,
  answers = {},
  markedForReview = [],
  timeSpentSeconds = 0,
  student
}) {
  const questions = Array.isArray(assessment?.questions) ? assessment.questions : [];
  const defaultMarks = Number(assessment?.marksPerQuestion) || 1;
  const negative = Number(assessment?.negativeMarking) || 0;

  let totalMarks = 0;
  let score = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;

  const questionResults = questions.map((q) => {
    const qMarks = Number(q.marks) || defaultMarks;
    totalMarks += qMarks;
    const selectedIndex =
      answers[q.id] !== undefined && answers[q.id] !== null && answers[q.id] !== ''
        ? Number(answers[q.id])
        : null;

    let status = 'unattempted';
    let marksAwarded = 0;
    if (selectedIndex === null || Number.isNaN(selectedIndex)) {
      unattemptedCount += 1;
    } else if (selectedIndex === Number(q.correctIndex)) {
      status = 'correct';
      marksAwarded = qMarks;
      score += qMarks;
      correctCount += 1;
    } else {
      status = 'incorrect';
      marksAwarded = negative > 0 ? -negative : 0;
      score -= negative;
      incorrectCount += 1;
    }

    return {
      questionId: q.id,
      topic: q.topic || assessment?.subject || 'Core Concept',
      selectedIndex,
      correctIndex: Number(q.correctIndex),
      status,
      marksAwarded,
      maxMarks: qMarks
    };
  });

  const clampedScore = Number(Math.max(0, score).toFixed(2));
  const finalTotalMarks = totalMarks > 0 ? totalMarks : Number(assessment?.totalMarks) || questions.length;
  const percentage =
    finalTotalMarks > 0 ? Number(((clampedScore / finalTotalMarks) * 100).toFixed(1)) : 0;
  const attemptedCount = correctCount + incorrectCount;
  const accuracy =
    attemptedCount > 0 ? Number(((correctCount / attemptedCount) * 100).toFixed(1)) : 0;

  const questionSnapshot = questions.map((q) => ({
    id: q.id,
    question: q.question,
    codeSnippet: q.codeSnippet || '',
    options: Array.isArray(q.options) ? q.options : [],
    correctIndex: Number(q.correctIndex),
    topic: q.topic || assessment?.subject || 'Core Concept',
    explanation: q.explanation || 'Refer to faculty solution notes.',
    marks: Number(q.marks) || defaultMarks
  }));

  return {
    assessmentId: assessment.id,
    assessmentTitle: assessment.title,
    subject: assessment.subject,
    difficulty: assessment.difficulty || 'Intermediate',
    studentId: student?.id || '',
    studentName: student?.name || 'Student',
    rollNo: student?.rollNo || '',
    department: student?.department || 'CSE',
    semester: student?.semester || 5,
    answers,
    markedForReview,
    questionResults,
    questionSnapshot,
    score: clampedScore,
    totalMarks: finalTotalMarks,
    percentage,
    accuracy,
    correctCount,
    incorrectCount,
    unattemptedCount,
    totalQuestions: questions.length,
    timeSpentSeconds: Math.max(0, Math.round(timeSpentSeconds)),
    submittedAt: new Date().toISOString()
  };
}

/**
 * Reconstructs the assessment question set for an attempt from embedded state,
 * saved assessment records, stored questionSnapshot, or question bank lookup.
 */
export function resolveAttemptAssessment(attempt, assessments = [], questionBank = []) {
  if (!attempt) return null;
  if (attempt._embeddedAssessment?.questions?.length) {
    return attempt._embeddedAssessment;
  }
  const fromCollection = assessments.find((a) => a.id === attempt.assessmentId);
  if (fromCollection?.questions?.length) {
    return fromCollection;
  }
  if (Array.isArray(attempt.questionSnapshot) && attempt.questionSnapshot.length > 0) {
    return {
      id: attempt.assessmentId,
      title: attempt.assessmentTitle,
      subject: attempt.subject,
      difficulty: attempt.difficulty,
      questions: attempt.questionSnapshot
    };
  }
  if (Array.isArray(attempt.questionResults) && attempt.questionResults.length > 0) {
    const bankById = {};
    questionBank.forEach((item) => {
      bankById[item.id] = item;
    });
    const matched = attempt.questionResults
      .map((qr) => bankById[qr.questionId])
      .filter(Boolean);
    if (matched.length === attempt.questionResults.length) {
      return {
        id: attempt.assessmentId,
        title: attempt.assessmentTitle,
        subject: attempt.subject,
        difficulty: attempt.difficulty,
        questions: matched
      };
    }
  }
  return buildSubjectAssessment({
    subject: attempt.subject,
    difficulty: attempt.difficulty,
    questionCount: attempt.totalQuestions || 10,
    durationMinutes: 15,
    questionBank,
    existingAssessments: assessments
  });
}

/**
 * Computes comprehensive analytics for a single student's attempts.
 */
export function computeStudentAssessmentAnalytics(attempts = [], assessments = []) {
  const sorted = [...attempts].sort(
    (a, b) => new Date(a.submittedAt || 0) - new Date(b.submittedAt || 0)
  );

  const totalAttempts = sorted.length;
  const avgPercentage =
    totalAttempts > 0
      ? Number(
          (sorted.reduce((sum, a) => sum + (Number(a.percentage) || 0), 0) / totalAttempts).toFixed(1)
        )
      : 0;

  const totalCorrect = sorted.reduce((sum, a) => sum + (Number(a.correctCount) || 0), 0);
  const totalIncorrect = sorted.reduce((sum, a) => sum + (Number(a.incorrectCount) || 0), 0);
  const totalAttemptedQuestions = totalCorrect + totalIncorrect;
  const overallAccuracy =
    totalAttemptedQuestions > 0
      ? Number(((totalCorrect / totalAttemptedQuestions) * 100).toFixed(1))
      : 0;

  // Subject-wise aggregation
  const subjectMap = {};
  ASSESSMENT_SUBJECTS.forEach((sub) => {
    subjectMap[sub] = {
      subject: sub,
      attempts: 0,
      totalPct: 0,
      correct: 0,
      incorrect: 0,
      unattempted: 0,
      topicMistakes: {}
    };
  });

  const assessmentById = {};
  assessments.forEach((asm) => {
    assessmentById[asm.id] = asm;
  });

  sorted.forEach((att) => {
    const sub = att.subject || 'General';
    if (!subjectMap[sub]) {
      subjectMap[sub] = {
        subject: sub,
        attempts: 0,
        totalPct: 0,
        correct: 0,
        incorrect: 0,
        unattempted: 0,
        topicMistakes: {}
      };
    }
    const bucket = subjectMap[sub];
    bucket.attempts += 1;
    bucket.totalPct += Number(att.percentage) || 0;
    bucket.correct += Number(att.correctCount) || 0;
    bucket.incorrect += Number(att.incorrectCount) || 0;
    bucket.unattempted += Number(att.unattemptedCount) || 0;

    if (Array.isArray(att.questionResults)) {
      att.questionResults.forEach((qr) => {
        if (qr.status === 'incorrect') {
          const topic = qr.topic || sub;
          bucket.topicMistakes[topic] = (bucket.topicMistakes[topic] || 0) + 1;
        }
      });
    } else if (att.answers && assessmentById[att.assessmentId]?.questions) {
      assessmentById[att.assessmentId].questions.forEach((q) => {
        const sel = att.answers[q.id];
        if (sel !== undefined && sel !== null && Number(sel) !== Number(q.correctIndex)) {
          const topic = q.topic || sub;
          bucket.topicMistakes[topic] = (bucket.topicMistakes[topic] || 0) + 1;
        }
      });
    }
  });

  const subjectPerformance = Object.values(subjectMap)
    .filter((s) => s.attempts > 0)
    .map((s) => {
      const avgScore = Number((s.totalPct / s.attempts).toFixed(1));
      const answered = s.correct + s.incorrect;
      const accuracy = answered > 0 ? Number(((s.correct / answered) * 100).toFixed(1)) : avgScore;
      const weakTopics = Object.entries(s.topicMistakes)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([topic]) => topic);
      return {
        subject: s.subject,
        attempts: s.attempts,
        avgScore,
        accuracy,
        correct: s.correct,
        incorrect: s.incorrect,
        unattempted: s.unattempted,
        weakTopics,
        isWeak: accuracy < 65 || avgScore < 65
      };
    })
    .sort((a, b) => a.accuracy - b.accuracy);

  const weakSubjects = subjectPerformance.filter((s) => s.isWeak);
  const strongSubjects = [...subjectPerformance].sort((a, b) => b.accuracy - a.accuracy);

  // Difficulty breakdown
  const difficultyBreakdown = DIFFICULTY_LEVELS.map((level) => {
    const items = sorted.filter((a) => (a.difficulty || 'Intermediate') === level);
    const avg =
      items.length > 0
        ? Number((items.reduce((acc, i) => acc + (Number(i.percentage) || 0), 0) / items.length).toFixed(1))
        : 0;
    const c = items.reduce((acc, i) => acc + (Number(i.correctCount) || 0), 0);
    const inc = items.reduce((acc, i) => acc + (Number(i.incorrectCount) || 0), 0);
    const accPct = c + inc > 0 ? Number(((c / (c + inc)) * 100).toFixed(1)) : 0;
    return { difficulty: level, attempts: items.length, avgScore: avg, accuracy: accPct };
  });

  // Weekly trend: last 7 days
  const now = new Date();
  const weeklyStart = new Date(now);
  weeklyStart.setDate(now.getDate() - 6);
  weeklyStart.setHours(0, 0, 0, 0);

  const weeklyAttempts = sorted.filter((a) => new Date(a.submittedAt) >= weeklyStart);
  const weeklyTrend = weeklyAttempts.map((a) => ({
    label: new Date(a.submittedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    value: Number(a.percentage) || 0,
    secondaryValue: Number(a.accuracy) || 0,
    meta: a.subject
  }));
  const weeklyAvgScore =
    weeklyAttempts.length > 0
      ? Number((weeklyAttempts.reduce((s, a) => s + (Number(a.percentage) || 0), 0) / weeklyAttempts.length).toFixed(1))
      : 0;

  // Monthly trend: last 30 days
  const monthlyStart = new Date(now);
  monthlyStart.setDate(now.getDate() - 29);
  monthlyStart.setHours(0, 0, 0, 0);
  const monthlyAttempts = sorted.filter((a) => new Date(a.submittedAt) >= monthlyStart);
  const monthlyTrend = monthlyAttempts.map((a) => ({
    label: new Date(a.submittedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    value: Number(a.percentage) || 0,
    secondaryValue: Number(a.accuracy) || 0,
    meta: a.subject
  }));
  const monthlyAvgScore =
    monthlyAttempts.length > 0
      ? Number((monthlyAttempts.reduce((s, a) => s + (Number(a.percentage) || 0), 0) / monthlyAttempts.length).toFixed(1))
      : 0;

  // Full 7-subject coverage matrix (includes unattempted subjects)
  const perfBySubject = {};
  subjectPerformance.forEach((p) => {
    perfBySubject[p.subject] = p;
  });
  const subjectCoverage = ASSESSMENT_SUBJECTS.map((sub) => {
    const found = perfBySubject[sub];
    if (found) {
      return {
        ...found,
        status: found.isWeak ? 'Needs Focus' : 'Proficient'
      };
    }
    return {
      subject: sub,
      attempts: 0,
      avgScore: 0,
      accuracy: 0,
      correct: 0,
      incorrect: 0,
      unattempted: 0,
      weakTopics: [],
      isWeak: false,
      status: 'Not Attempted'
    };
  });

  return {
    totalAttempts,
    avgPercentage,
    overallAccuracy,
    totalCorrect,
    totalIncorrect,
    subjectPerformance,
    subjectCoverage,
    weakSubjects,
    strongSubjects,
    difficultyBreakdown,
    weeklyTrend,
    monthlyTrend,
    weeklyCount: weeklyAttempts.length,
    weeklyAvgScore,
    monthlyCount: monthlyAttempts.length,
    monthlyAvgScore
  };
}

/**
 * Computes Daily and Weekly institutional academic rankings.
 */
export function computeAcademicLeaderboard({
  attempts = [],
  users = [],
  period = 'daily',
  subjectFilter = 'All',
  departmentFilter = 'All'
}) {
  const todayKey = getLocalDateKey(new Date());
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 6);
  weekStart.setHours(0, 0, 0, 0);

  let filtered = attempts.filter((a) => {
    if (subjectFilter !== 'All' && a.subject !== subjectFilter) return false;
    if (departmentFilter !== 'All' && a.department !== departmentFilter) return false;
    return true;
  });

  let effectiveDateLabel = 'Today';
  if (period === 'daily') {
    const todayAttempts = filtered.filter(
      (a) => getLocalDateKey(a.submittedAt) === todayKey
    );
    if (todayAttempts.length > 0) {
      filtered = todayAttempts;
      effectiveDateLabel = 'Today';
    } else if (filtered.length > 0) {
      // Fallback to most recent assessment date so daily board remains informative
      const latestKey = [...filtered]
        .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))[0]
        ?.submittedAt;
      const key = getLocalDateKey(latestKey);
      filtered = filtered.filter((a) => getLocalDateKey(a.submittedAt) === key);
      effectiveDateLabel = key;
    }
  } else {
    filtered = filtered.filter((a) => new Date(a.submittedAt) >= weekStart);
    effectiveDateLabel = 'Past 7 Days';
  }

  const userMap = {};
  users.forEach((u) => {
    userMap[u.id] = u;
  });

  const byStudent = {};
  filtered.forEach((att) => {
    const sid = att.studentId;
    if (!sid) return;
    const profile = userMap[sid] || {};
    if (!byStudent[sid]) {
      byStudent[sid] = {
        studentId: sid,
        studentName: att.studentName || profile.name || 'Student',
        rollNo: att.rollNo || profile.rollNo || '—',
        department: att.department || profile.department || 'CSE',
        semester: att.semester || profile.semester || 5,
        assessmentsCount: 0,
        totalScore: 0,
        totalMaxMarks: 0,
        pctSum: 0,
        correctSum: 0,
        attemptedSum: 0,
        totalTimeSeconds: 0
      };
    }
    const row = byStudent[sid];
    row.assessmentsCount += 1;
    row.totalScore += Number(att.score) || 0;
    row.totalMaxMarks += Number(att.totalMarks) || 0;
    row.pctSum += Number(att.percentage) || 0;
    row.correctSum += Number(att.correctCount) || 0;
    row.attemptedSum += (Number(att.correctCount) || 0) + (Number(att.incorrectCount) || 0);
    row.totalTimeSeconds += Number(att.timeSpentSeconds) || 0;
  });

  const ranked = Object.values(byStudent)
    .map((row) => {
      const meanScorePct =
        row.assessmentsCount > 0 ? Number((row.pctSum / row.assessmentsCount).toFixed(1)) : 0;
      const accuracyPct =
        row.attemptedSum > 0
          ? Number(((row.correctSum / row.attemptedSum) * 100).toFixed(1))
          : meanScorePct;
      const avgTimeSeconds =
        row.assessmentsCount > 0 ? Math.round(row.totalTimeSeconds / row.assessmentsCount) : 0;
      return {
        ...row,
        meanScorePct,
        accuracyPct,
        avgTimeSeconds,
        standing: getAcademicStanding(meanScorePct)
      };
    })
    .sort((a, b) => {
      if (b.meanScorePct !== a.meanScorePct) return b.meanScorePct - a.meanScorePct;
      if (b.accuracyPct !== a.accuracyPct) return b.accuracyPct - a.accuracyPct;
      if (b.assessmentsCount !== a.assessmentsCount) return b.assessmentsCount - a.assessmentsCount;
      return a.totalTimeSeconds - b.totalTimeSeconds;
    })
    .map((row, idx) => ({ ...row, rank: idx + 1 }));

  return { ranked, effectiveDateLabel };
}

/**
 * Parses bulk uploaded MCQ questions from JSON or pipe/line-delimited academic text.
 * Supported formats:
 * 1) JSON array: [{ question, options: [A,B,C,D], correctIndex (0-3), explanation, topic, codeSnippet? }]
 * 2) Pipe-delimited lines: Question | OptA | OptB | OptC | OptD | Correct(A/B/C/D or 0-3) | Explanation | Topic
 */
export function parseBulkQuestions(rawInput) {
  const text = String(rawInput || '').trim();
  if (!text) return { questions: [], errors: ['Paste JSON or pipe-delimited question lines first.'] };

  const errors = [];
  const questions = [];

  if (text.startsWith('[') || text.startsWith('{')) {
    try {
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      list.forEach((item, idx) => {
        if (!item?.question || !Array.isArray(item.options) || item.options.length < 4) {
          errors.push(`Item #${idx + 1}: Requires question text and 4 options.`);
          return;
        }
        const correctIdx = Number(item.correctIndex);
        if (Number.isNaN(correctIdx) || correctIdx < 0 || correctIdx > 3) {
          errors.push(`Item #${idx + 1}: correctIndex must be 0, 1, 2, or 3.`);
          return;
        }
        questions.push({
          id: `q-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          question: String(item.question).trim(),
          codeSnippet: item.codeSnippet ? String(item.codeSnippet) : '',
          options: item.options.slice(0, 4).map((o) => String(o).trim()),
          correctIndex: correctIdx,
          marks: Number(item.marks) || 1,
          topic: String(item.topic || 'Core Concept').trim(),
          explanation: String(item.explanation || 'Refer to standard lecture notes for derivation.').trim()
        });
      });
      return { questions, errors };
    } catch (err) {
      return { questions: [], errors: [`Invalid JSON format: ${err.message}`] };
    }
  }

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const letterMap = { A: 0, B: 1, C: 2, D: 3 };
  lines.forEach((line, idx) => {
    if (idx === 0 && line.toLowerCase().startsWith('question') && (line.includes('|') || line.includes(','))) {
      return; // Skip header row
    }
    const parts = line.includes('|')
      ? line.split('|').map((p) => p.trim())
      : line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((p) => p.trim().replace(/^"|"$/g, ''));
    if (parts.length < 6) {
      errors.push(`Line ${idx + 1}: Expected at least 6 pipe- or comma-separated fields (Question | A | B | C | D | Answer).`);
      return;
    }
    const [question, optA, optB, optC, optD, ansRaw, explanation = '', topic = 'Core Concept'] = parts;
    const upper = ansRaw.toUpperCase();
    const correctIndex =
      letterMap[upper] !== undefined
        ? letterMap[upper]
        : ['0', '1', '2', '3'].includes(upper)
        ? Number(upper)
        : -1;
    if (correctIndex === -1) {
      errors.push(`Line ${idx + 1}: Answer "${ansRaw}" must be A, B, C, D, or 0-3.`);
      return;
    }
    questions.push({
      id: `q-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      question,
      codeSnippet: '',
      options: [optA, optB, optC, optD],
      correctIndex,
      marks: 1,
      topic: topic || 'Core Concept',
      explanation: explanation || 'Verified faculty answer key.'
    });
  });

  return { questions, errors };
}

/**
 * Generates a custom practice assessment of 10-15 questions from the bank + faculty assessments.
 */
export function buildSubjectAssessment({
  subject,
  difficulty = 'Intermediate',
  questionCount = 12,
  durationMinutes = 20,
  questionBank = [],
  existingAssessments = []
}) {
  const pool = [
    ...questionBank,
    ...existingAssessments.flatMap((a) =>
      (a.questions || []).map((q) => ({ ...q, subject: a.subject, difficulty: a.difficulty }))
    )
  ];

  const bySubject = pool.filter((q) => q.subject === subject);
  const exactDiff = bySubject.filter((q) => q.difficulty === difficulty);
  const otherDiff = bySubject.filter((q) => q.difficulty !== difficulty);

  // Deduplicate by question text
  const seen = new Set();
  const ordered = [...exactDiff, ...otherDiff].filter((q) => {
    const key = q.question.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const count = Math.min(Math.max(10, Number(questionCount) || 12), 15, ordered.length);
  const selected = ordered.slice(0, count).map((q, idx) => ({
    ...q,
    id: q.id || `gen-${subject.slice(0, 3).toLowerCase()}-${idx + 1}`,
    marks: Number(q.marks) || 1
  }));

  return {
    id: `custom-${Date.now()}`,
    title: `Daily Academic Assessment — ${subject} (${difficulty})`,
    subject,
    difficulty,
    type: 'Daily Assessment',
    department: 'All',
    semester: 5,
    durationMinutes: Number(durationMinutes) || 20,
    marksPerQuestion: 1,
    totalMarks: selected.length,
    scheduledDate: getLocalDateKey(new Date()),
    status: 'Active',
    isPracticeGenerated: true,
    instructions:
      'Read each technical problem carefully. Use the navigation panel to flag items for review before final submission.',
    questions: selected
  };
}

/**
 * Exports faculty assessment attempt records as a downloadable CSV report.
 */
export function exportAttemptsToCsv(attempts = [], filename = 'assessment-performance-report.csv') {
  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const headers = [
    'Roll No',
    'Student Name',
    'Department',
    'Semester',
    'Assessment',
    'Subject',
    'Difficulty',
    'Score',
    'Total Marks',
    'Percentage',
    'Accuracy (%)',
    'Correct',
    'Incorrect',
    'Unattempted',
    'Duration (s)',
    'Submitted At'
  ];
  const rows = attempts.map((a) =>
    [
      a.rollNo,
      a.studentName,
      a.department,
      a.semester,
      a.assessmentTitle,
      a.subject,
      a.difficulty,
      a.score,
      a.totalMarks,
      a.percentage,
      a.accuracy,
      a.correctCount,
      a.incorrectCount,
      a.unattemptedCount,
      a.timeSpentSeconds,
      a.submittedAt
    ]
      .map(escapeCsv)
      .join(',')
  );
  const csv = [headers.map(escapeCsv).join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

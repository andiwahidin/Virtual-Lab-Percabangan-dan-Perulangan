import { LKPD_DATA } from '../data/lkpdData';
import {
  AllLkpdProgress,
  StudentIdentity,
  TopicId,
  TopicProgress,
} from '../types/lab';

const STORAGE_PROGRESS_KEY = 'alurkode_lkpd_progress_v2';
const STORAGE_IDENTITY_KEY = 'alurkode_student_identity_v1';

export function createEmptyTopicProgress(): TopicProgress {
  return {
    experimentAnswers: {},
    experimentChecked: {},
    traceCells: {},
    traceChecked: false,
    codingCode: {},
    codingPassedCount: 0,
    codingTotalTests: 0,
    codingChecked: false,
    quizAnswers: {},
    quizChecked: false,
    reflections: {},
  };
}

export function createInitialAllProgress(): AllLkpdProgress {
  return {
    if: createEmptyTopicProgress(),
    'if-else': createEmptyTopicProgress(),
    'switch-case': createEmptyTopicProgress(),
    for: createEmptyTopicProgress(),
    while: createEmptyTopicProgress(),
    'do-while': createEmptyTopicProgress(),
  };
}

export function loadStoredProgress(): AllLkpdProgress {
  const base = createInitialAllProgress();
  try {
    const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<AllLkpdProgress>;
    (Object.keys(base) as TopicId[]).forEach((id) => {
      if (parsed[id]) {
        base[id] = { ...createEmptyTopicProgress(), ...parsed[id] };
      }
    });
  } catch {
    // ignore corrupted localStorage
  }
  return base;
}

export function saveStoredProgress(progress: AllLkpdProgress): void {
  try {
    localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore quota errors
  }
}

export function getAutoFormattedDate(date: Date = new Date()): string {
  try {
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function loadStudentIdentity(): StudentIdentity {
  const autoDate = getAutoFormattedDate();
  const fallback: StudentIdentity = {
    nama: '',
    kelas: '',
    absen: '',
    tanggal: autoDate,
  };
  try {
    const raw = localStorage.getItem(STORAGE_IDENTITY_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw), tanggal: autoDate };
  } catch {
    return fallback;
  }
}

export function saveStudentIdentity(identity: StudentIdentity): void {
  try {
    localStorage.setItem(STORAGE_IDENTITY_KEY, JSON.stringify(identity));
  } catch {
    // ignore quota errors
  }
}

export function normalizeAnswer(val: string): string {
  return val.trim().toLowerCase().replace(/\s+/g, ' ');
}

export interface TopicCompletionStats {
  completedItems: number;
  totalItems: number;
  percent: number;
  experimentsCorrect: number;
  experimentsTotal: number;
  traceCorrect: number;
  traceTotal: number;
  codingPassed: number;
  codingTotal: number;
  quizCorrect: number;
  quizTotal: number;
  reflectionsFilled: number;
  reflectionsTotal: number;
}

export function computeTopicCompletion(
  topicId: TopicId,
  prog: TopicProgress
): TopicCompletionStats {
  const data = LKPD_DATA[topicId];

  let experimentsCorrect = 0;
  data.experiments.forEach((exp) => {
    const ans = prog.experimentAnswers[exp.id] ?? '';
    if (normalizeAnswer(ans) === normalizeAnswer(exp.expectedAnswer)) {
      experimentsCorrect++;
    }
  });

  let traceTotal = 0;
  let traceCorrect = 0;
  data.traceTable.rows.forEach((row) => {
    Object.entries(row.expectedCells).forEach(([col, expected]) => {
      traceTotal++;
      const key = `${row.id}__${col}`;
      const ans = prog.traceCells[key] ?? '';
      if (normalizeAnswer(ans) === normalizeAnswer(expected)) {
        traceCorrect++;
      }
    });
  });

  const codingTotal = data.codingChallenge.unitTests.length;
  const codingPassed = prog.codingPassedCount ?? 0;

  let quizCorrect = 0;
  data.quiz.forEach((q) => {
    const ans = normalizeAnswer(prog.quizAnswers[q.id] ?? '');
    if (!ans) return;
    const validList = (q.acceptableAnswers ?? [q.correctAnswer]).map(normalizeAnswer);
    if (validList.includes(ans)) {
      quizCorrect++;
    }
  });

  let reflectionsFilled = 0;
  data.reflectionPrompts.forEach((rp) => {
    if ((prog.reflections[rp.id] ?? '').trim().length >= 10) {
      reflectionsFilled++;
    }
  });

  const totalItems =
    data.experiments.length +
    traceTotal +
    codingTotal +
    data.quiz.length +
    data.reflectionPrompts.length;

  const completedItems =
    experimentsCorrect +
    traceCorrect +
    codingPassed +
    quizCorrect +
    reflectionsFilled;

  const percent =
    totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  return {
    completedItems,
    totalItems,
    percent,
    experimentsCorrect,
    experimentsTotal: data.experiments.length,
    traceCorrect,
    traceTotal,
    codingPassed,
    codingTotal,
    quizCorrect,
    quizTotal: data.quiz.length,
    reflectionsFilled,
    reflectionsTotal: data.reflectionPrompts.length,
  };
}

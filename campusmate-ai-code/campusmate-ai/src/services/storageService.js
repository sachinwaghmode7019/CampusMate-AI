import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config';
import {
  INITIAL_SETTINGS,
  INITIAL_DEPARTMENTS,
  INITIAL_SEMESTERS,
  INITIAL_SUBJECTS,
  INITIAL_USERS,
  INITIAL_MATERIALS,
  INITIAL_PAPERS,
  INITIAL_ATTENDANCE,
  INITIAL_PLACEMENTS,
  INITIAL_INTERVIEW_PREP,
  INITIAL_MESSAGES,
  INITIAL_COMPLAINTS,
  INITIAL_RESULTS
} from '../data/demoData';
import {
  INITIAL_ASSESSMENTS,
  INITIAL_ASSESSMENT_ATTEMPTS
} from '../data/assessmentData';
import {
  INITIAL_TIMETABLE,
  INITIAL_ASSIGNMENTS,
  INITIAL_ASSIGNMENT_SUBMISSIONS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_APPOINTMENTS,
  INITIAL_TEACHER_FEEDBACK,
  INITIAL_VIDEO_LECTURES,
  INITIAL_STUDY_PLANS,
  INITIAL_OPPORTUNITIES,
  INITIAL_JOB_APPLICATIONS,
  INITIAL_RESUMES,
  INITIAL_FORUM_POSTS,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_LOST_FOUND,
  INITIAL_CAMPUS_EVENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PORTAL_FEEDBACK
} from '../data/campusUpgradeData';

const STORAGE_KEY = 'campusmate_db_v1';
const AI_CHATS_KEY = 'campusmate_ai_chats_v1';

const DEFAULT_DB = {
  settings: INITIAL_SETTINGS,
  departments: INITIAL_DEPARTMENTS,
  semesters: INITIAL_SEMESTERS,
  subjects: INITIAL_SUBJECTS,
  users: INITIAL_USERS,
  materials: INITIAL_MATERIALS,
  questionPapers: INITIAL_PAPERS,
  attendance: INITIAL_ATTENDANCE,
  placements: INITIAL_PLACEMENTS,
  interviewPrep: INITIAL_INTERVIEW_PREP,
  messages: INITIAL_MESSAGES,
  complaints: INITIAL_COMPLAINTS,
  results: INITIAL_RESULTS,
  assessments: INITIAL_ASSESSMENTS,
  assessmentAttempts: INITIAL_ASSESSMENT_ATTEMPTS,
  timetable: INITIAL_TIMETABLE,
  assignments: INITIAL_ASSIGNMENTS,
  assignmentSubmissions: INITIAL_ASSIGNMENT_SUBMISSIONS,
  announcements: INITIAL_ANNOUNCEMENTS,
  appointments: INITIAL_APPOINTMENTS,
  teacherFeedback: INITIAL_TEACHER_FEEDBACK,
  videoLectures: INITIAL_VIDEO_LECTURES,
  studyPlans: INITIAL_STUDY_PLANS,
  opportunities: INITIAL_OPPORTUNITIES,
  jobApplications: INITIAL_JOB_APPLICATIONS,
  resumes: INITIAL_RESUMES,
  forumPosts: INITIAL_FORUM_POSTS,
  leaveRequests: INITIAL_LEAVE_REQUESTS,
  lostFound: INITIAL_LOST_FOUND,
  campusEvents: INITIAL_CAMPUS_EVENTS,
  notifications: INITIAL_NOTIFICATIONS,
  portalFeedback: INITIAL_PORTAL_FEEDBACK
};

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function mergeMissingSeedItems(existingList, defaultList) {
  if (!Array.isArray(existingList)) return clone(defaultList);
  const existingIds = new Set(existingList.map((item) => item.id));
  const missing = defaultList.filter((item) => !existingIds.has(item.id));
  return missing.length > 0 ? [...existingList, ...clone(missing)] : existingList;
}

function loadLocalDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = clone(DEFAULT_DB);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    const merged = { ...clone(DEFAULT_DB), ...parsed };
    merged.departments = mergeMissingSeedItems(parsed.departments, INITIAL_DEPARTMENTS);
    merged.questionPapers = mergeMissingSeedItems(parsed.questionPapers, INITIAL_PAPERS);
    merged.assessments = mergeMissingSeedItems(parsed.assessments, INITIAL_ASSESSMENTS);
    merged.assessmentAttempts = mergeMissingSeedItems(
      parsed.assessmentAttempts,
      INITIAL_ASSESSMENT_ATTEMPTS
    );
    merged.timetable = mergeMissingSeedItems(parsed.timetable, INITIAL_TIMETABLE);
    merged.assignments = mergeMissingSeedItems(parsed.assignments, INITIAL_ASSIGNMENTS);
    merged.assignmentSubmissions = mergeMissingSeedItems(
      parsed.assignmentSubmissions,
      INITIAL_ASSIGNMENT_SUBMISSIONS
    );
    merged.announcements = mergeMissingSeedItems(parsed.announcements, INITIAL_ANNOUNCEMENTS);
    merged.appointments = mergeMissingSeedItems(parsed.appointments, INITIAL_APPOINTMENTS);
    merged.teacherFeedback = mergeMissingSeedItems(parsed.teacherFeedback, INITIAL_TEACHER_FEEDBACK);
    merged.videoLectures = mergeMissingSeedItems(parsed.videoLectures, INITIAL_VIDEO_LECTURES);
    merged.studyPlans = mergeMissingSeedItems(parsed.studyPlans, INITIAL_STUDY_PLANS);
    merged.opportunities = mergeMissingSeedItems(parsed.opportunities, INITIAL_OPPORTUNITIES);
    merged.jobApplications = mergeMissingSeedItems(parsed.jobApplications, INITIAL_JOB_APPLICATIONS);
    merged.resumes = mergeMissingSeedItems(parsed.resumes, INITIAL_RESUMES);
    merged.forumPosts = mergeMissingSeedItems(parsed.forumPosts, INITIAL_FORUM_POSTS);
    merged.leaveRequests = mergeMissingSeedItems(parsed.leaveRequests, INITIAL_LEAVE_REQUESTS);
    merged.lostFound = mergeMissingSeedItems(parsed.lostFound, INITIAL_LOST_FOUND);
    merged.campusEvents = mergeMissingSeedItems(parsed.campusEvents, INITIAL_CAMPUS_EVENTS);
    merged.notifications = mergeMissingSeedItems(parsed.notifications, INITIAL_NOTIFICATIONS);
    merged.portalFeedback = mergeMissingSeedItems(parsed.portalFeedback, INITIAL_PORTAL_FEEDBACK);
    return merged;
  } catch {
    return clone(DEFAULT_DB);
  }
}

function saveLocalDb(nextDb) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDb));
  window.dispatchEvent(new CustomEvent('campusmate:db-updated'));
}

export function resetLocalDemoDatabase() {
  const fresh = clone(DEFAULT_DB);
  saveLocalDb(fresh);
  return fresh;
}

export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Fetch all documents in a collection (Firestore or LocalStorage Demo Mode).
 */
export async function getCollectionData(collectionName) {
  if (isFirebaseConfigured && db) {
    const snap = await getDocs(collection(db, collectionName));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  const local = loadLocalDb();
  return Array.isArray(local[collectionName]) ? clone(local[collectionName]) : [];
}

/**
 * Create a new record in a collection.
 */
export async function createCollectionItem(collectionName, payload, customId = null) {
  const item = {
    ...payload,
    createdAt: payload.createdAt || new Date().toISOString()
  };

  if (isFirebaseConfigured && db) {
    if (customId) {
      await setDoc(doc(db, collectionName, customId), item);
      return { id: customId, ...item };
    }
    const ref = await addDoc(collection(db, collectionName), item);
    return { id: ref.id, ...item };
  }

  const local = loadLocalDb();
  const id = customId || generateId(collectionName.slice(0, 3));
  const created = { id, ...item };
  const list = Array.isArray(local[collectionName]) ? local[collectionName] : [];
  local[collectionName] = [created, ...list];
  saveLocalDb(local);
  return clone(created);
}

/**
 * Update an existing record in a collection.
 */
export async function updateCollectionItem(collectionName, id, updates) {
  const patch = {
    ...updates,
    updatedAt: new Date().toISOString()
  };

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, collectionName, id), patch);
    return { id, ...patch };
  }

  const local = loadLocalDb();
  const list = Array.isArray(local[collectionName]) ? local[collectionName] : [];
  local[collectionName] = list.map((item) => (item.id === id ? { ...item, ...patch } : item));
  saveLocalDb(local);
  return { id, ...patch };
}

/**
 * Set/upsert a record by ID.
 */
export async function upsertCollectionItem(collectionName, id, data) {
  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, collectionName, id), data, { merge: true });
    return { id, ...data };
  }

  const local = loadLocalDb();
  const list = Array.isArray(local[collectionName]) ? local[collectionName] : [];
  const exists = list.some((item) => item.id === id);
  local[collectionName] = exists
    ? list.map((item) => (item.id === id ? { ...item, ...data } : item))
    : [{ id, ...data }, ...list];
  saveLocalDb(local);
  return { id, ...data };
}

/**
 * Delete a record from a collection.
 */
export async function deleteCollectionItem(collectionName, id) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, collectionName, id));
    return true;
  }

  const local = loadLocalDb();
  const list = Array.isArray(local[collectionName]) ? local[collectionName] : [];
  local[collectionName] = list.filter((item) => item.id !== id);
  saveLocalDb(local);
  return true;
}

/**
 * College-wide settings (e.g., required attendance percentage).
 */
export async function getCollegeSettings() {
  if (isFirebaseConfigured && db) {
    const snap = await getDoc(doc(db, 'settings', 'college_config'));
    return snap.exists() ? { id: snap.id, ...snap.data() } : INITIAL_SETTINGS;
  }
  const local = loadLocalDb();
  return local.settings || INITIAL_SETTINGS;
}

export async function updateCollegeSettings(updates) {
  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'settings', 'college_config'), updates, { merge: true });
    return updates;
  }
  const local = loadLocalDb();
  local.settings = { ...(local.settings || INITIAL_SETTINGS), ...updates };
  saveLocalDb(local);
  return local.settings;
}

/**
 * AI Doubt Solver chat history per user.
 */
export async function getAiChatHistory(userId) {
  if (!userId) return [];
  if (isFirebaseConfigured && db) {
    const snap = await getDoc(doc(db, 'aiChats', userId));
    return snap.exists() ? snap.data().messages || [] : [];
  }
  try {
    const raw = localStorage.getItem(AI_CHATS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    return Array.isArray(map[userId]) ? map[userId] : [];
  } catch {
    return [];
  }
}

export async function saveAiChatHistory(userId, messages) {
  if (!userId) return;
  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'aiChats', userId), { messages, updatedAt: new Date().toISOString() });
    return;
  }
  try {
    const raw = localStorage.getItem(AI_CHATS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[userId] = messages;
    localStorage.setItem(AI_CHATS_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota errors gracefully
  }
}

/**
 * Optional: seed Firestore with demo data when an empty Firebase project is connected.
 */
export async function seedFirestoreWithDemoData() {
  if (!isFirebaseConfigured || !db) {
    return resetLocalDemoDatabase();
  }
  await setDoc(doc(db, 'settings', 'college_config'), INITIAL_SETTINGS, { merge: true });
  const collections = [
    ['departments', INITIAL_DEPARTMENTS],
    ['semesters', INITIAL_SEMESTERS],
    ['subjects', INITIAL_SUBJECTS],
    ['users', INITIAL_USERS],
    ['materials', INITIAL_MATERIALS],
    ['questionPapers', INITIAL_PAPERS],
    ['attendance', INITIAL_ATTENDANCE],
    ['placements', INITIAL_PLACEMENTS],
    ['interviewPrep', INITIAL_INTERVIEW_PREP],
    ['messages', INITIAL_MESSAGES],
    ['complaints', INITIAL_COMPLAINTS],
    ['results', INITIAL_RESULTS],
    ['assessments', INITIAL_ASSESSMENTS],
    ['assessmentAttempts', INITIAL_ASSESSMENT_ATTEMPTS],
    ['timetable', INITIAL_TIMETABLE],
    ['assignments', INITIAL_ASSIGNMENTS],
    ['assignmentSubmissions', INITIAL_ASSIGNMENT_SUBMISSIONS],
    ['announcements', INITIAL_ANNOUNCEMENTS],
    ['appointments', INITIAL_APPOINTMENTS],
    ['teacherFeedback', INITIAL_TEACHER_FEEDBACK],
    ['videoLectures', INITIAL_VIDEO_LECTURES],
    ['studyPlans', INITIAL_STUDY_PLANS],
    ['opportunities', INITIAL_OPPORTUNITIES],
    ['jobApplications', INITIAL_JOB_APPLICATIONS],
    ['resumes', INITIAL_RESUMES],
    ['forumPosts', INITIAL_FORUM_POSTS],
    ['leaveRequests', INITIAL_LEAVE_REQUESTS],
    ['lostFound', INITIAL_LOST_FOUND],
    ['campusEvents', INITIAL_CAMPUS_EVENTS],
    ['notifications', INITIAL_NOTIFICATIONS],
    ['portalFeedback', INITIAL_PORTAL_FEEDBACK]
  ];
  for (const [colName, items] of collections) {
    for (const item of items) {
      const { id, ...rest } = item;
      await setDoc(doc(db, colName, id), rest, { merge: true });
    }
  }
  return true;
}

import { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config';
import { getCollectionData, createCollectionItem } from '../services/storageService';
import { isValidEmail, isStrongPassword, sanitizeText } from '../utils/validators';

const SESSION_KEY = 'campusmate_demo_session_v1';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && auth && db) {
      const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
        if (!fbUser) {
          setUser(null);
          setLoading(false);
          return;
        }
        try {
          const userSnap = await getDoc(doc(db, 'users', fbUser.uid));
          if (userSnap.exists()) {
            setUser({ id: fbUser.uid, uid: fbUser.uid, ...userSnap.data() });
          } else {
            setUser({
              id: fbUser.uid,
              uid: fbUser.uid,
              email: fbUser.email,
              name: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
              role: 'student',
              department: 'CSE',
              semester: 5
            });
          }
        } catch {
          setUser(null);
        } finally {
          setLoading(false);
        }
      });
      return () => unsubscribe();
    }

    // Demo Mode session restore
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved) {
        setUser(JSON.parse(saved));
      }
    } catch {
      localStorage.removeItem(SESSION_KEY);
    } finally {
      setLoading(false);
    }
    return undefined;
  }, []);

  const persistDemoSession = (profile) => {
    setUser(profile);
    localStorage.setItem(SESSION_KEY, JSON.stringify(profile));
  };

  const login = async (email, password) => {
    const cleanEmail = sanitizeText(email, 120).toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      throw new Error('Please enter a valid college email address.');
    }
    if (!isStrongPassword(password)) {
      throw new Error('Password must be at least 6 characters.');
    }

    if (isFirebaseConfigured && auth && db) {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const userSnap = await getDoc(doc(db, 'users', cred.user.uid));
      const profile = userSnap.exists()
        ? { id: cred.user.uid, uid: cred.user.uid, ...userSnap.data() }
        : { id: cred.user.uid, uid: cred.user.uid, email: cleanEmail, name: cleanEmail.split('@')[0], role: 'student' };
      if (profile.status === 'inactive') {
        await signOut(auth);
        throw new Error('Your account has been deactivated by the administrator.');
      }
      setUser(profile);
      return profile;
    }

    // Demo mode login
    const users = await getCollectionData('users');
    const found = users.find((u) => u.email?.toLowerCase() === cleanEmail);
    if (!found) {
      throw new Error('No account found with this email. Try a Demo Quick Sign-In or Register.');
    }
    if (found.status === 'inactive') {
      throw new Error('Your account has been deactivated by the administrator.');
    }
    if (found.password && found.password !== password) {
      throw new Error('Incorrect password. Please try again.');
    }
    persistDemoSession(found);
    return found;
  };

  const loginWithDemoRole = async (role) => {
    if (isFirebaseConfigured) {
      throw new Error('Quick demo buttons are disabled when live Firebase Auth is active.');
    }
    const users = await getCollectionData('users');
    const match = users.find((u) => u.role === role && u.status !== 'inactive');
    if (!match) {
      throw new Error(`No active ${role} demo account found.`);
    }
    persistDemoSession(match);
    return match;
  };

  const register = async ({ name, email, password, role = 'student', department = 'CSE', semester = 5, rollNo = '', subject = '' }) => {
    const cleanName = sanitizeText(name, 80);
    const cleanEmail = sanitizeText(email, 120).toLowerCase();

    if (!cleanName || cleanName.length < 2) {
      throw new Error('Please enter your full name.');
    }
    if (!isValidEmail(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!isStrongPassword(password)) {
      throw new Error('Password must be at least 6 characters.');
    }
    if (!['student', 'faculty'].includes(role)) {
      throw new Error('Self-registration is available for Student and Faculty roles only.');
    }

    const baseProfile = {
      name: cleanName,
      email: cleanEmail,
      role,
      department: sanitizeText(department, 20) || 'CSE',
      status: 'active',
      phone: '+91 98000 00000',
      ...(role === 'student'
        ? {
            semester: Number(semester) || 1,
            rollNo: sanitizeText(rollNo, 24) || `${department}26${Math.floor(100 + Math.random() * 899)}`
          }
        : {
            subject: sanitizeText(subject, 120) || 'Assigned Course',
            designation: 'Assistant Professor',
            officeHours: 'Mon–Fri, 2:00 PM – 4:00 PM'
          })
    };

    if (isFirebaseConfigured && auth && db) {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      const profile = { id: cred.user.uid, uid: cred.user.uid, ...baseProfile };
      await setDoc(doc(db, 'users', cred.user.uid), {
        ...baseProfile,
        createdAt: new Date().toISOString()
      });
      setUser(profile);
      return profile;
    }

    const users = await getCollectionData('users');
    if (users.some((u) => u.email?.toLowerCase() === cleanEmail)) {
      throw new Error('An account with this email already exists.');
    }
    const created = await createCollectionItem('users', { ...baseProfile, password });
    const sessionProfile = { ...created };
    delete sessionProfile.password;
    persistDemoSession(sessionProfile);
    return sessionProfile;
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  const refreshCurrentUser = async () => {
    if (!user?.id) return;
    const users = await getCollectionData('users');
    const updated = users.find((u) => u.id === user.id);
    if (updated) {
      if (!isFirebaseConfigured) {
        persistDemoSession(updated);
      } else {
        setUser(updated);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isFirebaseConfigured,
        login,
        loginWithDemoRole,
        register,
        logout,
        refreshCurrentUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

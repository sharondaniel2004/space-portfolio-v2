import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { DEFAULT_PORTFOLIO_DATA } from './defaultData';
import { getFirebaseServices } from './firebase';

const LOCAL_DATA_KEY = 'space_portfolio_data_v1';
const LOCAL_ADMIN_KEY = 'space_portfolio_local_admin_v1';
const DOC_COLLECTION = 'portfolio';
const DOC_ID = 'main';

export function mergeWithDefaults(data) {
  if (!data || typeof data !== 'object') return structuredClone(DEFAULT_PORTFOLIO_DATA);
  return {
    profile: { ...DEFAULT_PORTFOLIO_DATA.profile, ...(data.profile || {}) },
    technologies: Array.isArray(data.technologies) ? data.technologies : [],
    skills: Array.isArray(data.skills) ? data.skills : [],
    projects: Array.isArray(data.projects) ? data.projects : [],
    achievements: Array.isArray(data.achievements) ? data.achievements : [],
    certifications: Array.isArray(data.certifications) ? data.certifications : [],
    contact: { ...DEFAULT_PORTFOLIO_DATA.contact, ...(data.contact || {}) },
    emailjs: { ...DEFAULT_PORTFOLIO_DATA.emailjs, ...(data.emailjs || {}) },
  };
}

export async function loadPortfolioData() {
  const fb = getFirebaseServices();
  if (fb) {
    try {
      const snap = await getDoc(doc(fb.db, DOC_COLLECTION, DOC_ID));
      if (snap.exists()) {
        const merged = mergeWithDefaults(snap.data());
        localStorage.setItem(LOCAL_DATA_KEY, JSON.stringify(merged));
        return { data: merged, source: 'firebase' };
      }
      return { data: structuredClone(DEFAULT_PORTFOLIO_DATA), source: 'firebase' };
    } catch (err) {
      console.warn('Firestore read failed, falling back to localStorage:', err);
    }
  }

  try {
    const raw = localStorage.getItem(LOCAL_DATA_KEY);
    if (raw) {
      return { data: mergeWithDefaults(JSON.parse(raw)), source: 'local' };
    }
  } catch {
    // ignore
  }
  return { data: structuredClone(DEFAULT_PORTFOLIO_DATA), source: 'local' };
}

export async function savePortfolioData(nextData) {
  const merged = mergeWithDefaults(nextData);
  localStorage.setItem(LOCAL_DATA_KEY, JSON.stringify(merged));

  const fb = getFirebaseServices();
  if (fb) {
    await setDoc(doc(fb.db, DOC_COLLECTION, DOC_ID), {
      ...merged,
      updatedAt: new Date().toISOString(),
    });
    return { savedTo: 'firebase' };
  }
  return { savedTo: 'local' };
}

export async function uploadAssetFile(file, folder = 'uploads') {
  const fb = getFirebaseServices();
  if (fb) {
    const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const storageRef = ref(fb.storage, `${folder}/${safeName}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    return { url, fileName: file.name, storage: 'firebase' };
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ url: reader.result, fileName: file.name, storage: 'local' });
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export async function hashSecret(value) {
  const enc = new TextEncoder().encode(value);
  const hashBuffer = await crypto.subtle.digest('SHA-256', enc);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function getLocalAdmin() {
  try {
    const raw = localStorage.getItem(LOCAL_ADMIN_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function setLocalAdmin(username, password) {
  const passwordHash = await hashSecret(password);
  const payload = { username: username.trim(), passwordHash, createdAt: new Date().toISOString() };
  localStorage.setItem(LOCAL_ADMIN_KEY, JSON.stringify(payload));
  return payload;
}

export async function verifyLocalAdmin(username, password) {
  const admin = getLocalAdmin();
  if (!admin) return false;
  const passwordHash = await hashSecret(password);
  return admin.username === username.trim() && admin.passwordHash === passwordHash;
}

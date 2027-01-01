import { initializeApp, getApps, deleteApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const FIREBASE_CONFIG_KEY = 'space_portfolio_firebase_config';

export function getSavedFirebaseConfig() {
  const envConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  };

  if (envConfig.apiKey && envConfig.projectId) {
    return envConfig;
  }

  try {
    const raw = localStorage.getItem(FIREBASE_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.apiKey && parsed?.projectId) {
        return parsed;
      }
    }
  } catch {
    // ignore malformed localStorage
  }
  return null;
}

export function saveFirebaseConfig(config) {
  localStorage.setItem(FIREBASE_CONFIG_KEY, JSON.stringify(config));
}

export function clearFirebaseConfig() {
  localStorage.removeItem(FIREBASE_CONFIG_KEY);
}

let cached = null;

export function getFirebaseServices() {
  const config = getSavedFirebaseConfig();
  if (!config) return null;

  if (cached && cached.projectId === config.projectId) {
    return cached;
  }

  const existing = getApps();
  const app = existing.length ? existing[0] : initializeApp(config);

  cached = {
    app,
    auth: getAuth(app),
    db: getFirestore(app),
    storage: getStorage(app),
    projectId: config.projectId,
  };
  return cached;
}

export async function resetFirebaseInstance() {
  if (cached?.app) {
    try {
      await deleteApp(cached.app);
    } catch {
      // ignore
    }
  }
  cached = null;
}

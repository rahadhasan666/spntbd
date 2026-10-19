import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Official SPN Firebase configuration provided by administrator
const firebaseConfig = {
  apiKey: "AIzaSyAZ3ZXe4glnZZ6a6NTcZegeiYagWW6FRpQ",
  authDomain: "spnbd-87b2b.firebaseapp.com",
  projectId: "spnbd-87b2b",
  storageBucket: "spnbd-87b2b.firebasestorage.app",
  messagingSenderId: "619873202606",
  appId: "1:619873202606:web:f11ed237c9451e2705d83f",
  measurementId: "G-MZRYB92T6F"
};

// Initialize Firebase singleton
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;

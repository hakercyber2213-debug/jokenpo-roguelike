import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';
import { FIREBASE_CONFIG } from '@/config/firebase-config';

const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(FIREBASE_CONFIG);

export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app, FIREBASE_CONFIG.firestoreDatabaseId);

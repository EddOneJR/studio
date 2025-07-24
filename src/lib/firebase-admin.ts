
import { initializeApp, getApps, getApp, cert, ServiceAccount } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { firebaseAdminConfig } from './config';

let adminApp;

if (getApps().length === 0) {
  // For local development, use service account credentials from .env
  if (process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
    const serviceAccount: ServiceAccount = {
      projectId: firebaseAdminConfig.projectId,
      // The `replace` is crucial for parsing the private key from an environment variable.
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    };
    adminApp = initializeApp({
      credential: cert(serviceAccount),
    });
  } else {
    // For production (e.g., App Hosting), initialize without explicit credentials.
    // It will use Application Default Credentials provided by the environment.
    adminApp = initializeApp();
  }
} else {
  adminApp = getApp();
}

const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

export { adminAuth, adminDb };

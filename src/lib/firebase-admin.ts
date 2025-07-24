
import { initializeApp, getApps, getApp, cert, ServiceAccount } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { firebaseAdminConfig } from './config';

let adminApp;

if (getApps().length === 0) {
  if (process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
    // For local development, use service account credentials from .env
    const serviceAccount: ServiceAccount = {
      projectId: firebaseAdminConfig.projectId,
      privateKey: firebaseAdminConfig.privateKey!.replace(/\\n/g, '\n'),
      clientEmail: firebaseAdminConfig.clientEmail!,
    };
    adminApp = initializeApp({
      credential: cert(serviceAccount),
    });
  } else {
    // For production (e.g., App Hosting), initialize without explicit credentials
    // It will use Application Default Credentials.
    adminApp = initializeApp();
  }
} else {
  adminApp = getApp();
}


const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

export { adminAuth, adminDb };

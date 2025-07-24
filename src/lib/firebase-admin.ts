
import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { firebaseAdminConfig } from './config';

// It's safer to use environment variables for service account credentials
const serviceAccount = {
  projectId: firebaseAdminConfig.projectId,
  privateKey: firebaseAdminConfig.privateKey,
  clientEmail: firebaseAdminConfig.clientEmail,
};

const adminApp = !getApps().length
  ? initializeApp({
      credential: cert(serviceAccount),
    })
  : getApp();

const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

export { adminAuth, adminDb };

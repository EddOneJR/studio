
import { initializeApp, getApps, getApp, cert, App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { firebaseAdminConfig } from './config';

let adminApp: App;

if (!getApps().length) {
  const { privateKey, clientEmail, projectId } = firebaseAdminConfig;

  // For local development, use service account credentials from .env.local
  // In production (like App Hosting), these will be undefined, and initializeApp()
  // will use Application Default Credentials.
  if (privateKey && clientEmail) {
    const serviceAccount = {
      projectId,
      privateKey: privateKey.replace(/\\n/g, '\n'), // Crucial for parsing from env
      clientEmail,
    };
    adminApp = initializeApp({
      credential: cert(serviceAccount),
    });
  } else {
    // For production environments where variables aren't set.
    // Relies on Google Application Default Credentials.
    console.log("Initializing Firebase Admin with Application Default Credentials.");
    adminApp = initializeApp();
  }
} else {
  adminApp = getApp();
}

const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

export { adminAuth, adminDb };

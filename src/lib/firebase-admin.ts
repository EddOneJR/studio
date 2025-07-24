
import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

// It's safer to use environment variables for service account credentials
const serviceAccount = {
  projectId: process.env.GCLOUD_PROJECT || "help3-htgh1",
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};

// Check if the required environment variables are set
if (!serviceAccount.privateKey || !serviceAccount.clientEmail) {
  throw new Error(
    'Firebase Admin initialization failed. Make sure FIREBASE_PRIVATE_KEY and FIREBASE_CLIENT_EMAIL environment variables are set.'
  );
}


const adminApp = !getApps().length
  ? initializeApp({
      credential: cert(serviceAccount),
    })
  : getApp();

const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

export { adminAuth, adminDb };

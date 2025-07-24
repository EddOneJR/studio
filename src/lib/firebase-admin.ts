
import { initializeApp, getApps, getApp, ServiceAccount } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

// It's safer to use environment variables for service account credentials
const serviceAccount: ServiceAccount = {
  projectId: process.env.GCLOUD_PROJECT || "help3-htgh1",
  // The private key can be tricky with line breaks. Using environment variables is best.
  // For Studio, the environment is often pre-configured, so this might work directly.
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};

const adminApp = !getApps().length
  ? initializeApp({
      credential: {
        projectId: serviceAccount.projectId,
        clientEmail: serviceAccount.clientEmail,
        privateKey: serviceAccount.privateKey,
      },
    })
  : getApp();

const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

export { adminAuth, adminDb };


import { initializeApp, getApps, getApp, cert, App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

function initializeAdminApp() {
  if (getApps().length) {
    return getApp();
  }

  const privateKey = process.env.FIREBASE_PRIVATE_KEY;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const projectId = process.env.GCLOUD_PROJECT || 'help3-htgh1';

  if (!privateKey || !clientEmail) {
    console.error("Firebase Admin credentials are not set in environment variables. Attempting to use Application Default Credentials.");
    return initializeApp({ projectId });
  }

  const formattedPrivateKey = privateKey.replace(/\\n/g, '\n');

  return initializeApp({
    credential: cert({
      projectId,
      privateKey: formattedPrivateKey,
      clientEmail,
    }),
  });
}

const adminApp = initializeAdminApp();
const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

export { adminAuth, adminDb };

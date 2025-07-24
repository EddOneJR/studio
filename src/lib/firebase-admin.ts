
import { initializeApp, getApps, getApp, cert, App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

function initializeAdminApp(): App {
  const existingApp = getApps().find(app => app.name === 'admin');
  if (existingApp) {
    return existingApp;
  }

  const privateKey = process.env.FIREBASE_PRIVATE_KEY;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const projectId = process.env.GCLOUD_PROJECT || 'help3-htgh1';

  if (privateKey && clientEmail) {
    const formattedPrivateKey = privateKey.replace(/\\n/g, '\n');
    try {
      return initializeApp({
        credential: cert({
          projectId,
          privateKey: formattedPrivateKey,
          clientEmail,
        }),
      }, 'admin');
    } catch (error) {
       console.error("Error initializing with service account, falling back to default.", error);
    }
  }
  
  // Fallback for environments where ADC is available (like production)
  console.log("Initializing Firebase Admin with Application Default Credentials.");
  return initializeApp({ projectId });
}

const adminApp = initializeAdminApp();
const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

export { adminAuth, adminDb, adminApp };

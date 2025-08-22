
import type { App } from 'firebase-admin/app';
import type { Auth } from 'firebase-admin/auth';
import type { Firestore } from 'firebase-admin/firestore';

// A inicialização do Firebase Admin foi comentada para desconectar o app.
/*
import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const projectId = process.env.GCLOUD_PROJECT || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

if (!privateKey || !clientEmail || !projectId) {
  throw new Error(
    'As credenciais do Firebase Admin não foram encontradas nas variáveis de ambiente.'
  );
}

// Inicializa o Firebase Admin SDK apenas uma vez
const adminApp: App =
  getApps().find((app) => app.name === 'admin') ||
  initializeApp(
    {
      credential: cert({
        projectId,
        privateKey,
        clientEmail,
      }),
    },
    'admin'
  );

const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

export { adminAuth, adminDb, adminApp };
*/

// Exporta nulos para evitar que a aplicação quebre em outros lugares.
const adminAuth: Auth | null = null;
const adminDb: Firestore | null = null;
const adminApp: App | null = null;

export { adminAuth, adminDb, adminApp };

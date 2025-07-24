
import { initializeApp, getApps, getApp, cert, App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

function initializeAdminApp(): App {
  // Evita reinicializações múltiplas, o que causa erros.
  if (getApps().find(app => app.name === 'admin')) {
    return getApp('admin');
  }

  const privateKey = process.env.FIREBASE_PRIVATE_KEY;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const projectId = process.env.GCLOUD_PROJECT || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  if (!privateKey || !clientEmail || !projectId) {
    console.error('Credenciais do Firebase Admin não encontradas nas variáveis de ambiente.');
    // Tenta inicializar com Application Default Credentials (ADC), comum em ambientes de produção.
    console.log("Tentando inicializar com Application Default Credentials...");
    return initializeApp({ projectId }, 'admin');
  }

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
     console.error("Erro ao inicializar o Firebase Admin com as credenciais, verifique o .env", error);
     throw new Error("Falha na inicialização do Firebase Admin.");
  }
}

const adminApp = initializeAdminApp();
const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

export { adminAuth, adminDb, adminApp };


import { initializeApp, getApps, getApp, cert, App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { firebaseAdminConfig } from './config';

let adminApp: App;

if (!getApps().length) {
  const { privateKey, clientEmail, projectId } = firebaseAdminConfig;

  // Para desenvolvimento local, use credenciais da conta de serviço de .env.local
  // Em produção (como App Hosting), elas serão indefinidas e initializeApp()
  // usará as Credenciais Padrão do Aplicativo.
  if (privateKey && clientEmail) {
    // A chave privada do .env pode vir com literais '\n' em vez de novas linhas reais.
    // É crucial substituí-los para que a chave seja analisada corretamente.
    const formattedPrivateKey = privateKey.replace(/\\n/g, '\n');
    
    adminApp = initializeApp({
      credential: cert({
        projectId,
        privateKey: formattedPrivateKey,
        clientEmail,
      }),
    });
  } else {
    // Para ambientes de produção onde as variáveis não estão definidas.
    // Depende das Credenciais Padrão do Aplicativo Google.
    console.log("Inicializando o Firebase Admin com as Credenciais Padrão do Aplicativo.");
    adminApp = initializeApp();
  }
} else {
  adminApp = getApp();
}

const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

export { adminAuth, adminDb };

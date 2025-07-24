
import { initializeApp, getApps, getApp, cert, App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

let adminApp: App;

if (!getApps().length) {
  // Lê as variáveis de ambiente diretamente.
  // Isso é crucial para ambientes de servidor como as Server Actions do Next.js.
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const projectId = process.env.GCLOUD_PROJECT || 'help3-htgh1';

  // Em desenvolvimento local, usa credenciais da conta de serviço de .env.local.
  // Em produção (como App Hosting), as variáveis de ambiente podem não estar definidas,
  // e initializeApp() usará as Credenciais Padrão do Aplicativo.
  if (privateKey && clientEmail) {
    // A chave privada do .env pode vir com literais '\\n' em vez de novas linhas reais.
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
    // Para ambientes de produção onde as variáveis de ambiente não estão definidas.
    // Depende das Credenciais Padrão do Aplicativo Google.
    console.log("Inicializando o Firebase Admin com as Credenciais Padrão do Aplicativo.");
    adminApp = initializeApp({
      projectId,
    });
  }
} else {
  adminApp = getApp();
}

const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

export { adminAuth, adminDb };

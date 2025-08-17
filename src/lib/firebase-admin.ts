
import { initializeApp, getApps, getApp, cert, App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

// Função para inicializar o Firebase Admin SDK
function initializeAdminApp(): App {
  // Evita reinicializações múltiplas, que causam erros.
  const existingApp = getApps().find(app => app.name === 'admin');
  if (existingApp) {
    return existingApp;
  }

  // Lê as credenciais das variáveis de ambiente
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  // O projectId é crucial para a inicialização
  const projectId = process.env.GCLOUD_PROJECT || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  // Verifica se as credenciais essenciais estão presentes
  if (!privateKey || !clientEmail || !projectId) {
    console.error('ERRO: Credenciais do Firebase Admin não encontradas nas variáveis de ambiente. Verifique seu arquivo .env');
    // Em um ambiente de produção (ex: Vercel, Google Cloud Run), ele pode tentar usar ADC
    // mas para desenvolvimento local, é melhor lançar um erro claro.
    throw new Error('As variáveis de ambiente FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL e GCLOUD_PROJECT (ou NEXT_PUBLIC_FIREBASE_PROJECT_ID) são obrigatórias.');
  }

  // **CORREÇÃO CRÍTICA:** Formata a chave privada, pois as variáveis de ambiente escapam os caracteres de nova linha
  const formattedPrivateKey = privateKey.replace(/\\n/g, '\n');
  
  try {
    // Inicializa o app com as credenciais
    return initializeApp({
      credential: cert({
        projectId,
        privateKey: formattedPrivateKey,
        clientEmail,
      }),
    }, 'admin'); // Nomeia a instância para evitar conflitos
  } catch (error: any) {
     console.error("Erro Crítico ao inicializar o Firebase Admin SDK:", error.message);
     // Lança o erro para que a aplicação não continue com uma configuração inválida
     throw new Error("Falha na inicialização do Firebase Admin. Verifique as credenciais no arquivo .env");
  }
}

// Exporta a instância inicializada do app e dos serviços
const adminApp = initializeAdminApp();
const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

export { adminAuth, adminDb, adminApp };

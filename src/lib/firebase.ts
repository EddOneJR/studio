
import { initializeApp, getApp, getApps, FirebaseOptions } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from "firebase/auth";
import { getFunctions } from 'firebase/functions';

// As variáveis de ambiente não estavam sendo carregadas corretamente no cliente.
// A configuração foi limpa para desconectar o app do Firebase.
const firebaseConfig: FirebaseOptions = {
  apiKey: undefined,
  authDomain: undefined,
  projectId: undefined,
  storageBucket: undefined, 
  messagingSenderId: undefined,
  appId: undefined
};

// Garante que a configuração existe antes de tentar inicializar.
if (!firebaseConfig.apiKey) {
    console.warn("A configuração do Firebase no lado do cliente está ausente. O app está desconectado do Firebase.");
}

// Inicializa o Firebase, evitando reinicializações múltiplas que causam erros.
const app = !getApps().length && firebaseConfig.apiKey ? initializeApp(firebaseConfig) : (getApps().length > 0 ? getApp() : null);
const db = app ? getFirestore(app) : null;
const auth = app ? getAuth(app) : null;
const functions = app ? getFunctions(app) : null;

export { app, db, auth, functions };

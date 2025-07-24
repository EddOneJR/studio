
import { initializeApp, getApp, getApps, FirebaseOptions } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from "firebase/auth";
import { getFunctions } from 'firebase/functions';

// As variáveis de ambiente não estavam sendo carregadas corretamente no cliente.
// Para garantir a conexão, a configuração pública é definida diretamente aqui.
// Esta é uma prática segura para as chaves públicas do Firebase.
const firebaseConfig: FirebaseOptions = {
  apiKey: "AIzaSyCgrvaWb5yFVL2-oECefNHtOCzYACyc4Lg",
  authDomain: "help3-htgh1.firebaseapp.com",
  projectId: "help3-htgh1",
  storageBucket: "help3-htgh1.appspot.com", // Corrigido para o formato correto
  messagingSenderId: "1069758731255",
  appId: "1:1069758731255:web:5b237fc68877c39015d4f2"
};

// Garante que a configuração existe antes de tentar inicializar.
if (!firebaseConfig.apiKey) {
    throw new Error("A configuração do Firebase no lado do cliente está ausente. Verifique o arquivo src/lib/firebase.ts");
}

// Inicializa o Firebase, evitando reinicializações múltiplas que causam erros.
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);
const functions = getFunctions(app);

export { app, db, auth, functions };

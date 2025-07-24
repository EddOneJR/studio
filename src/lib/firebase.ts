
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "help3-htgh1",
  appId: "1:1069758731255:web:5b237fc68877c39015d4f2",
  storageBucket: "help3-htgh1.firebasestorage.app",
  apiKey: "AIzaSyCgrvaWb5yFVL2-oECefNHtOCzYACyc4Lg",
  authDomain: "help3-htgh1.firebaseapp.com",
  messagingSenderId: "1069758731255"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };

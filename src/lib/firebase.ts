
import { initializeApp, getApp, getApps, FirebaseOptions } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from "firebase/auth";
import { getFunctions } from 'firebase/functions';
import { getAuth as getAdminAuth, initializeApp as initializeAdminApp, getApps as getAdminApps, getApp as getAdminApp } from 'firebase-admin/auth';

const firebaseConfig: FirebaseOptions = {
  projectId: "help3-htgh1",
  appId: "1:1069758731255:web:5b237fc68877c39015d4f2",
  storageBucket: "help3-htgh1.firebasestorage.app",
  apiKey: "AIzaSyCgrvaWb5yFVL2-oECefNHtOCzYACyc4Lg",
  authDomain: "help3-htgh1.firebaseapp.com",
  messagingSenderId: "1069758731255"
};

// Initialize Firebase for the client
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);
const functions = getFunctions(app);

// Initialize Firebase Admin SDK for the server
const adminApp = !getAdminApps().length ? initializeAdminApp({ projectId: firebaseConfig.projectId }) : getAdminApp();
const adminAuth = getAdminAuth(adminApp);

export { db, auth, functions, adminAuth };

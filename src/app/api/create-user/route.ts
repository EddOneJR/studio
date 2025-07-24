
import { NextRequest, NextResponse } from 'next/server';
import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, doc, setDoc } from 'firebase-admin/firestore';

// Função de inicialização dedicada para garantir que a API Route tenha seu próprio escopo seguro.
function initializeApiAdminApp() {
  const appName = 'firebase-admin-api-route';
  const existingApp = getApps().find(app => app.name === appName);
  if (existingApp) {
    return existingApp;
  }

  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const projectId = process.env.GCLOUD_PROJECT || 'help3-htgh1';

  if (!privateKey || !clientEmail) {
    console.error('API ROUTE ERROR: Firebase Admin credentials are not set in environment variables.');
    throw new Error('Server configuration error: Firebase credentials not found for API route.');
  }

  return initializeApp({
    credential: cert({
      projectId,
      privateKey,
      clientEmail,
    }),
  }, appName);
}


export async function POST(req: NextRequest) {
  try {
    const adminApp = initializeApiAdminApp();
    const adminAuth = getAuth(adminApp);
    const adminDb = getFirestore(adminApp);

    const body = await req.json();
    const { email, password, name, role } = body;

    if (!email || !password || !name || !role) {
      return NextResponse.json({ success: false, message: 'Missing required fields.' }, { status: 400 });
    }

    // Lógica especial para o administrador para redefinir o acesso
    if (email.toLowerCase() === 'jjuniorfla2@gmail.com') {
      let userRecord;
      try {
        // Tenta buscar o usuário pelo e-mail
        userRecord = await adminAuth.getUserByEmail(email);
        // Se encontrar, força a atualização da senha e do nome
        await adminAuth.updateUser(userRecord.uid, {
          password: '123456',
          displayName: name,
        });
      } catch (error: any) {
        // Se não encontrar, cria o usuário do zero com a senha padrão
        if (error.code === 'auth/user-not-found') {
          userRecord = await adminAuth.createUser({
            email: email,
            password: '123456',
            displayName: name,
          });
        } else {
          // Se for outro erro, lança para o catch principal
          throw error;
        }
      }

      // Garante que o perfil no Firestore está correto e ativo
      await setDoc(doc(adminDb, 'users', userRecord.uid), {
        name,
        email,
        role: 'Admin',
        status: 'Ativo',
      }, { merge: true });

      return NextResponse.json({ success: true, message: 'Admin account configured. Please log in.' }, { status: 200 });
    }

    // Lógica para usuários normais
    const userRecord = await adminAuth.createUser({
      email,
      password,
      displayName: name,
    });

    await setDoc(doc(adminDb, 'users', userRecord.uid), {
      name,
      email,
      role,
      status: 'Ativo',
    });

    return NextResponse.json({ success: true, message: 'User created successfully.' }, { status: 201 });

  } catch (error: any) {
    console.error('Error in /api/create-user:', error);
    let message = error.message || 'An unknown error occurred.';
    if (error.code === 'auth/email-already-exists') {
      message = 'This email is already in use by another account.';
    }
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

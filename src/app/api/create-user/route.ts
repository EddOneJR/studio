
import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, doc, setDoc } from 'firebase-admin/firestore';
import { adminApp } from '@/lib/firebase-admin';

export async function POST(req: NextRequest) {
  try {
    const adminAuth = getAuth(adminApp);
    const adminDb = getFirestore(adminApp);

    const body = await req.json();
    const { email, password, name, role } = body;

    // Lógica especial para o administrador master - VERIFICADA PRIMEIRO
    if (email && email.toLowerCase() === 'master@help3.com') {
        let userRecord;
        try {
            userRecord = await adminAuth.getUserByEmail(email);
            // Atualiza a senha e o nome se o usuário já existir
            await adminAuth.updateUser(userRecord.uid, {
                password: 'master123',
                displayName: name || 'Master Admin', // Usa o nome fornecido ou um padrão
            });
        } catch (error: any) {
            // Se não for encontrado, cria um novo usuário
            if (error.code === 'auth/user-not-found') {
                userRecord = await adminAuth.createUser({
                    email: email,
                    password: 'master123',
                    displayName: name || 'Master Admin',
                });
            } else {
                throw error; // Lança outros erros para o bloco catch principal
            }
        }

        // Garante que o perfil no Firestore esteja correto e ativo, definindo a role como Admin
        await setDoc(doc(adminDb, 'users', userRecord.uid), {
            name: name || 'Master Admin',
            email,
            role: 'Admin', // Força a role correta
            status: 'Ativo',
        }, { merge: true });

        return NextResponse.json({ success: true, message: 'Conta de administrador master configurada. Use a senha "master123" para fazer o login.' }, { status: 200 });
    }

    // Validação para usuários normais
    if (!email || !password || !name || !role) {
      return NextResponse.json({ success: false, message: 'Campos obrigatórios ausentes: nome, email, senha e função são necessários.' }, { status: 400 });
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

    return NextResponse.json({ success: true, message: 'Usuário criado com sucesso.' }, { status: 201 });

  } catch (error: any) {
    console.error('Erro detalhado em /api/create-user:', error);

    let message = 'Ocorreu um erro desconhecido ao processar sua solicitação.';
    if (error.code === 'auth/email-already-exists') {
      message = 'Este e-mail já está em uso por outra conta.';
    } else if (error.message.includes('insufficient permission') || error.code === 'auth/configuration-not-found') {
      message = 'Erro de configuração do servidor: As credenciais do Firebase Admin são inválidas ou não foram encontradas no ambiente. Verifique o arquivo .env.';
    }
    
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

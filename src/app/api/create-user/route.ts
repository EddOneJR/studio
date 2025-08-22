
import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { doc, setDoc } from 'firebase-admin/firestore';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, name, role } = body;

    // Lógica especial para o administrador master - VERIFICADA PRIMEIRO
    if (email && email.toLowerCase() === 'jjuniorfla2@gmail.com') {
      let userRecord;
      try {
        // Tenta buscar o usuário pelo email
        userRecord = await adminAuth.getUserByEmail(email);
        // Se o usuário já existe, atualiza a senha e o nome
        await adminAuth.updateUser(userRecord.uid, {
          password: '32785017',
          displayName: 'master',
        });
      } catch (error: any) {
        // Se o usuário não for encontrado, cria um novo
        if (error.code === 'auth/user-not-found') {
          userRecord = await adminAuth.createUser({
            email: email,
            password: '32785017',
            displayName: 'master',
          });
        } else {
          // Lança outros erros para o bloco catch principal
          throw error; 
        }
      }

      // Garante que o perfil no Firestore esteja correto e ativo, definindo o papel como Admin
      await setDoc(doc(adminDb, 'users', userRecord.uid), {
        name: 'master',
        email,
        role: 'Admin', // Força o papel correto
        status: 'Ativo',
      }, { merge: true });

      return NextResponse.json({ success: true, message: 'Conta de administrador master configurada. Use a senha fornecida para fazer o login.' }, { status: 200 });
    }

    // Validação para usuários normais
    if (!email || !password || !name || !role) {
      return NextResponse.json({ success: false, message: 'Campos obrigatórios ausentes: nome, email, senha e função são necessários.' }, { status: 400 });
    }
     if (role === 'Admin') {
        return NextResponse.json({ success: false, message: 'A criação de administradores só pode ser feita pelo painel de controle.' }, { status: 403 });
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
    } else if (error.message.includes('insufficient permission') || error.code === 'auth/configuration-not-found' || error.message.includes('credential')) {
      message = 'Erro de configuração do servidor: As credenciais do Firebase Admin são inválidas ou não foram encontradas no ambiente. Verifique o arquivo .env.';
    }
    
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

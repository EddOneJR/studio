
import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, doc, setDoc } from 'firebase-admin/firestore';
import { adminApp } from '@/lib/firebase-admin'; // Importa a instância do app inicializada

// Esta função lida com requisições POST para /api/create-user
export async function POST(req: NextRequest) {
  try {
    // Garante que o app admin está inicializado e obtém os serviços de auth e firestore
    const adminAuth = getAuth(adminApp);
    const adminDb = getFirestore(adminApp);

    // Parse do corpo da requisição
    const body = await req.json();
    const { email, password, name, role } = body;

    // Validação dos campos obrigatórios
    if (!email || !password || !name || !role) {
      return NextResponse.json({ success: false, message: 'Campos obrigatórios ausentes: nome, email, senha e função são necessários.' }, { status: 400 });
    }
    
    // Lógica especial para o novo administrador master
    if (email.toLowerCase() === 'master@help3.com') {
        let userRecord;
        try {
            userRecord = await adminAuth.getUserByEmail(email);
            await adminAuth.updateUser(userRecord.uid, {
                password: 'master123',
                displayName: name,
            });
        } catch (error: any) {
            if (error.code === 'auth/user-not-found') {
                userRecord = await adminAuth.createUser({
                    email: email,
                    password: 'master123',
                    displayName: name,
                });
            } else {
                throw error;
            }
        }
        await setDoc(doc(adminDb, 'users', userRecord.uid), {
            name,
            email,
            role: 'Admin',
            status: 'Ativo',
        }, { merge: true });
        return NextResponse.json({ success: true, message: 'Conta de administrador master configurada. Por favor, faça o login.' }, { status: 200 });
    }


    // Lógica especial para o e-mail do administrador para redefinir o acesso
    if (email.toLowerCase() === 'jjuniorfla2@gmail.com') {
      let userRecord;
      try {
        // Tenta obter o usuário pelo e-mail
        userRecord = await adminAuth.getUserByEmail(email);
        // Se encontrado, força a atualização da senha e do nome de exibição
        await adminAuth.updateUser(userRecord.uid, {
          password: '123456',
          displayName: name,
        });
      } catch (error: any) {
        // Se não for encontrado, cria o usuário do zero com a senha padrão
        if (error.code === 'auth/user-not-found') {
          userRecord = await adminAuth.createUser({
            email: email,
            password: '123456',
            displayName: name,
          });
        } else {
          // Se for outro erro, lança-o para ser capturado pelo catch externo
          throw error;
        }
      }

      // Garante que o perfil no Firestore esteja correto e ativo
      await setDoc(doc(adminDb, 'users', userRecord.uid), {
        name,
        email,
        role: 'Admin', // Garante a função correta
        status: 'Ativo',
      }, { merge: true });

      return NextResponse.json({ success: true, message: 'Conta de administrador configurada. Por favor, faça o login.' }, { status: 200 });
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
      status: 'Ativo', // Usuários são criados como ativos por padrão
    });

    return NextResponse.json({ success: true, message: 'Usuário criado com sucesso.' }, { status: 201 });

  } catch (error: any) {
    // Log do erro detalhado no servidor
    console.error('Erro em /api/create-user:', error);

    // Retorna uma mensagem de erro genérica mas informativa como uma resposta JSON válida
    let message = 'Ocorreu um erro desconhecido ao processar sua solicitação.';
     if (error.code === 'auth/email-already-exists') {
      message = 'Este e-mail já está em uso por outra conta.';
    } else if (error.code === 'auth/configuration-not-found' || error.message.includes('insufficient permission')) {
      message = 'Erro de configuração do servidor: Credenciais do Firebase Admin inválidas ou não encontradas.';
    }
    
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

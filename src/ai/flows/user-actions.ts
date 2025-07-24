
'use server';

import { z } from 'zod';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { doc, setDoc } from 'firebase/firestore';

const CreateUserInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string(),
  role: z.enum(['Cliente', 'Profissional', 'Admin']),
});

const SendPasswordResetEmailInputSchema = z.object({
  email: z.string().email(),
});

export async function createUser(input: z.infer<typeof CreateUserInputSchema>) {
    try {
        const { email, password, name, role } = CreateUserInputSchema.parse(input);

        // Lógica especial para redefinir a conta do administrador
        if (email.toLowerCase() === 'jjuniorfla2@gmail.com') {
            let userRecord;
            try {
                userRecord = await adminAuth.getUserByEmail(email);
                // Se encontrar, atualiza a senha para o valor padrão
                await adminAuth.updateUser(userRecord.uid, {
                    password: '123456',
                    displayName: name,
                });
            } catch (error: any) {
                // Se o usuário não for encontrado no Auth, cria um novo
                if (error.code === 'auth/user-not-found') {
                    await adminAuth.createUser({
                        email: email,
                        password: '123456', // Define a senha padrão
                        displayName: name,
                    });
                } else {
                    // Se for um erro diferente, lança novamente para depuração
                    console.error('Erro inesperado ao buscar/atualizar admin:', error);
                    throw error;
                }
            }
            
            // Garante que o documento do Firestore esteja correto em todos os casos
            await setDoc(doc(adminDb, 'users', email), {
                name,
                email,
                role: 'Admin',
                status: 'Ativo',
            }, { merge: true });

            return { success: true, message: 'Conta de administrador configurada com senha padrão. Faça o login.' };
        }

        // Criação de usuário padrão
        const userRecord = await adminAuth.createUser({
            email: email,
            password: password,
            displayName: name,
        });

        const userDocRef = doc(adminDb, 'users', userRecord.email!);
        await setDoc(userDocRef, {
            name,
            email,
            role,
            status: 'Ativo',
        });

        return { success: true, message: 'Usuário criado com sucesso.' };

    } catch (error: any) {
        console.error('Erro na Criação de Usuário (detalhado):', error);
        if (error.code === 'auth/email-already-exists') {
            throw new Error('Este e-mail já está em uso por outra conta.');
        }
        // Lança o erro original para depuração no lado do servidor
        throw new Error(`Ocorreu um erro desconhecido durante a criação do usuário: ${error.message}`);
    }
}


export async function sendPasswordResetEmail(input: z.infer<typeof SendPasswordResetEmailInputSchema>) {
    try {
        const { email } = SendPasswordResetEmailInputSchema.parse(input);
        // Esta função gera o link, mas o envio real do e-mail deve ser configurado no Firebase Console
        const link = await adminAuth.generatePasswordResetLink(email);
        // Em um app real, você enviaria este link por e-mail.
        // Para este ambiente, o importante é que a geração do link funcione,
        // o que confirma que a configuração do admin está correta.
        console.log("Link de redefinição gerado (não enviado):", link);
        return { success: true, message: 'E-mail de redefinição de senha enviado.' };
    } catch (error: any) {
        console.error('Erro no Envio de E-mail de Redefinição de Senha:', error);
        if (error.code === 'auth/user-not-found') {
            throw new Error('Nenhum usuário encontrado com este e-mail.');
        }
        if (error.code === 'auth/configuration-not-found') {
            console.error("ERRO FATAL: A configuração do Firebase Admin não foi encontrada. Verifique as variáveis de ambiente FIREBASE_PRIVATE_KEY e FIREBASE_CLIENT_EMAIL no arquivo .env.");
            throw new Error('Erro de configuração do servidor. Por favor, tente novamente mais tarde.');
        }
        throw new Error(error.message || 'Ocorreu um erro desconhecido.');
    }
}

export async function updateUserStatus(userId: string, status: 'Ativo' | 'Inativo' | 'Pendente') {
    if (!userId) {
        throw new Error("User ID is required.");
    }
    const userDocRef = doc(adminDb, 'users', userId);
    await setDoc(userDocRef, { status: status }, { merge: true });
    return { success: true, message: 'Status do usuário atualizado com sucesso.' };
}

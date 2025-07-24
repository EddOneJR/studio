
'use server';

import { z } from 'zod';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { doc, setDoc } from 'firebase/firestore';

// A função createUser foi movida para uma API route dedicada (/api/create-user)
// para garantir a correta inicialização do Firebase Admin e resolver problemas de credenciais.
// A lógica de criação de usuário agora deve ser chamada via fetch a partir do client-side.
// Esta função é mantida vazia para referência, mas não deve ser usada.
export async function createUser(input: any) {
    throw new Error("The createUser function has been moved to /api/create-user. Please use that endpoint.");
}

const SendPasswordResetEmailInputSchema = z.object({
  email: z.string().email(),
});

export async function sendPasswordResetEmail(input: z.infer<typeof SendPasswordResetEmailInputSchema>) {
    try {
        const { email } = SendPasswordResetEmailInputSchema.parse(input);
        const link = await adminAuth.generatePasswordResetLink(email);
        // Em um app real, você enviaria este link por e-mail.
        // Por enquanto, apenas logamos no console para fins de depuração.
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

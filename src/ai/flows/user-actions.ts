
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

        // Check if user already exists in Auth
        try {
            await adminAuth.getUserByEmail(email);
            // If the above line doesn't throw, user exists.
            // We can update their Firestore data just in case, but the primary action is to throw.
            const userDocRef = doc(adminDb, 'users', email);
            await setDoc(userDocRef, {
                name,
                email,
                role,
                status: 'Ativo',
            }, { merge: true });
            throw new Error('Este e-mail já está em uso por outra conta.');
        } catch (error: any) {
            // "user-not-found" is the expected error if the user does not exist, so we can proceed.
            if (error.code !== 'auth/user-not-found') {
                throw error; // Re-throw other auth errors (e.g., connection issues or the one we threw above)
            }
        }

        // Create user in Firebase Auth only if they don't exist
        await adminAuth.createUser({
            email: email,
            password: password,
            displayName: name,
        });

        // Create user document in Firestore.
        const userDocRef = doc(adminDb, 'users', email);
        await setDoc(userDocRef, {
            name,
            email,
            role,
            status: 'Ativo', // Default status for new users
        }, { merge: true });

        return { success: true, message: 'Usuário criado com sucesso.' };

    } catch (error: any) {
        console.error('Erro na Criação de Usuário:', error);
        // Ensure custom messages are passed through
        if (error.message === 'Este e-mail já está em uso por outra conta.') {
            throw error;
        }
        throw new Error('Ocorreu um erro desconhecido durante a criação do usuário.');
    }
}


export async function sendPasswordResetEmail(input: z.infer<typeof SendPasswordResetEmailInputSchema>) {
    try {
        const { email } = SendPasswordResetEmailInputSchema.parse(input);
        // This will send the password reset link. It implicitly checks for user existence.
        await adminAuth.generatePasswordResetLink(email);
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

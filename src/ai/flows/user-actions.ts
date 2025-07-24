
'use server';

import { z } from 'zod';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { doc, setDoc } from 'firebase/firestore';

// A função de criação de usuário foi movida permanentemente para a API Route /api/create-user
// para garantir a inicialização correta do Firebase Admin e resolver problemas de credenciais.
// A lógica de criação de usuário deve ser chamada via fetch a partir do client-side.
export async function createUser(input: any) {
    throw new Error("A função createUser foi movida para /api/create-user. Por favor, use esse endpoint.");
}

// A função de envio de e-mail de redefinição de senha foi movida para o lado do cliente (user-auth-form.tsx)
// para usar o SDK do cliente, que tem as permissões corretas para esta ação, contornando o erro de permissão do Admin SDK.
export async function sendPasswordResetEmail(input: any) {
    throw new Error("A função sendPasswordResetEmail foi movida para o client-side para usar o SDK correto.");
}

export async function updateUserStatus(userId: string, status: 'Ativo' | 'Inativo' | 'Pendente') {
    if (!userId) {
        throw new Error("User ID is required.");
    }
    const userDocRef = doc(adminDb, 'users', userId);
    await setDoc(userDocRef, { status: status }, { merge: true });
    return { success: true, message: 'Status do usuário atualizado com sucesso.' };
}

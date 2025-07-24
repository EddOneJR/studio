
'use server';
/**
 * @fileOverview Fluxos de gerenciamento de usuários para Firebase Authentication e Firestore.
 *
 * - createUser - Cria um usuário no Firebase Auth e Firestore.
 * - sendPasswordResetEmail - Envia um e-mail de redefinição de senha.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { doc, setDoc } from 'firebase/firestore';

// Define esquemas para entrada
const CreateUserInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6), 
  name: z.string(),
  role: z.enum(['Cliente', 'Profissional', 'Admin']),
});

const SendPasswordResetEmailInputSchema = z.object({
  email: z.string().email(),
});

const UpdateUserStatusInputSchema = z.object({
    userId: z.string(),
    status: z.enum(['Ativo', 'Inativo', 'Pendente']),
});


// Define o esquema de saída (pode ser uma confirmação simples)
const ActionOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

// Funções de wrapper exportadas
export async function createUser(input: z.infer<typeof CreateUserInputSchema>) {
  return await createUserFlow(input);
}

export async function sendPasswordResetEmail(input: z.infer<typeof SendPasswordResetEmailInputSchema>) {
    return await sendPasswordResetEmailFlow(input);
}

export async function updateUserStatus(input: z.infer<typeof UpdateUserStatusInputSchema>) {
    const userDocRef = doc(adminDb, 'users', input.userId);
    await setDoc(userDocRef, { status: input.status }, { merge: true });
    return { success: true, message: 'Status do usuário atualizado com sucesso.' };
}


// Fluxos Genkit
const createUserFlow = ai.defineFlow(
  {
    name: 'createUserFlow',
    inputSchema: CreateUserInputSchema,
    outputSchema: ActionOutputSchema,
  },
  async (input) => {
    try {
      const { email, password, name, role } = input;
      
      // Checa se o usuário já existe no Firebase Auth
      try {
        await adminAuth.getUserByEmail(email);
        // Se o usuário existe, não podemos criar um novo. Lançamos um erro específico.
        throw new Error('Este e-mail já está em uso por outra conta. Tente fazer login ou redefinir sua senha.');
      } catch (error: any) {
        // Se o erro for 'auth/user-not-found', significa que podemos prosseguir com a criação.
        if (error.code !== 'auth/user-not-found') {
          // Se for qualquer outro erro (ex: 'auth/email-already-exists' ou um erro de rede), lançamos ele.
          throw error;
        }
      }

      // Criar usuário no Firebase Auth se não existir
      await adminAuth.createUser({
        email: email,
        password: password,
        displayName: name,
      });

      // Criar documento de usuário no Firestore.
      // Usando e-mail como ID do documento.
      const userDocRef = doc(adminDb, 'users', email);
      await setDoc(userDocRef, {
        name,
        email,
        role,
        status: 'Ativo', // Status padrão para novos usuários
      }, { merge: true }); // Use merge para evitar sobrescrever dados existentes.

      return { success: true, message: 'Usuário criado com sucesso.' };

    } catch (error: any) {
      console.error('Erro no Fluxo de Criação de Usuário:', error);
       if (error.message.includes('e-mail já está em uso')) {
        throw error;
      }
      throw new Error(error.message || 'Ocorreu um erro desconhecido durante a criação do usuário.');
    }
  }
);

const sendPasswordResetEmailFlow = ai.defineFlow(
    {
        name: 'sendPasswordResetEmailFlow',
        inputSchema: SendPasswordResetEmailInputSchema,
        outputSchema: ActionOutputSchema,
    },
    async ({ email }) => {
        try {
            // A chamada para generatePasswordResetLink já verifica se o usuário existe.
            // O link é gerado pelo Firebase e enviado automaticamente.
            await adminAuth.generatePasswordResetLink(email);
            return { success: true, message: 'E-mail de redefinição de senha enviado.' };
        } catch (error: any) {
            console.error('Erro no Fluxo de Envio de E-mail de Redefinição de Senha:', error);
             if (error.code === 'auth/user-not-found') {
                throw new Error('Nenhum usuário encontrado com este e-mail.');
             }
             if (error.code === 'auth/configuration-not-found') {
                console.error("ERRO FATAL: A configuração do Firebase Admin não foi encontrada. Verifique as variáveis de ambiente FIREBASE_PRIVATE_KEY e FIREBASE_CLIENT_EMAIL.");
                throw new Error('Erro de configuração do servidor. Por favor, tente novamente mais tarde.');
             }
            throw new Error(error.message || 'Ocorreu um erro desconhecido.');
        }
    }
);

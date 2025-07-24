
'use server';
/**
 * @fileOverview User management flows for Firebase Authentication and Firestore.
 *
 * - createUser - Creates a user in Firebase Auth and Firestore.
 * - sendPasswordResetEmail - Sends a password reset email.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail as firebaseSendPasswordResetEmail,
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, updateDoc } from 'firebase/firestore';
import { updateUser as updateUserService } from '@/services/userService';

// Define schemas for input
const CreateUserInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).optional(), // Optional for admin creation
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


// Define output schema (can be simple confirmation)
const ActionOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

// Exported wrapper functions
export async function createUser(input: z.infer<typeof CreateUserInputSchema>) {
  return await createUserFlow(input);
}

export async function sendPasswordResetEmail(input: z.infer<typeof SendPasswordResetEmailInputSchema>) {
    return await sendPasswordResetEmailFlow(input);
}

export async function updateUserStatus(input: z.infer<typeof UpdateUserStatusInputSchema>) {
    return await updateUserStatusFlow(input);
}


// Genkit Flows
const createUserFlow = ai.defineFlow(
  {
    name: 'createUserFlow',
    inputSchema: CreateUserInputSchema,
    outputSchema: ActionOutputSchema,
  },
  async (input) => {
    try {
      const { email, password, name, role } = input;
      
      // 1. Create user in Firebase Authentication
      // If admin creates user, password is not provided, user will set it via email link.
      // If user registers, password is provided.
      if (password) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        // This is a simplified way. In a real app, you would use the Admin SDK on a secure server
        // to create a user without a password and send a verification link.
        // For client-side, we can't create a user without a password.
        // So we will create them and immediately send a password reset link.
        // This is a workaround due to not having a full backend with Admin SDK.
        const tempPassword = Math.random().toString(36).slice(-8);
        await createUserWithEmailAndPassword(auth, email, tempPassword);
        await firebaseSendPasswordResetEmail(auth, email);
      }
      
      // 2. Create user document in Firestore
      const userDocRef = doc(db, 'users', email);
      await setDoc(userDocRef, {
        name,
        email,
        role,
        status: 'Ativo', // Default status
      });

      return { success: true, message: 'User created successfully.' };
    } catch (error: any) {
      console.error('Create User Flow Error:', error);
      // Handle specific Firebase errors
      if (error.code === 'auth/email-already-in-use') {
          throw new Error('Este e-mail já está em uso por outra conta.');
      }
      throw new Error(error.message || 'An unknown error occurred.');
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
            await firebaseSendPasswordResetEmail(auth, email);
            return { success: true, message: 'Password reset email sent.' };
        } catch (error: any) {
            console.error('Send Password Reset Email Flow Error:', error);
             if (error.code === 'auth/user-not-found') {
                // To avoid email enumeration attacks, don't reveal if the user exists.
                // But for a better UX in this specific app, we can inform the user.
                throw new Error('Nenhum usuário encontrado com este e-mail.');
            }
            throw new Error(error.message || 'An unknown error occurred.');
        }
    }
);

const updateUserStatusFlow = ai.defineFlow(
    {
        name: 'updateUserStatusFlow',
        inputSchema: UpdateUserStatusInputSchema,
        outputSchema: ActionOutputSchema,
    },
    async ({ userId, status }) => {
        try {
            await updateUserService(userId, { status });
            return { success: true, message: 'Status do usuário atualizado com sucesso.' };
        } catch (error: any) {
            console.error('Update User Status Flow Error:', error);
            throw new Error(error.message || 'Ocorreu um erro desconhecido ao atualizar o status do usuário.');
        }
    }
);

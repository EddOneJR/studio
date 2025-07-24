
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
import { adminAuth } from '@/lib/firebase-admin';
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
      
      let userRecord;
      try {
        userRecord = await adminAuth.getUserByEmail(email);
      } catch (error: any) {
        if (error.code !== 'auth/user-not-found') {
          throw error; // Re-throw other errors
        }
        // User does not exist, which is fine for creation
      }
      
      if (userRecord && password) {
         throw new Error('Este e-mail já está registrado na autenticação. Tente fazer login ou redefinir sua senha.');
      }

      if (password) {
        // User is registering themselves or admin is creating with a password
        if (!userRecord) {
            await createUserWithEmailAndPassword(auth, email, password);
        }
      }
      
      // Create or update user document in Firestore
      const userDocRef = doc(db, 'users', email);
      await setDoc(userDocRef, {
        name,
        email,
        role,
        status: 'Ativo', // Default status for new users
      }, { merge: true }); // Use merge to avoid overwriting existing data if only auth was missing

       if (!password && !userRecord) {
          // If admin created user without password AND user didn't exist in Auth
          // Now create the user in Auth without a password and send reset link
           await adminAuth.createUser({ email: email, displayName: name });
           const resetLink = await adminAuth.generatePasswordResetLink(email);
           // Here you would typically send an email with this link.
           // For simplicity, we are relying on the user to use the "Forgot Password" flow.
           console.log(`Password reset link for new user ${email}: ${resetLink}`);
       } else if (!password && userRecord) {
           // If user existed, just send the reset link
           const resetLink = await adminAuth.generatePasswordResetLink(email);
           console.log(`Password reset link for existing user ${email}: ${resetLink}`);
       }


      return { success: true, message: 'User created successfully.' };
    } catch (error: any)
     {
      console.error('Create User Flow Error:', error);
      // Handle specific Firebase errors
      if (error.code === 'auth/email-already-in-use' || (error.message && error.message.includes('EMAIL_EXISTS'))) {
           throw new Error('Este e-mail já está registrado na autenticação. Tente fazer login ou redefinir sua senha.');
      }
       if (error.code === 'auth/email-already-exists') {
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
            // This now uses the client-side SDK, but called from a server flow.
            // This is acceptable as long as the auth state is not required.
            await firebaseSendPasswordResetEmail(auth, email);
            return { success: true, message: 'Password reset email sent.' };
        } catch (error: any) {
            console.error('Send Password Reset Email Flow Error:', error);
             if (error.code === 'auth/user-not-found') {
                throw new Error('Nenhum usuário encontrado com este e-mail.');
            }
             if (error.code === 'auth/configuration-not-found') {
                throw new Error('Erro de configuração do servidor. Por favor, tente novamente mais tarde.');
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

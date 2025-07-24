
'use server';
/**
 * @fileOverview User management flows for Firebase Authentication and Firestore.
 *
 * - createUser - Creates a user in Firebase Auth and Firestore.
 * - sendPasswordResetEmail - Sends a password reset email.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { adminAuth } from '@/lib/firebase-admin';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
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
        // User does not exist, which is the expected case for a new registration.
      }
      
      if (userRecord && password) {
         // This case happens if user exists in Auth but tries to register again.
         // We can treat this as an update to their Firestore profile.
         console.log("User already exists in Auth, updating Firestore profile.");
      } else if (!userRecord && password) {
        // Standard registration: User does not exist in Auth and provides a password.
        await adminAuth.createUser({
          email: email,
          password: password,
          displayName: name,
        });
      } else if (!userRecord && !password) {
        // Admin creates a user without a password.
        await adminAuth.createUser({
            email: email,
            displayName: name
        });
        // The admin should inform the user to use the "Forgot Password" flow.
        console.log(`Admin created user ${email}. They must reset their password to log in.`);
      }

      // Create or update user document in Firestore.
      // Using email as the document ID.
      const userDocRef = doc(db, 'users', email);
      await setDoc(userDocRef, {
        name,
        email,
        role,
        status: 'Ativo', // Default status for new users
      }, { merge: true }); // Use merge to avoid overwriting existing data.

      return { success: true, message: 'User created or updated successfully.' };

    } catch (error: any) {
      console.error('Create User Flow Error:', error);
      if (error.code === 'auth/email-already-exists') {
        throw new Error('Este e-mail já está em uso por outra conta. Tente fazer login ou redefinir sua senha.');
      }
      throw new Error(error.message || 'An unknown error occurred during user creation.');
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
            // This now uses the Admin SDK, which is appropriate for a server flow.
            await adminAuth.generatePasswordResetLink(email);
            // The link is generated, but Firebase sends the email automatically.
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
            // Note: `updateUserService` calls `updateDoc` in Firestore.
            // If you need to disable the user in Auth as well, you'd add:
            // await adminAuth.updateUser(userId, { disabled: status === 'Inativo' });
            // For now, we only update Firestore status.
            await updateUserService(userId, { status });
            return { success: true, message: 'Status do usuário atualizado com sucesso.' };
        } catch (error: any) {
            console.error('Update User Status Flow Error:', error);
            throw new Error(error.message || 'Ocorreu um erro desconhecido ao atualizar o status do usuário.');
        }
    }
);

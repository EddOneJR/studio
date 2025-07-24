
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { updateUserStatus as updateUserStatusFlow } from '@/ai/flows/user-actions';

export interface User {
  id: string; // Document ID (usually email)
  name: string;
  email: string;
  role: 'Cliente' | 'Profissional' | 'Admin';
  status: 'Ativo' | 'Inativo' | 'Pendente';
  phone?: string;
  bio?: string;
  services?: string[]; // Array of service IDs
}

const usersCol = collection(db, 'users');

// Get a list of all users
export async function getUsers(): Promise<User[]> {
  const userSnapshot = await getDocs(usersCol);
  const users = userSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
  return users;
}

// Get a single user by their ID (email)
export async function getUser(id: string): Promise<User | null> {
    if (!id) return null;
    const userDocRef = doc(db, 'users', id);
    const userSnapshot = await getDoc(userDocRef);

    if (userSnapshot.exists()) {
        return { id: userSnapshot.id, ...userSnapshot.data() } as User;
    } else {
        console.warn(`User with id ${id} not found.`);
        return null;
    }
}

// Create a new user document in Firestore
export async function createUserDocument(id: string, data: Omit<User, 'id'>): Promise<void> {
    const userDocRef = doc(db, 'users', id);
    await setDoc(userDocRef, data);
}


// Update an existing user
export async function updateUser(id: string, userData: Partial<Omit<User, 'id' | 'email'>>): Promise<void> {
    const userDocRef = doc(db, 'users', id);
    await updateDoc(userDocRef, userData);
}

// Update a user's status
export async function updateUserStatus(userId: string, status: 'Ativo' | 'Inativo' | 'Pendente'): Promise<void> {
  // This function now calls the Genkit flow for security and centralization
  await updateUserStatusFlow({ userId, status });
}

// Delete a user document from Firestore
export async function deleteUser(id: string): Promise<void> {
    const userDoc = doc(db, 'users', id);
    await deleteDoc(userDoc);
}

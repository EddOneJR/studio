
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

  // Check if admin master exists, if not, prepare to add it
  const adminExists = users.some(u => u.email === 'jjuniorfla2@gmail.com');
  if (!adminExists) {
      const mockAdmin = { id: 'jjuniorfla2@gmail.com', name: 'Eduardo (Admin Master)', email: 'jjuniorfla2@gmail.com', role: 'Admin', status: 'Ativo' };
      const userDocRef = doc(db, 'users', mockAdmin.id);
      // We only set the document if it doesn't exist to avoid overwriting auth-created users
      const userDoc = await getDoc(userDocRef);
      if (!userDoc.exists()) {
          await setDoc(userDocRef, { name: mockAdmin.name, email: mockAdmin.email, role: mockAdmin.role, status: mockAdmin.status });
          // Re-fetch to include the new admin user
          const newSnapshot = await getDocs(usersCol);
          return newSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      }
  }

  if (userSnapshot.empty) {
     const mockUsers = [
      { id: 'joao.silva@example.com', name: 'João Silva (Exemplo)', email: 'joao.silva@example.com', role: 'Cliente', status: 'Ativo' },
      { id: 'carlos.andrade@example.com', name: 'Carlos Andrade (Exemplo)', email: 'carlos.andrade@example.com', role: 'Profissional', status: 'Ativo' },
      { id: 'maria.oliveira@example.com', name: 'Maria Oliveira (Exemplo)', email: 'maria.oliveira@example.com', role: 'Cliente', status: 'Inativo' },
    ];
    // Populate the database with mock data for the first time
    for (const user of mockUsers) {
        const userDocRef = doc(db, 'users', user.id);
        await setDoc(userDocRef, { name: user.name, email: user.email, role: user.role, status: user.status });
    }
    const newSnapshot = await getDocs(usersCol);
    return newSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
  }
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
        // Returning a mock for the example user to work
        if (id === "carlos.andrade@example.com") {
             const mockUser = { id: 'carlos.andrade@example.com', name: 'Carlos Andrade (Exemplo)', email: 'carlos.andrade@example.com', role: 'Profissional', status: 'Ativo', bio: 'Técnico experiente em diversas áreas.', phone: '(11) 98765-4321', services: ['eletrica', 'encanamento'] };
             const userDocRef = doc(db, 'users', mockUser.id);
             await setDoc(userDocRef, { name: mockUser.name, email: mockUser.email, role: mockUser.role, status: mockUser.status, bio: mockUser.bio, phone: mockUser.phone, services: mockUser.services });
             return mockUser;
        }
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

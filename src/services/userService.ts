
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { updateUserStatus as updateUserStatusFlow } from '@/ai/flows/user-actions';

export interface User {
  id: string; // ID do documento (geralmente e-mail)
  name: string;
  email: string;
  role: 'Cliente' | 'Profissional' | 'Admin';
  status: 'Ativo' | 'Inativo' | 'Pendente';
  phone?: string;
  bio?: string;
  services?: string[]; // Array de IDs de serviço
}

const usersCol = collection(db, 'users');

// Obter uma lista de todos os usuários
export async function getUsers(): Promise<User[]> {
  const userSnapshot = await getDocs(usersCol);
  const users = userSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
  return users;
}

// Obter um único usuário pelo seu ID (e-mail)
export async function getUser(id: string): Promise<User | null> {
    if (!id) return null;
    const userDocRef = doc(db, 'users', id);
    const userSnapshot = await getDoc(userDocRef);

    if (userSnapshot.exists()) {
        return { id: userSnapshot.id, ...userSnapshot.data() } as User;
    } else {
        return null;
    }
}

// Criar um novo documento de usuário no Firestore
export async function createUserDocument(id: string, data: Omit<User, 'id'>): Promise<void> {
    const userDocRef = doc(db, 'users', id);
    await setDoc(userDocRef, data);
}


// Atualizar um usuário existente
export async function updateUser(id: string, userData: Partial<Omit<User, 'id' | 'email'>>): Promise<void> {
    const userDocRef = doc(db, 'users', id);
    await updateDoc(userDocRef, userData);
}

// Atualizar o status de um usuário
export async function updateUserStatus(userId: string, status: 'Ativo' | 'Inativo' | 'Pendente'): Promise<void> {
  // Esta função agora chama o fluxo Genkit para segurança e centralização
  await updateUserStatusFlow({ userId, status });
}

// Excluir um documento de usuário do Firestore
export async function deleteUser(id: string): Promise<void> {
    const userDoc = doc(db, 'users', id);
    await deleteDoc(userDoc);
}

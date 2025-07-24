
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Cliente' | 'Profissional' | 'Admin';
  status: 'Ativo' | 'Inativo' | 'Pendente';
}

export async function getUsers(): Promise<User[]> {
  const usersCol = collection(db, 'users');
  const userSnapshot = await getDocs(usersCol);
  const userList = userSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
  
  // Se não houver usuários no banco, retorna uma lista de exemplo
  if (userList.length === 0) {
    return [
      { id: '1', name: 'João Silva (Exemplo)', email: 'joao.silva@example.com', role: 'Cliente', status: 'Ativo' },
      { id: '2', name: 'Carlos Andrade (Exemplo)', email: 'carlos.andrade@example.com', role: 'Profissional', status: 'Ativo' },
      { id: '3', name: 'Maria Oliveira (Exemplo)', email: 'maria.oliveira@example.com', role: 'Cliente', status: 'Inativo' },
    ];
  }
  
  return userList;
}

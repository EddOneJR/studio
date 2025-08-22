
// Firebase foi desconectado. Este arquivo agora retorna dados mocados.
import { updateUserStatus as updateUserStatusAction } from '@/ai/flows/user-actions';

export interface User {
  id: string; 
  name: string;
  email: string;
  role: 'Cliente' | 'Profissional' | 'Admin';
  status: 'Ativo' | 'Inativo' | 'Pendente';
  phone?: string;
  bio?: string;
  services?: string[]; // Array de IDs de serviço
}

const mockUsers: User[] = [
    { id: 'jjuniorfla2@gmail.com', name: 'Master Admin', email: 'jjuniorfla2@gmail.com', role: 'Admin', status: 'Ativo' },
    { id: 'carlos.andrade@example.com', name: 'Carlos Andrade', email: 'carlos.andrade@example.com', role: 'Profissional', status: 'Ativo', phone: '(11) 98765-4321', bio: 'Eletricista com 10 anos de experiência.', services: ['elétrica'] },
    { id: 'ana.silva@example.com', name: 'Ana Silva', email: 'ana.silva@example.com', role: 'Cliente', status: 'Ativo' },
    { id: 'bruno.costa@example.com', name: 'Bruno Costa', email: 'bruno.costa@example.com', role: 'Profissional', status: 'Inativo', services: ['pintura'] },
    { id: 'lucia.fernandes@example.com', name: 'Lúcia Fernandes', email: 'lucia.fernandes@example.com', role: 'Cliente', status: 'Ativo' },
];


// Obter uma lista de todos os usuários (mock)
export async function getUsers(): Promise<User[]> {
  console.log("Retornando dados de usuários mocados.");
  return Promise.resolve(mockUsers);
}

// Obter um único usuário pelo seu ID (mock)
export async function getUser(id: string): Promise<User | null> {
    console.log(`Buscando usuário mocado com id: ${id}`);
    const user = mockUsers.find(u => u.id === id || u.email === id) || null;
    return Promise.resolve(user);
}

// Criar um novo documento de usuário (simulado)
export async function createUserDocument(id: string, data: Omit<User, 'id'>): Promise<void> {
    console.log(`Simulando criação de documento para usuário: ${id}`, data);
    return Promise.resolve();
}


// Atualizar um usuário existente (simulado)
export async function updateUser(id: string, userData: Partial<Omit<User, 'id' | 'email'>>): Promise<void> {
    console.log(`Simulando atualização do usuário ${id} com:`, userData);
    return Promise.resolve();
}

// Atualizar o status de um usuário (simulado)
export async function updateUserStatus(userId: string, status: 'Ativo' | 'Inativo' | 'Pendente'): Promise<void> {
  // Chamada direta para a server action, que também pode ser simulada se necessário
  await updateUserStatusAction(userId, status);
}

// Excluir um documento de usuário do Firestore (simulado)
export async function deleteUser(id: string): Promise<void> {
    console.log(`Simulando exclusão do usuário: ${id}`);
    return Promise.resolve();
}

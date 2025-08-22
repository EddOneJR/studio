
// Firebase foi desconectado. Este arquivo agora retorna dados mocados.
import type { User } from './userService';

export interface DashboardStats {
  activeClients: number;
  activeProfessionals: number;
  totalServices: number;
}

// Mock data
const mockRecentTechnicians: User[] = [
    { id: 'tech1', name: 'Roberto Lima', email: 'roberto.lima@example.com', role: 'Profissional', status: 'Ativo' },
    { id: 'tech2', name: 'Fernanda Costa', email: 'fernanda.costa@example.com', role: 'Profissional', status: 'Ativo' },
    { id: 'tech3', name: 'Jorge Santos', email: 'jorge.santos@example.com', role: 'Profissional', status: 'Pendente' },
    { id: 'tech4', name: 'Camila Ribeiro', email: 'camila.ribeiro@example.com', role: 'Profissional', status: 'Ativo' },
    { id: 'tech5', name: 'Lucas Martins', email: 'lucas.martins@example.com', role: 'Profissional', status: 'Ativo' },
];

const mockStats: DashboardStats = {
  activeClients: 185,
  activeProfessionals: 42,
  totalServices: 15,
};


export async function getDashboardStats(): Promise<{ stats: DashboardStats, recentTechnicians: User[] }> {
  console.log("Retornando estatísticas mocadas do dashboard.");
  // Simula um pequeno atraso de rede
  await new Promise(resolve => setTimeout(resolve, 300));

  return Promise.resolve({
      stats: mockStats,
      recentTechnicians: mockRecentTechnicians
  });
}

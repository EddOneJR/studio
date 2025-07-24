
import { collection, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { User } from './userService';

export interface DashboardStats {
  activeClients: number;
  activeProfessionals: number;
  totalServices: number;
}

const usersCol = collection(db, 'users');
const servicesCol = collection(db, 'services');

export async function getDashboardStats(): Promise<{ stats: DashboardStats, recentTechnicians: User[] }> {
  // Queries to get stats
  const activeClientsQuery = query(usersCol, where('role', '==', 'Cliente'), where('status', '==', 'Ativo'));
  const activeProfessionalsQuery = query(usersCol, where('role', '==', 'Profissional'), where('status', '==', 'Ativo'));
  
  // Queries for recent technicians
  const recentTechniciansQuery = query(
      usersCol, 
      where('role', '==', 'Profissional'), 
      orderBy('name'), // Firestore requires an orderBy when using limit, can be any field
      limit(5)
  );

  const [
    clientSnapshot,
    professionalSnapshot,
    serviceSnapshot,
    recentTechniciansSnapshot
  ] = await Promise.all([
    getDocs(activeClientsQuery),
    getDocs(activeProfessionalsQuery),
    getDocs(servicesCol),
    getDocs(recentTechniciansQuery)
  ]);

  const stats: DashboardStats = {
    activeClients: clientSnapshot.size,
    activeProfessionals: professionalSnapshot.size,
    totalServices: serviceSnapshot.size,
  };

  const recentTechnicians = recentTechniciansSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));

  return { stats, recentTechnicians };
}

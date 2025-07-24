
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, DocumentReference } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export interface Service {
  id: string;
  name: string;
  description: string;
  technicians: number;
}

const servicesCol = collection(db, 'services');

// Get all services
export async function getServices(): Promise<Service[]> {
  const serviceSnapshot = await getDocs(servicesCol);
  if (serviceSnapshot.empty) {
    // Return mock data if collection is empty
    const mockServices = [
      { id: 'eletrica', name: 'Serviços Elétricos', description: 'Instalação e reparo de sistemas elétricos.', technicians: 125 },
      { id: 'encanamento', name: 'Encanamento', description: 'Reparos em vazamentos, instalações hidráulicas.', technicians: 98 },
      { id: 'pintura', name: 'Pintura Residencial', description: 'Pintura de interiores e exteriores.', technicians: 72 },
    ];
    // Populate the database with mock data for the first time
    for (const service of mockServices) {
        await addDoc(servicesCol, { name: service.name, description: service.description, technicians: service.technicians });
    }
    const newSnapshot = await getDocs(servicesCol);
    return newSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service));
  }
  return serviceSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service));
}

// Add a new service
export async function addService(serviceData: Omit<Service, 'id'>): Promise<DocumentReference> {
  return await addDoc(servicesCol, serviceData);
}

// Update an existing service
export async function updateService(id: string, serviceData: Partial<Omit<Service, 'id'>>): Promise<void> {
  const serviceDoc = doc(db, 'services', id);
  await updateDoc(serviceDoc, serviceData);
}

// Delete a service
export async function deleteService(id: string): Promise<void> {
  const serviceDoc = doc(db, 'services', id);
  await deleteDoc(serviceDoc);
}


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
  const services = serviceSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service));
  
  if (services.length === 0) {
    // Return mock data if collection is empty and populate it
    console.log("No services found, creating mock data...");
    const mockServices = [
      { name: 'Serviços Elétricos', description: 'Instalação e reparo de sistemas elétricos.', technicians: 0 },
      { name: 'Encanamento', description: 'Reparos em vazamentos, instalações hidráulicas.', technicians: 0 },
      { name: 'Pintura Residencial', description: 'Pintura de interiores e exteriores.', technicians: 0 },
    ];
    for (const service of mockServices) {
        await addDoc(servicesCol, service);
    }
    const newSnapshot = await getDocs(servicesCol);
    return newSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service));
  }

  return services;
}

// Add a new service
export async function addService(serviceData: Omit<Service, 'id'>): Promise<DocumentReference> {
  return await addDoc(servicesCol, serviceData);
}

// Update an existing service
export async function updateService(id: string, serviceData: Partial<Omit<Service, 'id' | 'technicians'>>): Promise<void> {
  const serviceDoc = doc(db, 'services', id);
  await updateDoc(serviceDoc, serviceData);
}

// Delete a service
export async function deleteService(id: string): Promise<void> {
  const serviceDoc = doc(db, 'services', id);
  await deleteDoc(serviceDoc);
}

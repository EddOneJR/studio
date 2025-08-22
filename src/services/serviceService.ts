
// Firebase foi desconectado. Este arquivo agora retorna dados mocados.

export interface Service {
  id: string;
  name: string;
  description: string;
  technicians: number;
}

const mockServices: Service[] = [
    { id: '1', name: 'Serviços Elétricos', description: 'Instalação e reparo de sistemas elétricos.', technicians: 12 },
    { id: '2', name: 'Encanamento', description: 'Reparos em vazamentos, instalações hidráulicas.', technicians: 8 },
    { id: '3', name: 'Pintura Residencial', description: 'Pintura de interiores e exteriores.', technicians: 15 },
    { id: '4', name: 'Montagem de Móveis', description: 'Montagem e desmontagem de móveis.', technicians: 7 },
    { id: '5', name: 'Jardinagem', description: 'Manutenção de jardins e áreas verdes.', technicians: 5 },
];


// Get all services (mock)
export async function getServices(): Promise<Service[]> {
    console.log("Retornando dados de serviços mocados.");
    return Promise.resolve(mockServices);
}

// Add a new service (simulated)
export async function addService(serviceData: Omit<Service, 'id'>): Promise<any> {
    console.log("Simulando adição de serviço:", serviceData);
    const newService = { id: Math.random().toString(36).substring(7), ...serviceData };
    mockServices.push(newService);
    return Promise.resolve({ id: newService.id });
}

// Update an existing service (simulated)
export async function updateService(id: string, serviceData: Partial<Omit<Service, 'id' | 'technicians'>>): Promise<void> {
    console.log(`Simulando atualização do serviço ${id} com:`, serviceData);
    return Promise.resolve();
}

// Delete a service (simulated)
export async function deleteService(id: string): Promise<void> {
    console.log(`Simulando exclusão do serviço: ${id}`);
    return Promise.resolve();
}

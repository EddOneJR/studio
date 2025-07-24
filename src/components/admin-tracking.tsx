
"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { MapPin } from 'lucide-react';

const activeServicesData = [
  { id: 'SRV001', client: 'Maria Oliveira', professional: 'Carlos Andrade', status: 'Em andamento', location: { lat: -23.5505, lng: -46.6333 }, address: 'Rua das Flores, 123, Bairro Sé, São Paulo - SP' },
  { id: 'SRV002', client: 'Lucas Costa', professional: 'Roberto Lima', status: 'A caminho', location: { lat: -23.5613, lng: -46.6565 }, address: 'Avenida Paulista, 1578, Bela Vista, São Paulo - SP' },
  { id: 'SRV003', client: 'José Pereira', professional: 'Ana Pereira', status: 'Pendente', location: { lat: -23.5475, lng: -46.6361 }, address: 'Rua Augusta, 900, Consolação, São Paulo - SP' },
];

type Service = typeof activeServicesData[0];

export default function AdminTracking() {
  const [selectedService, setSelectedService] = useState<Service | null>(activeServicesData[0]);

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <Card>
          <CardHeader>
            <CardTitle>Monitoramento de Serviços</CardTitle>
            <CardDescription>
              Acompanhe os serviços em andamento e a localização dos técnicos.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Serviço</TableHead>
                  <TableHead>Profissional</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeServicesData.map((service) => (
                  <TableRow 
                    key={service.id} 
                    onClick={() => setSelectedService(service)}
                    className={`cursor-pointer ${selectedService?.id === service.id ? 'bg-muted/50' : ''}`}
                    >
                    <TableCell>
                      <div className="font-medium">{service.id}</div>
                      <div className="text-sm text-muted-foreground">{service.client}</div>
                    </TableCell>
                    <TableCell>{service.professional}</TableCell>
                    <TableCell>
                      <Badge 
                        variant={service.status === 'Em andamento' ? 'default' : service.status === 'A caminho' ? 'secondary' : 'outline'}
                        className={service.status === 'Em andamento' ? 'bg-blue-500 text-white' : service.status === 'A caminho' ? 'bg-yellow-500 text-white' : ''}
                        >
                        {service.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => setSelectedService(service)}>
                            Ver no Mapa
                        </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Geolocalização do Técnico</CardTitle>
            {selectedService && <CardDescription>Localização de {selectedService.professional}</CardDescription>}
          </CardHeader>
          <CardContent>
            {selectedService ? (
                 <>
                    <div className="relative aspect-video w-full">
                        <Image
                            src={`https://placehold.co/600x400.png`}
                            alt="Mapa com a localização do técnico"
                            layout="fill"
                            objectFit="cover"
                            className="rounded-md"
                            data-ai-hint="map city"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                        <div className="h-4 w-4 rounded-full bg-primary ring-4 ring-primary/20 animate-pulse"></div>
                        </div>
                    </div>
                    <Separator className="my-4" />
                    <div>
                        <h3 className="font-semibold mb-2">Endereço de Destino</h3>
                        <div className="flex items-start gap-3 text-sm">
                            <MapPin className="h-5 w-5 text-muted-foreground mt-0.5"/>
                            <p className="text-muted-foreground">
                                {selectedService.address}
                            </p>
                        </div>
                    </div>
                 </>
            ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                    Selecione um serviço para ver o mapa.
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "./ui/button";

const servicesHistoryData = [
  { id: 'SRV-2024-001', date: '2024-07-15', service: 'Reparo de vazamento', professional: { name: 'Roberto Almeida', avatar: '/avatars/01.png' }, status: 'Concluído', value: 'R$ 150,00' },
  { id: 'SRV-2024-002', date: '2024-06-28', service: 'Pintura de quarto', professional: { name: 'Fernanda Lima', avatar: '/avatars/02.png' }, status: 'Concluído', value: 'R$ 800,00' },
  { id: 'SRV-2024-003', date: '2024-05-10', service: 'Montagem de estante', professional: { name: 'Camila Ribeiro', avatar: '/avatars/04.png' }, status: 'Concluído', value: 'R$ 120,00' },
  { id: 'SRV-2024-004', date: '2024-07-20', service: 'Instalação de chuveiro', professional: { name: 'Carlos Andrade', avatar: '/avatars/02.png' }, status: 'Agendado', value: 'R$ 90,00' },
];

export default function ClientServicesHistory() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Histórico de Serviços</CardTitle>
        <CardDescription>
          Veja todas as suas solicitações de serviço, passadas e futuras.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Serviço</TableHead>
              <TableHead className="hidden sm:table-cell">Profissional</TableHead>
              <TableHead className="hidden md:table-cell">Data</TableHead>
              <TableHead className="hidden sm:table-cell">Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {servicesHistoryData.map((service) => (
              <TableRow key={service.id}>
                <TableCell>
                  <div className="font-medium">{service.service}</div>
                  <div className="text-sm text-muted-foreground md:hidden">{service.professional.name}</div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                    <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={`https://placehold.co/40x40.png`} alt={service.professional.name} data-ai-hint="person portrait" />
                            <AvatarFallback>{service.professional.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span>{service.professional.name}</span>
                    </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">{service.date}</TableCell>
                <TableCell className="hidden sm:table-cell">
                    <Badge variant={service.status === 'Concluído' ? 'default' : 'secondary'} className={service.status === 'Concluído' ? 'bg-accent text-accent-foreground' : ''}>
                        {service.status}
                    </Badge>
                </TableCell>
                <TableCell className="text-right">
                    <Button variant="outline" size="sm">
                        Detalhes
                    </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

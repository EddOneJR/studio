
"use client";

import { useState } from 'react';
import { MoreHorizontal, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

const initialServicesData = [
  { id: 1, name: 'Serviços Elétricos', description: 'Instalação e reparo de sistemas elétricos.', technicians: 125 },
  { id: 2, name: 'Encanamento', description: 'Reparos em vazamentos, instalações hidráulicas.', technicians: 98 },
  { id: 3, name: 'Pintura Residencial', description: 'Pintura de interiores e exteriores.', technicians: 72 },
  { id: 4, name: 'Montagem de Móveis', description: 'Montagem de móveis novos e usados.', technicians: 210 },
  { id: 5, name: 'Jardinagem', description: 'Manutenção de jardins e áreas verdes.', technicians: 45 },
];

type Service = {
  id: number;
  name: string;
  description: string;
  technicians: number;
};

export default function AdminServicesTable() {
  const [services, setServices] = useState<Service[]>(initialServicesData);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const { toast } = useToast();

  const openAddDialog = () => {
    setEditingService(null);
    setFormData({ name: '', description: '' });
    setIsDialogOpen(true);
  };

  const openEditDialog = (service: Service) => {
    setEditingService(service);
    setFormData({ name: service.name, description: service.description });
    setIsDialogOpen(true);
  };

  const handleDeleteService = (serviceId: number) => {
    setServices(services.filter(s => s.id !== serviceId));
    toast({
      title: "Serviço Excluído!",
      description: "A categoria de serviço foi removida com sucesso.",
      variant: "destructive"
    });
  };

  const handleSaveService = () => {
    if (formData.name.trim() === '' || formData.description.trim() === '') {
        toast({
            title: "Erro",
            description: "Por favor, preencha todos os campos.",
            variant: "destructive"
        });
        return;
    }

    if (editingService) {
      // Edit existing service
      setServices(services.map(s => s.id === editingService.id ? { ...s, ...formData } : s));
      toast({
        title: "Serviço Atualizado!",
        description: "A categoria de serviço foi atualizada com sucesso.",
      });
    } else {
      // Add new service
      const newService = {
        id: Math.max(...services.map(s => s.id), 0) + 1,
        ...formData,
        technicians: 0,
      };
      setServices([...services, newService]);
      toast({
        title: "Serviço Adicionado!",
        description: "A nova categoria de serviço foi criada com sucesso.",
      });
    }
    setIsDialogOpen(false);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
            <div>
                <CardTitle>Tipos de Serviço</CardTitle>
                <CardDescription>Gerencie as categorias de serviço disponíveis na plataforma.</CardDescription>
            </div>
            <Button size="sm" className="gap-1" onClick={openAddDialog}>
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Adicionar Serviço
                </span>
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome do Serviço</TableHead>
              <TableHead className="hidden md:table-cell">Profissionais</TableHead>
              <TableHead>
                <span className="sr-only">Ações</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.map(service => (
              <TableRow key={service.id}>
                <TableCell className="font-medium">
                    {service.name}
                    <div className="text-sm text-muted-foreground md:hidden">{service.description}</div>
                </TableCell>
                <TableCell className="hidden md:table-cell">{service.technicians}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Ações</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => openEditDialog(service)}>Editar</DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600" onClick={() => handleDeleteService(service.id)}>Excluir</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

       <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
              <DialogHeader>
              <DialogTitle>{editingService ? 'Editar Serviço' : 'Adicionar Novo Serviço'}</DialogTitle>
              <DialogDescription>
                  {editingService ? 'Atualize os dados da categoria de serviço.' : 'Preencha os dados para criar uma nova categoria de serviço.'}
              </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="text-right">Nome</Label>
                      <Input 
                        id="name" 
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="col-span-3" 
                        placeholder="Ex: Limpeza de Ar Condicionado"
                      />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="description" className="text-right">Descrição</Label>
                      <Textarea 
                        id="description" 
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="col-span-3"
                        placeholder="Ex: Limpeza e manutenção de aparelhos..."
                       />
                  </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                <Button type="submit" onClick={handleSaveService}>Salvar</Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>
    </Card>
  );
}


"use client";

import { useState, useEffect } from 'react';
import { MoreHorizontal, PlusCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { getServices, addService, updateService, deleteService, Service } from '@/services/serviceService';

export default function AdminServicesTable() {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const { toast } = useToast();

  const fetchServices = async () => {
    setIsLoading(true);
    try {
      const servicesData = await getServices();
      setServices(servicesData);
    } catch (error) {
      console.error("Failed to fetch services:", error);
      toast({
        title: "Erro ao buscar serviços",
        description: "Não foi possível carregar a lista de serviços.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);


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

  const handleDeleteService = async (serviceId: string) => {
    if(!window.confirm("Tem certeza que deseja excluir este serviço? Esta ação não pode ser desfeita.")) return;

    try {
        await deleteService(serviceId);
        await fetchServices(); // Refresh list
        toast({
            title: "Serviço Excluído!",
            description: "A categoria de serviço foi removida com sucesso.",
        });
    } catch (error) {
        toast({
            title: "Erro ao excluir",
            description: "Não foi possível excluir o serviço.",
            variant: "destructive"
        });
    }
  };

  const handleSaveService = async () => {
    if (formData.name.trim() === '' || formData.description.trim() === '') {
        toast({
            title: "Erro",
            description: "Por favor, preencha todos os campos.",
            variant: "destructive"
        });
        return;
    }

    try {
        if (editingService) {
            // Edit existing service
            await updateService(editingService.id, formData);
             toast({
                title: "Serviço Atualizado!",
                description: "A categoria de serviço foi atualizada com sucesso.",
            });
        } else {
            // Add new service
            await addService({ ...formData, technicians: 0 });
            toast({
                title: "Serviço Adicionado!",
                description: "A nova categoria de serviço foi criada com sucesso.",
            });
        }
        await fetchServices(); // Refresh list
        setIsDialogOpen(false);
    } catch (error) {
         toast({
            title: "Erro ao salvar",
            description: "Não foi possível salvar o serviço. Verifique os dados e tente novamente.",
            variant: "destructive"
        });
    }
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
              <TableHead className="hidden md:table-cell">Descrição</TableHead>
              <TableHead className="hidden md:table-cell">Profissionais</TableHead>
              <TableHead>
                <span className="sr-only">Ações</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  <div className="flex justify-center items-center">
                    <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                    Carregando serviços...
                  </div>
                </TableCell>
              </TableRow>
            ) : services.length === 0 ? (
               <TableRow>
                 <TableCell colSpan={4} className="text-center">
                   Nenhum serviço cadastrado.
                 </TableCell>
               </TableRow>
            ) : (
                services.map(service => (
                <TableRow key={service.id}>
                    <TableCell className="font-medium">
                        {service.name}
                    </TableCell>
                     <TableCell className="hidden md:table-cell text-muted-foreground">{service.description}</TableCell>
                    <TableCell className="hidden md:table-cell">{service.technicians || 0}</TableCell>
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
                ))
            )}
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

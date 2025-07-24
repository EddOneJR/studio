
"use client";

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useState, useEffect } from 'react';
import { Loader2, PlusCircle, Check, Pencil, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { Checkbox } from './ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { cn } from '@/lib/utils';
import { getUser, updateUser } from '@/services/userService';
import { getServices, addService, updateService as updateServiceCategory, Service as ServiceCategory } from '@/services/serviceService';

const profileSchema = z.object({
  name: z.string().min(2, { message: 'O nome é obrigatório.' }),
  email: z.string().email(),
  phone: z.string().min(10, { message: 'Insira um telefone válido.' }).optional().or(z.literal('')),
  bio: z.string().max(300, { message: 'A biografia não pode exceder 300 caracteres.' }).min(10, { message: 'Descreva um pouco sobre seu trabalho.'}).optional().or(z.literal('')),
  services: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: 'Você precisa selecionar pelo menos um serviço.',
  }),
});

// Mock user ID - in a real app, this would come from the auth context
const MOCK_PROFESSIONAL_ID = "carlos.andrade@example.com"; 

export default function ProfessionalProfileForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [isAddServiceDialogOpen, setIsAddServiceDialogOpen] = useState(false);
  const [newService, setNewService] = useState("");
  const [availableServices, setAvailableServices] = useState<ServiceCategory[]>([]);

  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editingServiceLabel, setEditingServiceLabel] = useState("");


  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      bio: '',
      services: [],
    },
  });

  const fetchProfileData = async () => {
    setIsDataLoading(true);
    try {
        const [userData, servicesData] = await Promise.all([
            getUser(MOCK_PROFESSIONAL_ID),
            getServices()
        ]);

        if (userData) {
            form.reset({
                name: userData.name || '',
                email: userData.email || '',
                phone: userData.phone || '',
                bio: userData.bio || '',
                services: userData.services || [],
            });
        }
        setAvailableServices(servicesData);
    } catch (error) {
        console.error("Failed to fetch profile data:", error);
        toast({
            title: "Erro ao carregar dados",
            description: "Não foi possível buscar as informações do perfil.",
            variant: "destructive",
        });
    } finally {
        setIsDataLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  async function handleAddService() {
    if (newService.trim() !== "") {
      try {
        await addService({ name: newService, description: "Serviço adicionado por profissional.", technicians: 0});
        // After adding, refetch services to get the correct list with new ID
        await fetchProfileData();
        
        // This part is tricky because we don't get the new ID back directly without more complex logic
        // For now, we rely on refetching to update the list. The checkbox won't be checked automatically.

        setNewService("");
        setIsAddServiceDialogOpen(false);
        toast({
            title: "Serviço Adicionado!",
            description: `O serviço "${newService}" foi adicionado.`,
        });
      } catch (error) {
         toast({
            title: "Erro ao adicionar serviço",
            variant: "destructive",
        });
      }
    }
  }

  function handleEditService(service: ServiceCategory) {
    setEditingServiceId(service.id);
    setEditingServiceLabel(service.name);
  }

  function handleCancelEdit() {
    setEditingServiceId(null);
    setEditingServiceLabel("");
  }

  async function handleSaveService() {
    if (!editingServiceId || editingServiceLabel.trim() === "") return;
    try {
        await updateServiceCategory(editingServiceId, { name: editingServiceLabel.trim() });
        setAvailableServices(prev =>
            prev.map(s =>
                s.id === editingServiceId ? { ...s, name: editingServiceLabel.trim() } : s
            )
        );
        toast({
            title: "Serviço Atualizado!",
            description: `O nome do serviço foi alterado para "${editingServiceLabel.trim()}".`,
        });
        handleCancelEdit();
    } catch (error) {
         toast({
            title: "Erro ao atualizar",
            variant: "destructive",
        });
    }
  }


  async function onSubmit(values: z.infer<typeof profileSchema>) {
    setIsLoading(true);
    try {
        await updateUser(MOCK_PROFESSIONAL_ID, {
            name: values.name,
            phone: values.phone,
            bio: values.bio,
            services: values.services
        });
        toast({
            title: 'Perfil Atualizado!',
            description: 'Suas informações foram salvas com sucesso.',
        });
    } catch (error) {
        toast({
            title: 'Erro ao Salvar',
            description: 'Não foi possível atualizar suas informações.',
            variant: "destructive"
        });
    } finally {
        setIsLoading(false);
    }
  }

  if (isDataLoading) {
    return (
        <div className="flex justify-center items-center p-8">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    )
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid md:grid-cols-2 gap-8">
            <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Nome Completo</FormLabel>
                <FormControl>
                    <Input placeholder="Seu nome" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                    <Input placeholder="Seu email de contato" {...field} readOnly disabled />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Telefone</FormLabel>
                <FormControl>
                    <Input placeholder="(XX) XXXXX-XXXX" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>
        <FormField
          control={form.control}
          name="bio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Sua Biografia</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Fale um pouco sobre você, suas habilidades e experiências."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Esta informação será exibida em seu perfil público.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="services"
          render={() => (
            <FormItem>
              <div className="mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <FormLabel className="text-base">Serviços Oferecidos</FormLabel>
                    <FormDescription>
                      Selecione os serviços que você realiza, edite ou adicione novos.
                    </FormDescription>
                  </div>
                  <Dialog open={isAddServiceDialogOpen} onOpenChange={setIsAddServiceDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" type="button">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Adicionar Serviço
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Adicionar Novo Serviço</DialogTitle>
                        <DialogDescription>
                          Digite o nome do novo serviço que você oferece.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <Input 
                          id="new-service" 
                          placeholder="Ex: Instalação de Câmeras" 
                          value={newService}
                          onChange={(e) => setNewService(e.target.value)}
                        />
                      </div>
                      <DialogFooter>
                        <Button variant="outline" type="button" onClick={() => setIsAddServiceDialogOpen(false)}>Cancelar</Button>
                        <Button onClick={handleAddService} type="button">Adicionar</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
              <ScrollArea className={cn(availableServices.length > 6 ? "h-60" : "", "w-full rounded-md border p-4")}>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {availableServices.map((item) => (
                    <div key={item.id} className="group flex items-center justify-between rounded-md p-2 hover:bg-muted/50">
                      {editingServiceId === item.id ? (
                        <div className="flex w-full items-center gap-2">
                           <Input
                              value={editingServiceLabel}
                              onChange={(e) => setEditingServiceLabel(e.target.value)}
                              className="h-8 flex-grow"
                              autoFocus
                            />
                            <Button type="button" size="icon" variant="ghost" className="h-7 w-7 text-accent" onClick={handleSaveService}>
                                <Check className="h-4 w-4" />
                            </Button>
                             <Button type="button" size="icon" variant="ghost" className="h-7 w-7" onClick={handleCancelEdit}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                      ) : (
                        <FormField
                          control={form.control}
                          name="services"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(item.id)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...(field.value || []), item.id])
                                      : field.onChange(
                                          (field.value || [])?.filter(
                                            (value) => value !== item.id
                                          )
                                        )
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal cursor-pointer">
                                {item.name}
                              </FormLabel>
                            </FormItem>
                          )}
                        />
                      )}
                       {editingServiceId !== item.id && (
                          <Button 
                            type="button" 
                            size="icon" 
                            variant="ghost" 
                            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleEditService(item)}
                           >
                            <Pencil className="h-4 w-4" />
                          </Button>
                       )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={isLoading || isDataLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Salvar Alterações
        </Button>
      </form>
    </Form>
  );
}

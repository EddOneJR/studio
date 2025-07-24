
"use client";

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useState } from 'react';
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

const initialServices = [
  { id: 'eletrica', label: 'Serviços Elétricos' },
  { id: 'encanamento', label: 'Encanamento' },
  { id: 'pintura', label: 'Pintura' },
  { id: 'jardinagem', label: 'Jardinagem' },
  { id: 'montagem', label: 'Montagem de Móveis' },
];

const profileSchema = z.object({
  name: z.string().min(2, { message: 'O nome é obrigatório.' }),
  email: z.string().email(),
  phone: z.string().min(10, { message: 'Insira um telefone válido.' }),
  bio: z.string().max(300, { message: 'A biografia não pode exceder 300 caracteres.' }).min(10, { message: 'Descreva um pouco sobre seu trabalho.'}),
  services: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: 'Você precisa selecionar pelo menos um serviço.',
  }),
});

export default function ProfessionalProfileForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [isAddServiceDialogOpen, setIsAddServiceDialogOpen] = useState(false);
  const [newService, setNewService] = useState("");
  const [availableServices, setAvailableServices] = useState(initialServices);

  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editingServiceLabel, setEditingServiceLabel] = useState("");


  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: 'Carlos Andrade',
      email: 'carlos.andrade@example.com',
      phone: '(11) 98765-4321',
      bio: 'Sou um profissional com mais de 10 anos de experiência em reparos elétricos e hidráulicos, focado em oferecer um serviço de qualidade e segurança para meus clientes.',
      services: ['eletrica', 'encanamento'],
    },
  });

  function handleAddService() {
    if (newService.trim() !== "") {
      const newServiceId = newService.toLowerCase().replace(/\s+/g, '-');
      if (!availableServices.some(s => s.id === newServiceId)) {
        setAvailableServices([...availableServices, { id: newServiceId, label: newService }]);
        const currentServices = form.getValues("services");
        form.setValue("services", [...currentServices, newServiceId]);
      }
      setNewService("");
      setIsAddServiceDialogOpen(false);
      toast({
        title: "Serviço Adicionado!",
        description: `O serviço "${newService}" foi adicionado à sua lista.`,
      });
    }
  }

  function handleEditService(service: { id: string; label: string; }) {
    setEditingServiceId(service.id);
    setEditingServiceLabel(service.label);
  }

  function handleCancelEdit() {
    setEditingServiceId(null);
    setEditingServiceLabel("");
  }

  function handleSaveService() {
    if (!editingServiceId || editingServiceLabel.trim() === "") return;

    setAvailableServices(prev =>
      prev.map(s =>
        s.id === editingServiceId ? { ...s, label: editingServiceLabel.trim() } : s
      )
    );
    toast({
      title: "Serviço Atualizado!",
      description: `O nome do serviço foi alterado para "${editingServiceLabel.trim()}".`,
    });
    handleCancelEdit();
  }


  function onSubmit(values: z.infer<typeof profileSchema>) {
    setIsLoading(true);
    console.log(values);
    console.log("Serviços disponíveis atualizados:", availableServices);
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: 'Perfil Atualizado!',
        description: 'Suas informações foram salvas com sucesso.',
      });
    }, 1000);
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
                      <Button variant="outline" size="sm">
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
                        <Button variant="outline" onClick={() => setIsAddServiceDialogOpen(false)}>Cancelar</Button>
                        <Button onClick={handleAddService}>Adicionar</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
              <ScrollArea className={cn(availableServices.length > 6 ? "h-60" : "", "w-full rounded-md border p-4")}>
                <div className="grid md:grid-cols-3 gap-4">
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
                                      ? field.onChange([...field.value, item.id])
                                      : field.onChange(
                                          field.value?.filter(
                                            (value) => value !== item.id
                                          )
                                        )
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">
                                {item.label}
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
        <Button type="submit" className="bg-accent hover:bg-accent/90" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Salvar Alterações
        </Button>
      </form>
    </Form>
  );
}

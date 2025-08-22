
"use client";

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Label } from './ui/label';

// Firebase foi desconectado.

interface UserAuthFormProps {
  mode: 'login' | 'register';
  role: 'client' | 'professional' | 'admin';
}

const loginSchema = z.object({
  email: z.string().email({ message: 'Por favor, insira um email válido.' }),
  password: z.string().min(1, { message: 'A senha é obrigatória.' }),
});

const registerSchema = loginSchema.extend({
    name: z.string().min(2, { message: 'O nome é obrigatório.' }),
});

export default function UserAuthForm({ mode, role }: UserAuthFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const { toast } = useToast();

  const currentSchema = mode === 'register' ? registerSchema : loginSchema;
  type FormValues = z.infer<typeof currentSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(currentSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  const handlePasswordReset = async () => {
     toast({ title: "Função Desativada", description: "A redefinição de senha não está disponível no modo local.", variant: "destructive" });
     setIsForgotPasswordOpen(false);
  };

  const handleRegister = async (values: FormValues) => {
    // Define a role com base na aba, tratando o caso do admin master
    let registrationRole = role === 'client' ? 'Cliente' : 'Profissional';
    if (values.email.toLowerCase() === 'jjuniorfla2@gmail.com') {
        registrationRole = 'Admin';
    }

    try {
        const response = await fetch('/api/create-user', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: (values as z.infer<typeof registerSchema>).name,
            email: values.email,
            password: values.password,
            role: registrationRole,
          }),
        });
        
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Falha ao criar usuário localmente.');
        }

        toast({
            title: "Conta Criada!",
            description: result.message,
        });
        
        form.reset();
        
    } catch (error: any) {
        toast({
            title: "Erro no Cadastro Local",
            description: error.message,
            variant: "destructive",
        });
    }
  }

  const handleLogin = async (values: FormValues) => {
     const { email, password } = values;

     // Lógica para o admin master
     if (email.toLowerCase() === 'jjuniorfla2@gmail.com' && password === '32785017') {
         toast({ title: "Login de Administrador Master!" });
         router.push('/admin/dashboard');
         return;
     }

     // Lógica para os outros papéis
     switch (role) {
         case 'client':
             toast({ title: "Login de Cliente bem-sucedido!" });
             router.push('/client/dashboard');
             break;
         case 'professional':
             toast({ title: "Login de Profissional bem-sucedido!" });
             router.push('/professional/dashboard');
             break;
         default:
            toast({ title: "Erro", description: "Tipo de login desconhecido.", variant: "destructive"});
     }
  }

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    // Simula um atraso de rede
    await new Promise(resolve => setTimeout(resolve, 500)); 

    if (mode === 'register') {
      await handleRegister(values);
    } else {
      await handleLogin(values);
    }
    setIsLoading(false);
  }

  return (
    <>
        <Card>
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {mode === 'register' && (
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome Completo</FormLabel>
                        <FormControl>
                          <Input placeholder="Seu nome completo" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="seu@email.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Senha</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="********" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {mode === 'login' && (
                    <div className="flex justify-end">
                        <Button type="button" variant="link" size="sm" className="h-auto p-0" onClick={() => setIsForgotPasswordOpen(true)}>
                            Esqueceu a senha?
                        </Button>
                    </div>
                )}

                <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {mode === 'login' ? 'Entrar' : 'Cadastrar'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Dialog open={isForgotPasswordOpen} onOpenChange={setIsForgotPasswordOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Recuperar Senha</DialogTitle>
                    <DialogDescription>
                        Digite seu e-mail abaixo para receber um link de redefinição de senha.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <Label htmlFor="reset-email">Email</Label>
                    <Input 
                        id="reset-email" 
                        type="email" 
                        value={resetEmail} 
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="seu@email.com"
                     />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsForgotPasswordOpen(false)}>Cancelar</Button>
                    <Button onClick={handlePasswordReset} disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Enviar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </>
  );
}

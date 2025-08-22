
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
import { signInWithEmailAndPassword, signOut, sendPasswordResetEmail as sendFirebasePasswordResetEmail } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Label } from './ui/label';
import { getUser } from '@/services/userService';

interface UserAuthFormProps {
  mode: 'login' | 'register';
  role: 'client' | 'professional' | 'admin';
}

// Um schema base que será estendido
const baseSchema = z.object({
  email: z.string().email({ message: 'Por favor, insira um email válido.' }),
  password: z.string().min(6, { message: 'A senha deve ter pelo menos 6 caracteres.' }),
});

// Schema de registro que exige o nome
const registerSchema = baseSchema.extend({
  name: z.string().min(2, { message: 'O nome é obrigatório.' }),
});

// Tipo que inclui todos os campos possíveis
type FormValues = z.infer<typeof baseSchema> & { name?: string };

export default function UserAuthForm({ mode, role }: UserAuthFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(mode === 'register' ? registerSchema : baseSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  const handlePasswordReset = async () => {
    if (!resetEmail) {
      toast({ title: "Por favor, insira seu e-mail.", variant: "destructive" });
      return;
    }
    setIsLoading(true);
    try {
      await sendFirebasePasswordResetEmail(auth, resetEmail);
      toast({ title: "E-mail enviado!", description: "Verifique sua caixa de entrada para redefinir sua senha." });
      setIsForgotPasswordOpen(false);
      setResetEmail('');
    } catch (error: any) {
      let errorMessage = "Ocorreu um erro desconhecido.";
       if (error.code === 'auth/user-not-found') {
            errorMessage = 'Nenhum usuário encontrado com este e-mail.';
        }
      toast({ title: "Erro ao enviar e-mail", description: errorMessage, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (values: FormValues) => {
    // A role 'admin' é tratada pelo email especial na API, aqui definimos o padrão
    const registrationRole = role === 'client' ? 'Cliente' : 'Profissional';
    
    try {
        const response = await fetch('/api/create-user', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: values.name,
            email: values.email,
            password: values.password,
            role: registrationRole,
          }),
        });
        
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Falha ao criar usuário.');
        }

        toast({
            title: "Conta Criada!",
            description: result.message || "Seu cadastro foi realizado com sucesso. Faça o login para continuar.",
        });
        
        // Se for o admin master, apenas redireciona para a página de login para usar a nova senha
        if(values.email.toLowerCase() === 'jjuniorfla2@gmail.com') {
            router.push('/login');
            return;
        }

        // Para usuários normais, faz o login automaticamente após o cadastro
        await signInWithEmailAndPassword(auth, values.email, values.password);
        const destination = registrationRole === 'Cliente' ? '/client/dashboard' : '/professional/dashboard';
        router.push(destination);

    } catch (error: any) {
        toast({
            title: "Erro ao cadastrar",
            description: error.message,
            variant: "destructive",
        });
    }
  }

  const handleLogin = async (values: FormValues) => {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
        
        const userProfile = await getUser(userCredential.user.uid);

        if (!userProfile) {
            await signOut(auth);
            toast({ title: "Erro no Login", description: "Perfil de usuário não encontrado no banco de dados.", variant: "destructive" });
            return;
        }

        if (userProfile.status !== 'Ativo') {
            await signOut(auth);
            toast({ title: "Acesso Negado", description: `Sua conta está com o status "${userProfile.status}".`, variant: "destructive" });
            return;
        }
        
        // Lógica de redirecionamento baseada na função do usuário no banco de dados
        let destination = '';
        if (userProfile.role === 'Admin') {
            destination = '/admin/dashboard';
        } else if (userProfile.role === 'Cliente') {
            destination = '/client/dashboard';
        } else if (userProfile.role === 'Profissional') {
            destination = '/professional/dashboard';
        } else {
            await signOut(auth);
            toast({ title: "Erro no Login", description: "Função de usuário desconhecida.", variant: "destructive" });
            return;
        }

        // Verifica se a aba de login corresponde à função, exceto para admin que pode logar de qualquer lugar
        const selectedRole = role === 'client' ? 'Cliente' : 'Profissional';
        if (userProfile.role !== 'Admin' && userProfile.role !== selectedRole) {
             await signOut(auth);
             toast({ title: "Acesso Negado", description: `Este usuário é um '${userProfile.role}'. Por favor, use a aba correta.`, variant: "destructive" });
            return;
        }

        toast({ title: "Login realizado com sucesso!" });
        router.push(destination);

    } catch (error: any) {
        let errorMessage = "E-mail ou senha inválidos.";
        if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
            errorMessage = "Credenciais inválidas. Verifique seu e-mail e senha.";
        }
        toast({ title: "Erro no Login", description: errorMessage, variant: "destructive" });
    }
  }

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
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

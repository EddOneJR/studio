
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
// A lógica do Firebase foi removida
// import { signInWithEmailAndPassword, signOut, sendPasswordResetEmail as sendFirebasePasswordResetEmail } from 'firebase/auth';
// import { auth } from '@/lib/firebase';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Label } from './ui/label';
// import { getUser } from '@/services/userService';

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

// Define um schema unificado que se adapta ao modo
const formSchema = z.object({
  name: z.string().optional(),
  email: z.string().email({ message: 'Por favor, insira um email válido.' }),
  password: z.string().min(6, { message: 'A senha deve ter pelo menos 6 caracteres.' }),
}).refine(data => {
    if ('mode' in data && data.mode === 'register') {
        return !!data.name && data.name.length >= 2;
    }
    return true;
}, {
    message: 'O nome é obrigatório.',
    path: ['name'],
});


type FormValues = z.infer<typeof formSchema> & { mode: 'login' | 'register' };


export default function UserAuthForm({ mode, role }: UserAuthFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const { toast } = useToast();

  const currentSchema = mode === 'register' ? registerSchema : loginSchema;

  const form = useForm<z.infer<typeof currentSchema>>({
    resolver: zodResolver(currentSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  const handlePasswordReset = async () => {
     toast({ title: "Serviço Indisponível", description: "A redefinição de senha está temporariamente desativada.", variant: "destructive" });
  };

  const handleRegister = async (values: z.infer<typeof registerSchema>) => {
     toast({ title: "Serviço Indisponível", description: "O cadastro de novos usuários está temporariamente desativado.", variant: "destructive" });
  }

  const handleLogin = async (values: z.infer<typeof loginSchema>) => {
    toast({ title: "Serviço Indisponível", description: "O login está temporariamente desativado.", variant: "destructive" });
  }

  async function onSubmit(values: z.infer<typeof currentSchema>) {
    setIsLoading(true);
    toast({
        title: "Serviço Indisponível",
        description: "A autenticação está temporariamente desativada.",
        variant: "destructive",
    });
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

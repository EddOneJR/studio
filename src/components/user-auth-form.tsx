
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
import { createUser } from '@/services/userService';

interface UserAuthFormProps {
  mode: 'login' | 'register';
  role: 'client' | 'professional' | 'admin';
}

const formSchema = z.object({
  name: z.string().optional(),
  email: z.string().email({ message: 'Por favor, insira um email válido.' }),
  password: z.string().min(6, { message: 'A senha deve ter pelo menos 6 caracteres.' }),
});

const registerSchema = formSchema.extend({
    name: z.string().min(2, { message: 'O nome é obrigatório.' }),
});

export default function UserAuthForm({ mode, role }: UserAuthFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const currentSchema = mode === 'register' ? registerSchema : formSchema;

  const form = useForm<z.infer<typeof currentSchema>>({
    resolver: zodResolver(currentSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: z.infer<typeof currentSchema>) {
    setIsLoading(true);

    if (mode === 'register') {
        try {
            await createUser({
                name: values.name!,
                email: values.email,
                role: role === 'client' ? 'Cliente' : 'Profissional',
                status: 'Ativo' // Default status for new users
            });
            toast({
                title: "Conta Criada!",
                description: "Seu cadastro foi realizado com sucesso.",
            });
             // Redirect after successful registration
            if (role === 'admin') {
                router.push('/admin/dashboard');
            } else {
                router.push(`/${role}/dashboard`);
            }

        } catch (error) {
            console.error("Error creating user: ", error);
            toast({
                title: "Erro ao cadastrar",
                description: "Não foi possível criar sua conta. Tente novamente.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }

    } else {
        // Login logic (for now, just redirecting)
        setTimeout(() => {
            setIsLoading(false);
            if (role === 'admin') {
                router.push('/admin/dashboard');
            } else {
                router.push(`/${role}/dashboard`);
            }
        }, 1000);
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
            <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === 'login' ? 'Entrar' : 'Cadastrar'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

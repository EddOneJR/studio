
import UserAuthForm from '@/components/user-auth-form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function LoginPage() {
  return (
    <div className="w-full max-w-md">
       <Tabs defaultValue="client" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="client">Cliente</TabsTrigger>
          <TabsTrigger value="professional">Profissional</TabsTrigger>
          <TabsTrigger value="admin">Admin</TabsTrigger>
        </TabsList>
        <TabsContent value="client">
            <CardHeader className="text-center">
                <CardTitle>Login do Cliente</CardTitle>
                <CardDescription>Acesse sua conta para solicitar serviços.</CardDescription>
            </CardHeader>
            <UserAuthForm mode="login" role="client" />
        </TabsContent>
        <TabsContent value="professional">
            <CardHeader className="text-center">
                <CardTitle>Login do Profissional</CardTitle>
                <CardDescription>Acesse seu painel para gerenciar seus serviços.</CardDescription>
            </CardHeader>
            <UserAuthForm mode="login" role="professional" />
        </TabsContent>
        <TabsContent value="admin">
            <CardHeader className="text-center">
                <CardTitle>Login do Administrador</CardTitle>
                <CardDescription>Acesse o painel de gerenciamento.</CardDescription>
            </CardHeader>
            <UserAuthForm mode="login" role="admin" />
        </TabsContent>
      </Tabs>
       <p className="px-8 text-center text-sm text-muted-foreground mt-4">
          Ainda não tem uma conta?{' '}
          <Link
            href="/register"
            className="underline underline-offset-4 hover:text-primary"
          >
            Cadastre-se
          </Link>
          .
        </p>
    </div>
  );
}

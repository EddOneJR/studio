
import UserAuthForm from '@/components/user-auth-form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function RegisterPage() {
  return (
    <div className="w-full max-w-md">
       <Tabs defaultValue="client" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="client">Sou Cliente</TabsTrigger>
          <TabsTrigger value="professional">Sou Profissional</TabsTrigger>
        </TabsList>
        <TabsContent value="client">
            <CardHeader className="text-center">
                <CardTitle>Cadastro de Cliente</CardTitle>
                <CardDescription>Crie sua conta para começar a usar a plataforma.</CardDescription>
            </CardHeader>
            <UserAuthForm mode="register" role="client" />
        </TabsContent>
        <TabsContent value="professional">
            <CardHeader className="text-center">
                <CardTitle>Cadastro de Profissional</CardTitle>
                <CardDescription>Junte-se à nossa equipe de especialistas.</CardDescription>
            </CardHeader>
            <UserAuthForm mode="register" role="professional" />
        </TabsContent>
      </Tabs>
        <p className="px-8 text-center text-sm text-muted-foreground mt-4">
          Já tem uma conta?{' '}
          <Link
            href="/login"
            className="underline underline-offset-4 hover:text-primary"
          >
            Faça o login
          </Link>
          .
        </p>
    </div>
  );
}

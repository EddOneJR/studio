import UserAuthForm from '@/components/user-auth-form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Wrench } from 'lucide-react';

export default function LoginPage() {
  return (
    <div className="w-full max-w-md space-y-8">
      <div>
        <Wrench className="mx-auto h-12 w-auto text-primary" />
        <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-foreground">
          Acesse sua conta
        </h2>
      </div>
      <Tabs defaultValue="client" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="client">Cliente</TabsTrigger>
          <TabsTrigger value="professional">Profissional</TabsTrigger>
          <TabsTrigger value="admin">Admin</TabsTrigger>
        </TabsList>
        <TabsContent value="client">
          <UserAuthForm mode="login" role="client" />
        </TabsContent>
        <TabsContent value="professional">
          <UserAuthForm mode="login" role="professional" />
        </TabsContent>
        <TabsContent value="admin">
          <UserAuthForm mode="login" role="admin" />
        </TabsContent>
      </Tabs>
    </div>
  );
}

import UserAuthForm from '@/components/user-auth-form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Image from 'next/image';

export default function RegisterPage() {
  return (
    <div className="w-full max-w-md space-y-8">
      <div>
        <Image src="/logo.png" alt="Manutenção Conecta Logo" width={48} height={48} className="mx-auto" />
        <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-foreground">
          Crie sua conta
        </h2>
      </div>
      <Tabs defaultValue="client" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="client">Sou Cliente</TabsTrigger>
          <TabsTrigger value="professional">Sou Profissional</TabsTrigger>
        </TabsList>
        <TabsContent value="client">
          <UserAuthForm mode="register" role="client" />
        </TabsContent>
        <TabsContent value="professional">
          <UserAuthForm mode="register" role="professional" />
        </TabsContent>
      </Tabs>
    </div>
  );
}

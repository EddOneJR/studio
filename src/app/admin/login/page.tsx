
import UserAuthForm from '@/components/user-auth-form';
import { CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function AdminLoginPage() {
  return (
    <div className="w-full max-w-md">
       <CardHeader className="text-center">
            <CardTitle>Acesso Restrito</CardTitle>
            <CardDescription>Faça o login para acessar o painel de administrador.</CardDescription>
        </CardHeader>
        <UserAuthForm mode="login" role="admin" />
         <p className="px-8 text-center text-sm text-muted-foreground mt-4">
          <Link
            href="/login"
            className="underline underline-offset-4 hover:text-primary"
          >
            Voltar para o login de Cliente/Profissional
          </Link>
          .
        </p>
    </div>
  );
}

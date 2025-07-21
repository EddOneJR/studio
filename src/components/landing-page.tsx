import Link from 'next/link';
import { Button } from '@/components/ui/button';
import AppHeader from '@/components/app-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Search, Users } from 'lucide-react';
import Image from 'next/image';

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-card">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline">
                    Encontre o profissional certo para sua manutenção
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Conectamos você aos melhores técnicos de manutenção de forma rápida e segura.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/register">Buscar um Profissional</Link>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <Link href="/register">Sou um Profissional</Link>
                  </Button>
                </div>
              </div>
              <Image
                src="https://placehold.co/600x400.png"
                width="600"
                height="400"
                alt="Hero"
                data-ai-hint="maintenance professional"
                className="mx-auto aspect-video overflow-hidden rounded-xl object-cover object-center sm:w-full lg:order-last"
              />
            </div>
          </div>
        </section>
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Nossos Benefícios</div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Por que escolher a Manutenção Conecta?</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Oferecemos uma plataforma completa para garantir que suas necessidades de manutenção sejam atendidas com excelência.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-center gap-6 py-12 lg:grid-cols-3 lg:gap-12">
              <Card>
                <CardHeader className="flex flex-col items-center text-center">
                  <div className="mb-4 rounded-full bg-primary/10 p-4">
                    <CheckCircle className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle>Profissionais Verificados</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p>Todos os profissionais passam por um processo de verificação para garantir qualidade e segurança.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-col items-center text-center">
                   <div className="mb-4 rounded-full bg-primary/10 p-4">
                    <Search className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle>Busca Inteligente</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p>Nossa busca com IA e filtros avançados ajuda você a encontrar o especialista ideal para seu problema.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-col items-center text-center">
                   <div className="mb-4 rounded-full bg-primary/10 p-4">
                    <Users className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle>Comunidade Confiável</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p>Veja avaliações de outros clientes e escolha com base na experiência de outros usuários.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 Manutenção Conecta. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}

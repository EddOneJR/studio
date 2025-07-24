
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { DollarSign, Star, Wrench, Users } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, LabelList } from "recharts"

const servicesData = [
  { month: 'Jan', services: 22 },
  { month: 'Fev', services: 25 },
  { month: 'Mar', services: 31 },
  { month: 'Abr', services: 28 },
  { month: 'Mai', services: 35 },
  { month: 'Jun', services: 32 },
]

const recentFeedbacks = [
  { 
    client: { name: 'Maria Oliveira', avatar: '/avatars/01.png' },
    rating: 5, 
    comment: 'Excelente profissional, resolveu meu problema rapidamente!',
    service: 'Reparo de vazamento'
  },
  { 
    client: { name: 'João Costa', avatar: '/avatars/02.png' },
    rating: 4,
    comment: 'Bom serviço, mas demorou um pouco para chegar.',
    service: 'Instalação de chuveiro'
  },
  { 
    client: { name: 'Ana Souza', avatar: '/avatars/03.png' },
    rating: 5,
    comment: 'Muito atencioso e caprichoso. Recomendo!',
    service: 'Pintura de parede'
  },
]

export default function ProfessionalDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ganhos do Mês</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 3.150,00</div>
            <p className="text-xs text-muted-foreground">+12% em relação ao mês passado</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Serviços no Mês</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+32</div>
            <p className="text-xs text-muted-foreground">+5 em relação ao mês passado</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avaliação Média</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.8</div>
            <p className="text-xs text-muted-foreground">Baseada em 95 avaliações</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Novos Clientes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+8</div>
            <p className="text-xs text-muted-foreground">Clientes atendidos pela 1ª vez</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Serviços Realizados (Últimos 6 meses)</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
             <ChartContainer config={{}} className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={servicesData} margin={{ top: 20, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`}/>
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dot" />}
                  />
                  <Bar dataKey="services" radius={[4, 4, 0, 0]} fill="hsl(var(--primary))">
                    <LabelList position="top" offset={8} className="fill-foreground" fontSize={12} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="col-span-4 lg:col-span-3">
          <CardHeader>
            <CardTitle>Feedbacks Recentes</CardTitle>
            <CardDescription>As últimas avaliações dos seus clientes.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
                {recentFeedbacks.map((feedback, index) => (
                    <div key={index} className="flex items-start gap-4">
                        <Avatar>
                            <AvatarImage src={`https://placehold.co/40x40.png`} data-ai-hint="person portrait" />
                            <AvatarFallback>{feedback.client.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <div className="flex justify-between items-center">
                                <p className="font-semibold">{feedback.client.name}</p>
                                <div className="flex items-center gap-1">
                                    <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                                    <span className="text-sm font-bold">{feedback.rating.toFixed(1)}</span>
                                </div>
                            </div>
                            <p className="text-sm text-muted-foreground italic">"{feedback.comment}"</p>
                            <Badge variant="outline" className="mt-1">{feedback.service}</Badge>
                        </div>
                    </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

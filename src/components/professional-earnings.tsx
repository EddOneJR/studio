
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Line, LineChart } from "recharts"
import { DollarSign, Download } from "lucide-react"
import { Button } from "./ui/button"

const earningsData = [
  { month: 'Jan/24', total: 2800 },
  { month: 'Fev/24', total: 3100 },
  { month: 'Mar/24', total: 3500 },
  { month: 'Abr/24', total: 3200 },
  { month: 'Mai/24', total: 3800 },
  { month: 'Jun/24', total: 3150 },
]

const recentTransactions = [
  { id: 'TRN001', date: '2024-06-28', service: 'Pintura de quarto', client: 'Fernanda Lima', value: 'R$ 800,00', status: 'Recebido' },
  { id: 'TRN002', date: '2024-06-25', service: 'Reparo de vazamento', client: 'Maria Oliveira', value: 'R$ 150,00', status: 'Recebido' },
  { id: 'TRN003', date: '2024-06-22', service: 'Instalação de chuveiro', client: 'João Costa', value: 'R$ 90,00', status: 'Recebido' },
  { id: 'TRN004', date: '2024-07-01', service: 'Montagem de estante', client: 'Camila Ribeiro', value: 'R$ 120,00', status: 'Pendente' },
  { id: 'TRN005', date: '2024-07-03', service: 'Limpeza de ar condicionado', client: 'Pedro Alves', value: 'R$ 200,00', status: 'Pendente' },
]

export default function ProfessionalEarnings() {
  return (
    <div className="space-y-6">
       <Card className="col-span-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Visão Geral de Ganhos</CardTitle>
                <CardDescription>Acompanhe a evolução dos seus ganhos mensais.</CardDescription>
            </div>
             <Button variant="outline" size="sm" className="gap-1">
                <Download className="h-4 w-4"/>
                Exportar Relatório
            </Button>
          </CardHeader>
          <CardContent className="pl-2">
             <ChartContainer config={{}} className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={earningsData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={{ stroke: 'hsl(var(--border))' }} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `R$${value/1000}k`}/>
                  <ChartTooltip
                    cursor={true}
                    content={<ChartTooltipContent indicator="line" />}
                  />
                   <Line
                    type="monotone"
                    dataKey="total"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={{
                        fill: "hsl(var(--primary))",
                        r: 4
                    }}
                    activeDot={{
                        r: 6
                    }}
                    />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

      <Card>
        <CardHeader>
          <CardTitle>Histórico de Transações</CardTitle>
          <CardDescription>
            Veja todos os pagamentos recebidos e pendentes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Serviço</TableHead>
                <TableHead className="hidden sm:table-cell">Cliente</TableHead>
                <TableHead className="hidden md:table-cell">Data</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentTransactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>
                    <div className="font-medium">{transaction.service}</div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{transaction.client}</TableCell>
                  <TableCell className="hidden md:table-cell">{transaction.date}</TableCell>
                  <TableCell className="text-right font-medium">{transaction.value}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={transaction.status === 'Recebido' ? 'default' : 'secondary'} className={transaction.status === 'Recebido' ? 'bg-accent text-accent-foreground' : ''}>{transaction.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

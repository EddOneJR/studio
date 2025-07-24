
"use client";

import { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileText, Loader2, Users, Wrench } from "lucide-react";
import { getUsers, User } from '@/services/userService';
import { useToast } from '@/hooks/use-toast';

export default function AdminReports() {
    const [users, setUsers] = useState<User[]>([]);
    const [isUsersLoading, setIsUsersLoading] = useState(true);
    const [isPdfLoading, setIsPdfLoading] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        async function fetchInitialData() {
            try {
                const usersData = await getUsers();
                setUsers(usersData);
            } catch (error) {
                toast({ title: "Erro ao carregar dados", description: "Não foi possível buscar os usuários.", variant: "destructive"});
            } finally {
                setIsUsersLoading(false);
            }
        }
        fetchInitialData();
    }, [toast]);

    const generateUsersReport = () => {
        setIsPdfLoading(true);
        try {
            const doc = new jsPDF();
            
            doc.setFontSize(18);
            doc.text("Relatório de Usuários - Help3", 14, 22);
            doc.setFontSize(11);
            doc.text(`Total de usuários: ${users.length}`, 14, 30);
            doc.text(`Data de emissão: ${new Date().toLocaleDateString()}`, 14, 36);

            autoTable(doc, {
                startY: 50,
                head: [['Nome', 'Email', 'Função', 'Status']],
                body: users.map(user => [user.name, user.email, user.role, user.status]),
                theme: 'striped',
                headStyles: { fillColor: [22, 163, 74] }
            });

            doc.save('relatorio_usuarios.pdf');
        } catch (error) {
            toast({ title: "Erro ao gerar PDF", description: "Não foi possível criar o relatório.", variant: "destructive"});
        } finally {
            setIsPdfLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Central de Relatórios</CardTitle>
                    <CardDescription>
                        Gere e exporte relatórios detalhados sobre a atividade da plataforma.
                    </CardDescription>
                </CardHeader>
            </Card>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-base font-medium">Relatório de Usuários</CardTitle>
                         <Users className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            Exporte uma lista completa de todos os usuários cadastrados na plataforma, incluindo clientes, profissionais e administradores.
                        </p>
                    </CardContent>
                    <CardFooter>
                         <Button onClick={generateUsersReport} disabled={isUsersLoading || isPdfLoading}>
                            {isPdfLoading ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Download className="mr-2 h-4 w-4" />
                            )}
                            Exportar PDF
                        </Button>
                    </CardFooter>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-base font-medium">Relatório de Serviços</CardTitle>
                         <Wrench className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                           Em breve: Exporte um relatório detalhado de todos os serviços prestados, filtrando por período, profissional ou tipo de serviço.
                        </p>
                    </CardContent>
                    <CardFooter>
                         <Button disabled>
                            <FileText className="mr-2 h-4 w-4" />
                            Em Breve
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}


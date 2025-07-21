import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ProfessionalDashboardPage() {
    return (
        <div>
            <Card>
                <CardHeader>
                    <CardTitle>Bem-vindo, Profissional!</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>Este é o seu painel. Em breve, você verá estatísticas sobre seus serviços, ganhos e avaliações de clientes aqui.</p>
                </CardContent>
            </Card>
        </div>
    );
}

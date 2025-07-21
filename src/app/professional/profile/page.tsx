import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ProfessionalProfileForm from "@/components/professional-profile-form";

export default function ProfessionalProfilePage() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Meu Perfil</CardTitle>
                <CardDescription>Mantenha suas informações atualizadas para atrair mais clientes.</CardDescription>
            </CardHeader>
            <CardContent>
                <ProfessionalProfileForm />
            </CardContent>
        </Card>
    );
}

"use client";

import { useState } from 'react';
import { Bot, Loader2, Star, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { suggestProfessionalMatches, SuggestProfessionalMatchesInput, SuggestProfessionalMatchesOutput } from '@/ai/flows/suggest-professional-matches';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';


// Mock data - in a real app, this would come from a database
const professionals = [
  { id: '1', name: "Roberto Almeida", avatar: "/avatars/01.png", rating: 4.9, reviews: 128, services: ["Elétrica", "Hidráulica"], verified: true, description: "Especialista em reparos elétricos e hidráulicos com 10 anos de experiência." },
  { id: '2', name: "Fernanda Lima", avatar: "/avatars/02.png", rating: 4.8, reviews: 95, services: ["Pintura", "Decoração"], verified: true, description: "Pintora profissional com foco em acabamentos de alta qualidade." },
  { id: '3', name: "Jorge Santos", avatar: "/avatars/03.png", rating: 4.7, reviews: 78, services: ["Jardinagem"], verified: false, description: "Jardineiro experiente para manutenção de jardins e paisagismo." },
  { id: '4', name: "Camila Ribeiro", avatar: "/avatars/04.png", rating: 5.0, reviews: 210, services: ["Montagem de Móveis", "Pequenos Reparos"], verified: true, description: "Montadora de móveis rápida e eficiente, também realiza pequenos reparos domésticos." },
];

type Professional = (typeof professionals)[0];

async function getAiSuggestions(input: SuggestProfessionalMatchesInput): Promise<SuggestProfessionalMatchesOutput> {
  "use server";
  return await suggestProfessionalMatches(input);
}


export default function AiMatcher() {
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [serviceRequest, setServiceRequest] = useState("");
    const [suggestions, setSuggestions] = useState<Professional[] | null>(null);
    const [reasoning, setReasoning] = useState<string | null>(null);
    const { toast } = useToast();

    const handleSubmit = async () => {
        if (!serviceRequest.trim()) {
            toast({
                title: "Campo vazio",
                description: "Por favor, descreva o serviço que você precisa.",
                variant: "destructive",
            });
            return;
        }

        setIsLoading(true);
        setSuggestions(null);
        setReasoning(null);
        
        try {
            const availableProfessionalInfo = JSON.stringify(professionals.map(p => ({
                id: p.id,
                name: p.name,
                specialties: p.services,
                description: p.description
            })));

            const result = await getAiSuggestions({ serviceRequest, availableProfessionalInfo });

            if (result.suggestedProfessionals && result.suggestedProfessionals.length > 0) {
              const suggested = professionals.filter(p => result.suggestedProfessionals.includes(p.id));
              setSuggestions(suggested);
              setReasoning(result.reasoning || "Nenhuma justificativa fornecida.");
            } else {
              setSuggestions([]);
              setReasoning("Não encontramos profissionais adequados para sua solicitação.");
            }

        } catch (error) {
            toast({
                title: "Erro",
                description: "Não foi possível obter sugestões da IA. Tente novamente.",
                variant: "destructive",
            });
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-accent hover:bg-accent/90">
                    <Bot className="mr-2 h-4 w-4" />
                    Usar IA
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[625px]">
                <DialogHeader>
                    <DialogTitle>Sugestão Inteligente</DialogTitle>
                    <DialogDescription>
                        Descreva o problema ou serviço que você precisa, e nossa IA encontrará os melhores profissionais para você.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <Textarea 
                        placeholder="Ex: Preciso consertar um vazamento na pia da cozinha e trocar uma tomada que não funciona."
                        rows={4}
                        value={serviceRequest}
                        onChange={(e) => setServiceRequest(e.target.value)}
                    />
                    <Button onClick={handleSubmit} disabled={isLoading}>
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bot className="mr-2 h-4 w-4" />}
                        Encontrar Profissionais
                    </Button>
                </div>

                {isLoading && (
                    <div className="flex justify-center items-center p-8">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                )}
                
                {suggestions && (
                    <div className="space-y-4">
                        <h3 className="font-semibold">Sugestões para você:</h3>
                         {reasoning && <p className="text-sm bg-muted p-3 rounded-md border text-muted-foreground">{reasoning}</p>}
                        {suggestions.length > 0 ? (
                           <div className="grid gap-4 max-h-[40vh] overflow-y-auto p-1">
                             {suggestions.map(prof => (
                               <Card key={prof.id}>
                                  <CardHeader className="p-4">
                                    <div className="flex items-center gap-4">
                                      <Avatar>
                                        <AvatarImage src={`https://placehold.co/100x100.png`} alt={prof.name} data-ai-hint="person portrait" />
                                        <AvatarFallback>{prof.name.charAt(0)}</AvatarFallback>
                                      </Avatar>
                                      <div>
                                        <CardTitle className="text-base flex items-center gap-2">
                                          {prof.name}
                                          {prof.verified && <ShieldCheck className="h-4 w-4 text-accent" />}
                                        </CardTitle>
                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                          <span>{prof.rating}</span>
                                        </div>
                                      </div>
                                    </div>
                                  </CardHeader>
                                  <CardFooter className="p-4 pt-0">
                                     <Button className="w-full" size="sm">Ver Perfil</Button>
                                  </CardFooter>
                               </Card>
                             ))}
                           </div>
                        ) : (
                            <p className="text-center text-muted-foreground py-4">Nenhum profissional encontrado.</p>
                        )}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

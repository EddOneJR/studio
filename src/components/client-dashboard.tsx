
"use client";

import { useState, useMemo } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Filter, Star, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const professionals = [
  {
    id: 1,
    name: "Roberto Almeida",
    avatar: "/avatars/01.png",
    rating: 4.9,
    reviews: 128,
    specialties: ["Elétrica", "Hidráulica"],
    verified: true,
  },
  {
    id: 2,
    name: "Fernanda Lima",
    avatar: "/avatars/02.png",
    rating: 4.8,
    reviews: 95,
    specialties: ["Pintura", "Decoração"],
    verified: true,
  },
  {
    id: 3,
    name: "Jorge Santos",
    avatar: "/avatars/03.png",
    rating: 4.7,
    reviews: 78,
    specialties: ["Jardinagem"],
    verified: false,
  },
  {
    id: 4,
    name: "Camila Ribeiro",
    avatar: "/avatars/04.png",
    rating: 5.0,
    reviews: 210,
    specialties: ["Montagem de Móveis", "Pequenos Reparos"],
    verified: true,
  },
];

const allSpecialties = Array.from(new Set(professionals.flatMap(p => p.specialties)));
const serviceFilters = ["Todos", ...allSpecialties];

export default function ClientDashboard() {
  const [activeFilter, setActiveFilter] = useState("Todos");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredProfessionals = useMemo(() => {
    return professionals.filter(prof => {
      const byFilter = activeFilter === "Todos" || prof.specialties.includes(activeFilter);
      const bySearch = searchTerm.trim() === "" || 
                       prof.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       prof.specialties.some(spec => spec.toLowerCase().includes(searchTerm.toLowerCase()));
      return byFilter && bySearch;
    });
  }, [activeFilter, searchTerm]);

  const handleFilterClick = (filter: string) => {
    setActiveFilter(filter);
    setSearchTerm("");
  }


  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Encontre um Profissional</CardTitle>
          <CardDescription>Busque pelo serviço que precisa ou use nossa IA para encontrar o par perfeito.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                placeholder="Qual serviço ou profissional você precisa?" 
                className="pl-10" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button><Search className="mr-2 h-4 w-4" /> Pesquisar</Button>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline"><Filter className="mr-2 h-4 w-4" /> Filtros</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                    <DropdownMenuLabel>Filtrar por Serviço</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuRadioGroup value={activeFilter} onValueChange={handleFilterClick}>
                        {serviceFilters.map(filter => (
                            <DropdownMenuRadioItem key={filter} value={filter}>{filter}</DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-2xl font-bold tracking-tight mb-4">
          {activeFilter === "Todos" && searchTerm === "" ? "Profissionais em Destaque" : `Resultados para "${searchTerm || activeFilter}"`}
        </h2>
        {filteredProfessionals.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProfessionals.map(prof => (
              <Card key={prof.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={`https://placehold.co/100x100.png`} alt={prof.name} data-ai-hint="person portrait" />
                      <AvatarFallback>{prof.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {prof.name}
                        {prof.verified && <ShieldCheck className="h-5 w-5 text-accent" />}
                      </CardTitle>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span>{prof.rating}</span>
                        <span>({prof.reviews} avaliações)</span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-grow">
                  <div className="flex flex-wrap gap-2">
                    {prof.specialties.map(spec => (
                      <Badge key={spec} variant="secondary">{spec}</Badge>
                    ))}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button className="w-full">Ver Perfil</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-10">
            <p className="text-muted-foreground">Nenhum profissional encontrado para sua busca.</p>
          </div>
        )}
      </div>
    </div>
  );
}

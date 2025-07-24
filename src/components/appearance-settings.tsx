"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Moon, Sun } from "lucide-react";
import { Button } from "./ui/button";

const themes = [
  { value: "light", label: "Claro", icon: Sun },
  { value: "dark", label: "Escuro", icon: Moon },
];

const colors = [
    { name: 'Azul (Padrão)', value: '197 78% 52%', className: 'bg-blue-500' },
    { name: 'Verde', value: '145 63% 49%', className: 'bg-green-500' },
    { name: 'Laranja', value: '27 87% 67%', className: 'bg-orange-500' },
    { name: 'Roxo', value: '262 84% 60%', className: 'bg-purple-500' },
    { name: 'Rosa', value: '330 84% 60%', className: 'bg-pink-500' },
];


export default function AppearanceSettings() {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState("light");
  const [accentColor, setAccentColor] = useState(colors[0].value);

  useEffect(() => {
    const storedTheme = localStorage.getItem("theme") || "light";
    const storedAccent = localStorage.getItem("accent-color") || colors[0].value;
    setTheme(storedTheme);
    setAccentColor(storedAccent);
    document.documentElement.classList.toggle("dark", storedTheme === "dark");
    document.documentElement.style.setProperty('--primary', storedAccent);
    document.documentElement.style.setProperty('--ring', storedAccent);
    document.documentElement.style.setProperty('--sidebar-primary', storedAccent);
    document.documentElement.style.setProperty('--sidebar-ring', storedAccent);

    // Set accent color for chart
    const greenAccent = '145 63% 49%'; // HSL for Green
    document.documentElement.style.setProperty('--accent', greenAccent);


    setMounted(true);
  }, []);

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  const handleColorChange = (colorValue: string) => {
    setAccentColor(colorValue);
    localStorage.setItem("accent-color", colorValue);
    document.documentElement.style.setProperty('--primary', colorValue);
    document.documentElement.style.setProperty('--ring', colorValue);
    document.documentElement.style.setProperty('--sidebar-primary', colorValue);
    document.documentElement.style.setProperty('--sidebar-ring', colorValue);
  };
  
  if (!mounted) {
    return null; // or a skeleton loader
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Aparência</CardTitle>
        <CardDescription>
          Personalize a aparência do aplicativo. As alterações são salvas localmente no seu navegador.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
          <Label className="text-base">Tema</Label>
          <p className="text-sm text-muted-foreground">Selecione o tema para a interface.</p>
          <RadioGroup
            value={theme}
            onValueChange={handleThemeChange}
            className="grid max-w-md grid-cols-2 gap-8 pt-2"
          >
            {themes.map(({ value, label, icon: Icon }) => (
              <Label key={value} className="relative cursor-pointer rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary">
                <RadioGroupItem value={value} className="sr-only" />
                <div className="flex flex-col items-center justify-between rounded-md text-sm font-medium">
                  <Icon className="mb-2 h-6 w-6" />
                  {label}
                </div>
              </Label>
            ))}
          </RadioGroup>
        </div>

        <div className="space-y-4">
          <Label className="text-base">Cor de Destaque</Label>
          <p className="text-sm text-muted-foreground">Selecione a cor principal para botões e links.</p>
          <div className="flex flex-wrap gap-3">
            {colors.map((color) => (
                <Button 
                    key={color.name}
                    variant={accentColor === color.value ? 'default' : 'outline'}
                    className={`h-12 w-32`}
                    onClick={() => handleColorChange(color.value)}
                >
                    <span className={`w-4 h-4 rounded-full mr-2 ${color.className}`}></span>
                    {color.name}
                </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

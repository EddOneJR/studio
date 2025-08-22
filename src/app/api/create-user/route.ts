
import { NextRequest, NextResponse } from 'next/server';

// A lógica do Firebase foi removida para simular um cadastro local.

export async function POST(req: NextRequest) {
    try {
        const { email, name, role } = await req.json();

        // Lógica simulada para o administrador master
        if (email.toLowerCase() === 'jjuniorfla2@gmail.com') {
            console.log(`Simulando criação/atualização do admin master: ${name} (${email})`);
            return NextResponse.json({ 
                success: true, 
                message: 'Administrador master configurado com sucesso. Você já pode fazer o login.' 
            });
        }
        
        // Simulação de criação de usuário normal
        if (!email || !name || !role) {
             return NextResponse.json({ success: false, message: 'Dados insuficientes para o cadastro.' }, { status: 400 });
        }

        console.log(`Simulando criação de usuário: ${name} (${email}) com a função: ${role}`);
        
        return NextResponse.json({ 
            success: true, 
            message: 'Conta criada localmente com sucesso! Faça o login para continuar.' 
        });

    } catch (error: any) {
        console.error("Erro na API de cadastro local:", error);
        return NextResponse.json({ success: false, message: 'Ocorreu um erro interno no servidor.' }, { status: 500 });
    }
}


import { NextRequest, NextResponse } from 'next/server';
// A lógica do Firebase foi removida.
// import { adminAuth, adminDb } from '@/lib/firebase-admin';
// import { doc, setDoc, getDoc } from 'firebase-admin/firestore';

export async function POST(req: NextRequest) {
    return NextResponse.json({ success: false, message: 'O serviço de banco de dados está temporariamente desativado. Não é possível criar usuários.' }, { status: 503 });
}

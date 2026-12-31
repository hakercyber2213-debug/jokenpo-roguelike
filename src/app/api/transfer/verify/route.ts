import { NextRequest, NextResponse } from 'next/server';
import {
    NO_STORE_HEADERS,
    checkRateLimit,
    getClientIp,
    getFirestoreDoc,
    hashTransferCode,
    isValidTransferCode,
    readStringField,
    timingSafeCodeEqual,
    verifyFirebaseIdToken
} from '@/lib/firestore-admin';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`verify:${ip}`, 12, 15 * 60 * 1000);
    if (!rate.allowed) {
        return NextResponse.json(
            {
                ok: false,
                error: 'Muitas tentativas inválidas. Aguarde alguns minutos e tente novamente.'
            },
            {
                status: 429,
                headers: {
                    ...NO_STORE_HEADERS,
                    'Retry-After': String(rate.retryAfterSec)
                }
            }
        );
    }

    let rawBody: unknown;
    try {
        rawBody = await request.json();
    } catch {
        return NextResponse.json(
            { ok: false, error: 'Requisição inválida.' },
            { status: 400, headers: NO_STORE_HEADERS }
        );
    }

    if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
        return NextResponse.json(
            { ok: false, error: 'Requisição inválida.' },
            { status: 400, headers: NO_STORE_HEADERS }
        );
    }

    const body = rawBody as {
        transferCode?: unknown;
        expectedIdToken?: unknown;
    };

    const code = String(body.transferCode || '').trim();
    if (!isValidTransferCode(code)) {
        return NextResponse.json(
            { ok: false, error: 'Protocolo de transferência inválido.' },
            { status: 400, headers: NO_STORE_HEADERS }
        );
    }

    let expectedUid: string | null = null;
    if (typeof body.expectedIdToken === 'string' && body.expectedIdToken) {
        const verifiedOwner = await verifyFirebaseIdToken(body.expectedIdToken);
        if (!verifiedOwner) {
            return NextResponse.json(
                { ok: false, error: 'Sessão inválida. Entre novamente.' },
                { status: 401, headers: NO_STORE_HEADERS }
            );
        }
        expectedUid = verifiedOwner.uid;
    }

    try {
        const secretHash = hashTransferCode(code);
        const secretDoc = await getFirestoreDoc(`transfer_secrets/${secretHash}`);
        const targetUid = readStringField(secretDoc, 'uid');
        if (!targetUid) {
            return NextResponse.json(
                { ok: false, error: 'Protocolo de transferência inválido.' },
                { status: 400, headers: NO_STORE_HEADERS }
            );
        }

        if (expectedUid && expectedUid !== targetUid) {
            return NextResponse.json(
                { ok: false, error: 'Protocolo de transferência inválido.' },
                { status: 400, headers: NO_STORE_HEADERS }
            );
        }

        const userDoc = await getFirestoreDoc(`users/${targetUid}`);
        const storedCode = readStringField(userDoc, 'transferCode');
        const nickname = readStringField(userDoc, 'nickname');
        if (
            !userDoc ||
            !storedCode ||
            !timingSafeCodeEqual(storedCode, code) ||
            !nickname
        ) {
            return NextResponse.json(
                { ok: false, error: 'Protocolo de transferência inválido.' },
                { status: 400, headers: NO_STORE_HEADERS }
            );
        }

        return NextResponse.json(
            { ok: true, nickname },
            { headers: NO_STORE_HEADERS }
        );
    } catch {
        return NextResponse.json(
            {
                ok: false,
                error: 'Erro ao validar o protocolo de transferência. Tente novamente.'
            },
            { status: 500, headers: NO_STORE_HEADERS }
        );
    }
}

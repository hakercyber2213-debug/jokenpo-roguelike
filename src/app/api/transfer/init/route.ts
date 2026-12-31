import { NextRequest, NextResponse } from 'next/server';
import {
    NO_STORE_HEADERS,
    buildDocResourceName,
    checkRateLimit,
    commitFirestoreWrites,
    extractBearerToken,
    generateTransferCode,
    getClientIp,
    getFirestoreDoc,
    hashTransferCode,
    isValidTransferCode,
    readStringField,
    readTimestampField,
    verifyFirebaseIdToken
} from '@/lib/firestore-admin';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
    const ip = getClientIp(request);
    const ipRate = checkRateLimit(`init-ip:${ip}`, 30, 15 * 60 * 1000);
    if (!ipRate.allowed) {
        return NextResponse.json(
            {
                ok: false,
                error: 'Muitas requisições seguidas. Aguarde um momento.'
            },
            {
                status: 429,
                headers: {
                    ...NO_STORE_HEADERS,
                    'Retry-After': String(ipRate.retryAfterSec)
                }
            }
        );
    }

    const token = extractBearerToken(request);
    if (!token) {
        return NextResponse.json(
            { ok: false, error: 'Autenticação obrigatória.' },
            { status: 401, headers: NO_STORE_HEADERS }
        );
    }

    const verified = await verifyFirebaseIdToken(token);
    if (!verified) {
        return NextResponse.json(
            { ok: false, error: 'Sessão inválida ou expirada.' },
            { status: 401, headers: NO_STORE_HEADERS }
        );
    }

    const uidRate = checkRateLimit(
        `init-uid:${verified.uid}`,
        20,
        15 * 60 * 1000
    );
    if (!uidRate.allowed) {
        return NextResponse.json(
            {
                ok: false,
                error: 'Muitas requisições seguidas. Aguarde um momento.'
            },
            {
                status: 429,
                headers: {
                    ...NO_STORE_HEADERS,
                    'Retry-After': String(uidRate.retryAfterSec)
                }
            }
        );
    }

    try {
        const userPath = `users/${verified.uid}`;
        let userDoc = await getFirestoreDoc(userPath);
        if (!userDoc) {
            return NextResponse.json(
                { ok: false, error: 'Perfil da conta não encontrado.' },
                { status: 404, headers: NO_STORE_HEADERS }
            );
        }

        const existingCode = readStringField(userDoc, 'transferCode');
        const nowIso = new Date().toISOString();

        if (existingCode && isValidTransferCode(existingCode)) {
            const existingHash = hashTransferCode(existingCode);
            const secretPath = `transfer_secrets/${existingHash}`;
            const secretDoc = await getFirestoreDoc(secretPath);
            if (!secretDoc) {
                const createdAt =
                    readTimestampField(userDoc, 'createdAt') || nowIso;
                const repairRes = await commitFirestoreWrites([
                    {
                        update: {
                            name: buildDocResourceName(userPath),
                            fields: {
                                updatedAt: { timestampValue: nowIso }
                            }
                        },
                        updateMask: { fieldPaths: ['updatedAt'] },
                        currentDocument: userDoc.updateTime
                            ? { updateTime: userDoc.updateTime }
                            : { exists: true }
                    },
                    {
                        update: {
                            name: buildDocResourceName(secretPath),
                            fields: {
                                uid: { stringValue: verified.uid },
                                createdAt: { timestampValue: createdAt },
                                updatedAt: { timestampValue: nowIso }
                            }
                        },
                        currentDocument: { exists: false }
                    }
                ]);
                if (!repairRes.ok) {
                    const checkSecret = await getFirestoreDoc(secretPath);
                    if (
                        !checkSecret ||
                        readStringField(checkSecret, 'uid') !== verified.uid
                    ) {
                        return NextResponse.json(
                            {
                                ok: false,
                                error: 'Sessão desatualizada. Entre novamente.'
                            },
                            { status: 409, headers: NO_STORE_HEADERS }
                        );
                    }
                }
            } else if (readStringField(secretDoc, 'uid') !== verified.uid) {
                return NextResponse.json(
                    { ok: false, error: 'Sessão desatualizada. Entre novamente.' },
                    { status: 409, headers: NO_STORE_HEADERS }
                );
            }
            return NextResponse.json(
                { ok: true, transferCode: existingCode },
                { headers: NO_STORE_HEADERS }
            );
        }

        for (let attempt = 0; attempt < 5; attempt += 1) {
            const freshCode = generateTransferCode();
            const freshHash = hashTransferCode(freshCode);
            const secretPath = `transfer_secrets/${freshHash}`;
            const collision = await getFirestoreDoc(secretPath);
            if (collision) continue;

            const attemptIso = new Date().toISOString();
            const commitRes = await commitFirestoreWrites([
                {
                    update: {
                        name: buildDocResourceName(userPath),
                        fields: {
                            transferCode: { stringValue: freshCode },
                            updatedAt: { timestampValue: attemptIso }
                        }
                    },
                    updateMask: {
                        fieldPaths: ['transferCode', 'updatedAt']
                    },
                    currentDocument: userDoc.updateTime
                        ? { updateTime: userDoc.updateTime }
                        : { exists: true }
                },
                {
                    update: {
                        name: buildDocResourceName(secretPath),
                        fields: {
                            uid: { stringValue: verified.uid },
                            createdAt: { timestampValue: attemptIso },
                            updatedAt: { timestampValue: attemptIso }
                        }
                    },
                    currentDocument: { exists: false }
                }
            ]);

            if (commitRes.ok) {
                return NextResponse.json(
                    { ok: true, transferCode: freshCode },
                    { headers: NO_STORE_HEADERS }
                );
            }

            const reloaded = await getFirestoreDoc(userPath);
            if (!reloaded) {
                return NextResponse.json(
                    { ok: false, error: 'Perfil da conta não encontrado.' },
                    { status: 404, headers: NO_STORE_HEADERS }
                );
            }
            userDoc = reloaded;
            const savedCode = readStringField(reloaded, 'transferCode');
            if (savedCode && isValidTransferCode(savedCode)) {
                return NextResponse.json(
                    { ok: true, transferCode: savedCode },
                    { headers: NO_STORE_HEADERS }
                );
            }
        }

        return NextResponse.json(
            {
                ok: false,
                error: 'Não foi possível gerar o protocolo agora. Tente novamente.'
            },
            { status: 500, headers: NO_STORE_HEADERS }
        );
    } catch {
        return NextResponse.json(
            {
                ok: false,
                error: 'Erro interno ao preparar o protocolo de transferência.'
            },
            { status: 500, headers: NO_STORE_HEADERS }
        );
    }
}

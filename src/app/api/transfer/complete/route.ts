import { NextRequest, NextResponse } from 'next/server';
import {
    FirestoreValue,
    NO_STORE_HEADERS,
    buildDocResourceName,
    checkRateLimit,
    commitFirestoreWrites,
    getClientIp,
    getFirestoreDoc,
    hashTransferCode,
    isValidLoginAlias,
    isValidNickKey,
    isValidTransferCode,
    readStringField,
    readTimestampField,
    timingSafeCodeEqual,
    verifyFirebaseIdToken
} from '@/lib/firestore-admin';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`complete:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
        return NextResponse.json(
            {
                ok: false,
                error: 'Muitas tentativas seguidas. Aguarde alguns minutos e tente novamente.'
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
        newIdToken?: unknown;
        expectedIdToken?: unknown;
    };

    const code = String(body.transferCode || '').trim();
    const newIdToken = String(body.newIdToken || '').trim();
    if (!isValidTransferCode(code) || !newIdToken) {
        return NextResponse.json(
            { ok: false, error: 'Dados de transferência inválidos.' },
            { status: 400, headers: NO_STORE_HEADERS }
        );
    }

    const verifiedNew = await verifyFirebaseIdToken(newIdToken);
    if (!verifiedNew || !isValidLoginAlias(verifiedNew.email)) {
        return NextResponse.json(
            { ok: false, error: 'Sessão de destino inválida.' },
            { status: 401, headers: NO_STORE_HEADERS }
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
        const secretPath = `transfer_secrets/${secretHash}`;
        const secretDoc = await getFirestoreDoc(secretPath);
        const oldUid = readStringField(secretDoc, 'uid');
        if (!secretDoc || !oldUid) {
            return NextResponse.json(
                { ok: false, error: 'Protocolo de transferência inválido.' },
                { status: 400, headers: NO_STORE_HEADERS }
            );
        }

        if (oldUid === verifiedNew.uid) {
            return NextResponse.json(
                { ok: false, error: 'Sessão de destino inválida.' },
                { status: 400, headers: NO_STORE_HEADERS }
            );
        }

        if (expectedUid && expectedUid !== oldUid) {
            return NextResponse.json(
                { ok: false, error: 'Protocolo de transferência inválido.' },
                { status: 400, headers: NO_STORE_HEADERS }
            );
        }

        const [oldUserDoc, existingNewUserDoc, oldLbDoc] = await Promise.all([
            getFirestoreDoc(`users/${oldUid}`),
            getFirestoreDoc(`users/${verifiedNew.uid}`),
            getFirestoreDoc(`leaderboard/${oldUid}`)
        ]);

        if (existingNewUserDoc) {
            return NextResponse.json(
                { ok: false, error: 'Conflito ao preparar nova credencial.' },
                { status: 409, headers: NO_STORE_HEADERS }
            );
        }

        const storedCode = readStringField(oldUserDoc, 'transferCode');
        const nickname = readStringField(oldUserDoc, 'nickname');
        const nickKey = readStringField(oldUserDoc, 'nickKey');
        const oldLoginAlias = readStringField(oldUserDoc, 'loginAlias');
        if (
            !oldUserDoc ||
            !oldUserDoc.fields ||
            !storedCode ||
            !timingSafeCodeEqual(storedCode, code) ||
            !nickname ||
            !nickKey ||
            !isValidNickKey(nickKey) ||
            !oldLoginAlias
        ) {
            return NextResponse.json(
                { ok: false, error: 'Protocolo de transferência inválido.' },
                { status: 400, headers: NO_STORE_HEADERS }
            );
        }

        const nickDoc = await getFirestoreDoc(`nicknames/${nickKey}`);
        if (
            !nickDoc ||
            readStringField(nickDoc, 'loginAlias') !== oldLoginAlias
        ) {
            return NextResponse.json(
                {
                    ok: false,
                    error: 'Estado da conta alterado durante a operação. Tente novamente.'
                },
                { status: 409, headers: NO_STORE_HEADERS }
            );
        }

        const nowIso = new Date().toISOString();
        const newUserFields: Record<string, FirestoreValue> = {
            ...oldUserDoc.fields,
            uid: { stringValue: verifiedNew.uid },
            loginAlias: { stringValue: verifiedNew.email },
            transferCode: { stringValue: code },
            updatedAt: { timestampValue: nowIso }
        };

        const secretCreatedAt =
            readTimestampField(secretDoc, 'createdAt') ||
            readTimestampField(oldUserDoc, 'createdAt') ||
            nowIso;

        const writes: Array<Record<string, unknown>> = [
            {
                update: {
                    name: buildDocResourceName(`users/${verifiedNew.uid}`),
                    fields: newUserFields
                },
                currentDocument: { exists: false }
            },
            {
                update: {
                    name: buildDocResourceName(`nicknames/${nickKey}`),
                    fields: {
                        nickname: { stringValue: nickname },
                        loginAlias: { stringValue: verifiedNew.email },
                        updatedAt: { timestampValue: nowIso }
                    }
                },
                currentDocument: nickDoc.updateTime
                    ? { updateTime: nickDoc.updateTime }
                    : { exists: true }
            },
            {
                update: {
                    name: buildDocResourceName(secretPath),
                    fields: {
                        uid: { stringValue: verifiedNew.uid },
                        createdAt: { timestampValue: secretCreatedAt },
                        updatedAt: { timestampValue: nowIso }
                    }
                },
                currentDocument: secretDoc.updateTime
                    ? { updateTime: secretDoc.updateTime }
                    : { exists: true }
            },
            {
                delete: buildDocResourceName(`users/${oldUid}`),
                currentDocument: oldUserDoc.updateTime
                    ? { updateTime: oldUserDoc.updateTime }
                    : { exists: true }
            }
        ];

        if (oldLbDoc && oldLbDoc.fields) {
            writes.push({
                update: {
                    name: buildDocResourceName(`leaderboard/${verifiedNew.uid}`),
                    fields: {
                        ...oldLbDoc.fields,
                        updatedAt: { timestampValue: nowIso }
                    }
                },
                currentDocument: { exists: false }
            });
            writes.push({
                delete: buildDocResourceName(`leaderboard/${oldUid}`),
                currentDocument: oldLbDoc.updateTime
                    ? { updateTime: oldLbDoc.updateTime }
                    : { exists: true }
            });
        } else {
            writes.push({
                delete: buildDocResourceName(`leaderboard/${oldUid}`)
            });
        }

        const commitRes = await commitFirestoreWrites(writes);
        if (!commitRes.ok) {
            return NextResponse.json(
                {
                    ok: false,
                    error: 'Não foi possível concluir a troca de senha agora. Tente novamente.'
                },
                {
                    status:
                        commitRes.status === 409 || commitRes.status === 412
                            ? 409
                            : 500,
                    headers: NO_STORE_HEADERS
                }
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
                error: 'Erro interno ao concluir a transferência da conta.'
            },
            { status: 500, headers: NO_STORE_HEADERS }
        );
    }
}

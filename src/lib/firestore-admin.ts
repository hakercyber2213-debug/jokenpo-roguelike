import crypto from 'node:crypto';
import fs from 'node:fs';
import { NextRequest } from 'next/server';
import { FIREBASE_CONFIG } from '@/config/firebase-config';

const CODE_ALPHABET =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const CODE_LENGTH = 48;
const CODE_REGEX = /^[A-Za-z0-9]{48}$/;
const NICK_KEY_REGEX = /^[a-z0-9_.-]{3,20}$/;
const LOGIN_ALIAS_REGEX = /^u_[a-z0-9]+@jokenpo-roguelike\.app$/;
const METADATA_TOKEN_URL =
    'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token';
const LOCAL_TOKEN_FALLBACK =
    '/opt/antigravity/tokens/google-cloud-agy-remote-beta/access_token';
const DOC_BASE_PATH = `projects/${FIREBASE_CONFIG.projectId}/databases/${FIREBASE_CONFIG.firestoreDatabaseId}/documents`;
const FIRESTORE_API_BASE = `https://firestore.googleapis.com/v1/${DOC_BASE_PATH}`;
const MAX_RATE_LIMIT_ENTRIES = 2000;

export const NO_STORE_HEADERS = {
    'Cache-Control': 'no-store, no-cache, must-revalidate, private'
};

let cachedToken = '';
let cachedTokenExpiryMs = 0;

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

export interface FirestoreValue {
    stringValue?: string;
    integerValue?: string;
    doubleValue?: number;
    booleanValue?: boolean;
    timestampValue?: string;
    nullValue?: null;
    mapValue?: { fields?: Record<string, FirestoreValue> };
    arrayValue?: { values?: FirestoreValue[] };
}

export interface FirestoreDocument {
    name: string;
    fields?: Record<string, FirestoreValue>;
    createTime?: string;
    updateTime?: string;
}

export interface VerifiedAuthUser {
    uid: string;
    email: string;
}

export function isValidTransferCode(code: string): boolean {
    return CODE_REGEX.test(code);
}

export function isValidNickKey(nickKey: string): boolean {
    return NICK_KEY_REGEX.test(nickKey);
}

export function isValidLoginAlias(alias: string): boolean {
    return alias.length <= 100 && LOGIN_ALIAS_REGEX.test(alias);
}

export function timingSafeCodeEqual(a: string, b: string): boolean {
    const bufA = Buffer.from(a, 'utf8');
    const bufB = Buffer.from(b, 'utf8');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
}

export function hashTransferCode(code: string): string {
    return crypto.createHash('sha256').update(code, 'utf8').digest('hex');
}

export function generateTransferCode(): string {
    const chars: string[] = [];
    const maxByte = 256 - (256 % CODE_ALPHABET.length);
    while (chars.length < CODE_LENGTH) {
        const buf = crypto.randomBytes(64);
        for (let i = 0; i < buf.length && chars.length < CODE_LENGTH; i += 1) {
            const b = buf[i];
            if (b < maxByte) {
                chars.push(CODE_ALPHABET[b % CODE_ALPHABET.length]);
            }
        }
    }
    return chars.join('');
}

export function getClientIp(request: NextRequest): string {
    const forwarded = request.headers.get('x-forwarded-for');
    if (forwarded) {
        const parts = forwarded
            .split(',')
            .map(s => s.trim())
            .filter(Boolean);
        const trusted = parts.length > 0 ? parts[parts.length - 1] : '';
        if (trusted) return trusted.slice(0, 64);
    }
    const realIp = request.headers.get('x-real-ip')?.trim();
    if (realIp) return realIp.slice(0, 64);
    return 'unknown';
}

export function checkRateLimit(
    key: string,
    maxRequests: number,
    windowMs: number
): { allowed: boolean; retryAfterSec: number } {
    const now = Date.now();
    if (rateLimitStore.size >= MAX_RATE_LIMIT_ENTRIES) {
        for (const [k, entry] of rateLimitStore.entries()) {
            if (entry.resetAt <= now) {
                rateLimitStore.delete(k);
            }
        }
        while (rateLimitStore.size >= MAX_RATE_LIMIT_ENTRIES) {
            const oldestKey = rateLimitStore.keys().next().value;
            if (oldestKey === undefined) break;
            rateLimitStore.delete(oldestKey);
        }
    }
    const existing = rateLimitStore.get(key);
    if (!existing || existing.resetAt <= now) {
        rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
        return { allowed: true, retryAfterSec: 0 };
    }
    if (existing.count >= maxRequests) {
        const retryAfterSec = Math.max(
            1,
            Math.ceil((existing.resetAt - now) / 1000)
        );
        return { allowed: false, retryAfterSec };
    }
    existing.count += 1;
    return { allowed: true, retryAfterSec: 0 };
}

export function extractBearerToken(request: NextRequest): string | null {
    const authHeader = request.headers.get('authorization') || '';
    if (!authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.slice(7).trim();
    if (token.length < 20 || token.length > 4096) return null;
    return token;
}

export async function verifyFirebaseIdToken(
    idToken: string
): Promise<VerifiedAuthUser | null> {
    if (!idToken || idToken.length < 20 || idToken.length > 4096) {
        return null;
    }
    try {
        const res = await fetch(
            `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_CONFIG.apiKey)}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ idToken }),
                cache: 'no-store'
            }
        );
        if (!res.ok) return null;
        const data = (await res.json()) as {
            users?: Array<{ localId?: string; email?: string; disabled?: boolean }>;
        };
        const user = data.users?.[0];
        if (!user || !user.localId || user.disabled) return null;
        return {
            uid: String(user.localId),
            email: String(user.email || '')
        };
    } catch {
        return null;
    }
}

async function getGoogleAccessToken(): Promise<string> {
    const now = Date.now();
    if (cachedToken && now < cachedTokenExpiryMs - 60000) {
        return cachedToken;
    }

    if (!process.env.K_SERVICE) {
        const tokenFile =
            process.env.CLOUDSDK_AUTH_ACCESS_TOKEN_FILE || LOCAL_TOKEN_FALLBACK;
        if (tokenFile && fs.existsSync(tokenFile)) {
            const raw = fs.readFileSync(tokenFile, 'utf8').trim();
            if (raw.length > 20) {
                cachedToken = raw;
                cachedTokenExpiryMs = now + 180000;
                return cachedToken;
            }
        }
    }

    const res = await fetch(METADATA_TOKEN_URL, {
        headers: { 'Metadata-Flavor': 'Google' },
        cache: 'no-store'
    });
    if (!res.ok) {
        throw new Error('Failed to acquire Google Cloud access token');
    }
    const payload = (await res.json()) as {
        access_token?: string;
        expires_in?: number;
    };
    if (!payload.access_token) {
        throw new Error('Missing access token in metadata response');
    }
    cachedToken = payload.access_token;
    cachedTokenExpiryMs =
        now + Math.max(120, Number(payload.expires_in) || 300) * 1000;
    return cachedToken;
}

export function buildDocResourceName(docPath: string): string {
    return `${DOC_BASE_PATH}/${docPath}`;
}

export function readStringField(
    doc: FirestoreDocument | null,
    key: string
): string | null {
    const val = doc?.fields?.[key]?.stringValue;
    return typeof val === 'string' ? val : null;
}

export function readTimestampField(
    doc: FirestoreDocument | null,
    key: string
): string | null {
    const val = doc?.fields?.[key]?.timestampValue;
    return typeof val === 'string' ? val : null;
}

export async function getFirestoreDoc(
    docPath: string
): Promise<FirestoreDocument | null> {
    const token = await getGoogleAccessToken();
    const res = await fetch(`${FIRESTORE_API_BASE}/${docPath}`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
            'x-goog-user-project': FIREBASE_CONFIG.projectId
        },
        cache: 'no-store'
    });
    if (res.status === 401) {
        cachedToken = '';
        cachedTokenExpiryMs = 0;
    }
    if (res.status === 404) return null;
    if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Firestore GET ${res.status}: ${errText.slice(0, 200)}`);
    }
    return (await res.json()) as FirestoreDocument;
}

export async function commitFirestoreWrites(
    writes: Array<Record<string, unknown>>
): Promise<{ ok: true } | { ok: false; status: number; message: string }> {
    const token = await getGoogleAccessToken();
    const res = await fetch(`${FIRESTORE_API_BASE}:commit`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            'x-goog-user-project': FIREBASE_CONFIG.projectId
        },
        body: JSON.stringify({ writes }),
        cache: 'no-store'
    });
    if (res.status === 401) {
        cachedToken = '';
        cachedTokenExpiryMs = 0;
    }
    if (!res.ok) {
        const errText = await res.text();
        return {
            ok: false,
            status: res.status,
            message: errText.slice(0, 300)
        };
    }
    return { ok: true };
}

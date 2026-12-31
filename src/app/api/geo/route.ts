import { NextRequest, NextResponse } from 'next/server';

const HEADER_CANDIDATES = [
    'x-appengine-country',
    'cf-ipcountry',
    'x-vercel-ip-country',
    'x-country-code',
    'fastly-client-country',
    'cloudfront-viewer-country'
];

function normalizeCountry(raw: string | null): string | null {
    if (!raw) return null;
    const code = raw.trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(code)) return null;
    if (code === 'ZZ' || code === 'XX' || code === 'T1') return null;
    return code;
}

export async function GET(request: NextRequest) {
    for (const header of HEADER_CANDIDATES) {
        const parsed = normalizeCountry(request.headers.get(header));
        if (parsed) {
            return NextResponse.json({
                countryCode: parsed,
                source: 'header'
            });
        }
    }

    const acceptLang = request.headers.get('accept-language') || '';
    const langMatch = acceptLang.match(/[a-z]{2,3}[-_]([A-Za-z]{2})\b/);
    const fromLang = normalizeCountry(langMatch ? langMatch[1] : null);

    return NextResponse.json({
        countryCode: fromLang,
        source: fromLang ? 'accept-language' : 'none'
    });
}

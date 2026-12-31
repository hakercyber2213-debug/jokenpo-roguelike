const TIMEZONE_COUNTRY_MAP: Record<string, string> = {
    'America/Sao_Paulo': 'BR',
    'America/Fortaleza': 'BR',
    'America/Recife': 'BR',
    'America/Bahia': 'BR',
    'America/Belem': 'BR',
    'America/Manaus': 'BR',
    'America/Cuiaba': 'BR',
    'America/Campo_Grande': 'BR',
    'America/Porto_Velho': 'BR',
    'America/Boa_Vista': 'BR',
    'America/Rio_Branco': 'BR',
    'America/Noronha': 'BR',
    'America/Araguaina': 'BR',
    'America/Maceio': 'BR',
    'America/Santarem': 'BR',
    'America/Eirunepe': 'BR',
    'Brazil/East': 'BR',
    'Brazil/West': 'BR',
    'Brazil/Acre': 'BR',
    'Brazil/DeNoronha': 'BR',
    'Europe/Lisbon': 'PT',
    'Atlantic/Madeira': 'PT',
    'Atlantic/Azores': 'PT',
    'America/New_York': 'US',
    'America/Chicago': 'US',
    'America/Denver': 'US',
    'America/Los_Angeles': 'US',
    'America/Phoenix': 'US',
    'America/Anchorage': 'US',
    'Pacific/Honolulu': 'US',
    'America/Toronto': 'CA',
    'America/Vancouver': 'CA',
    'America/Mexico_City': 'MX',
    'America/Cancun': 'MX',
    'America/Monterrey': 'MX',
    'America/Argentina/Buenos_Aires': 'AR',
    'America/Buenos_Aires': 'AR',
    'America/Cordoba': 'AR',
    'America/Montevideo': 'UY',
    'America/Santiago': 'CL',
    'America/Bogota': 'CO',
    'America/Lima': 'PE',
    'America/Caracas': 'VE',
    'America/Asuncion': 'PY',
    'America/La_Paz': 'BO',
    'America/Guayaquil': 'EC',
    'Europe/Madrid': 'ES',
    'Europe/London': 'GB',
    'Europe/Paris': 'FR',
    'Europe/Berlin': 'DE',
    'Europe/Rome': 'IT',
    'Europe/Amsterdam': 'NL',
    'Europe/Brussels': 'BE',
    'Europe/Zurich': 'CH',
    'Europe/Dublin': 'IE',
    'Europe/Warsaw': 'PL',
    'Europe/Moscow': 'RU',
    'Asia/Tokyo': 'JP',
    'Asia/Seoul': 'KR',
    'Asia/Shanghai': 'CN',
    'Asia/Kolkata': 'IN',
    'Australia/Sydney': 'AU',
    'Australia/Melbourne': 'AU',
    'Africa/Luanda': 'AO',
    'Africa/Maputo': 'MZ',
    'Atlantic/Cape_Verde': 'CV'
};

export function normalizeCountryCode(raw: unknown): string {
    if (typeof raw !== 'string') return 'UN';
    const clean = raw.trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(clean) && clean !== 'ZZ' && clean !== 'XX') {
        return clean;
    }
    return 'UN';
}

export function countryCodeToFlag(code: string): string {
    const clean = normalizeCountryCode(code);
    if (clean === 'UN') return '🌐';
    const base = 0x1f1e6;
    const first = base + (clean.charCodeAt(0) - 65);
    const second = base + (clean.charCodeAt(1) - 65);
    return String.fromCodePoint(first, second);
}

export function detectBrowserCountryCode(): string {
    if (typeof window === 'undefined') return 'UN';
    try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (tz && TIMEZONE_COUNTRY_MAP[tz]) {
            return TIMEZONE_COUNTRY_MAP[tz];
        }
        if (tz && tz.startsWith('America/Argentina/')) {
            return 'AR';
        }
    } catch {}

    try {
        const langs =
            Array.isArray(navigator.languages) && navigator.languages.length > 0
                ? navigator.languages
                : [navigator.language];
        for (const lang of langs) {
            if (!lang) continue;
            const match = lang.match(/^[a-z]{2,3}[-_]([A-Za-z]{2})\b/);
            if (match) {
                return normalizeCountryCode(match[1]);
            }
        }
    } catch {}

    return 'UN';
}

export async function detectAccountCountryCode(): Promise<string> {
    try {
        const resp = await fetch('/api/geo', { cache: 'no-store' });
        if (resp.ok) {
            const data = (await resp.json()) as {
                countryCode?: string | null;
                source?: string;
            };
            if (data.source === 'header' && data.countryCode) {
                return normalizeCountryCode(data.countryCode);
            }
            const browserCode = detectBrowserCountryCode();
            if (browserCode !== 'UN') return browserCode;
            if (data.countryCode) {
                return normalizeCountryCode(data.countryCode);
            }
        }
    } catch {}

    return detectBrowserCountryCode();
}

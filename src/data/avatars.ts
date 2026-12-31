export const BOSS_SVGS = {
    goblin: `
        <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-lg">
            <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#4ade80"/>
                    <stop offset="100%" stop-color="#15803d"/>
                </linearGradient>
            </defs>
            <path d="M15 45 L5 28 L28 35 Z" fill="#16a34a"/>
            <path d="M85 45 L95 28 L72 35 Z" fill="#16a34a"/>
            <ellipse cx="50" cy="52" rx="30" ry="28" fill="url(#g1)" stroke="#86efac" stroke-width="2"/>
            <circle cx="38" cy="48" r="7" fill="#fef08a"/>
            <circle cx="39" cy="48" r="3" fill="#0f172a"/>
            <circle cx="62" cy="48" r="7" fill="#fef08a"/>
            <circle cx="61" cy="48" r="3" fill="#0f172a"/>
            <path d="M36 66 Q50 74 64 66" stroke="#0f172a" stroke-width="3" fill="none" stroke-linecap="round"/>
            <path d="M42 68 L44 63 L46 68 M54 68 L56 63 L58 68" fill="#fff"/>
        </svg>
    `,
    golem: `
        <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-lg">
            <defs>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#94a3b8"/>
                    <stop offset="100%" stop-color="#334155"/>
                </linearGradient>
            </defs>
            <polygon points="25,18 75,18 88,45 80,84 20,84 12,45" fill="url(#g2)" stroke="#cbd5e1" stroke-width="2.5"/>
            <path d="M30 22 L42 36 L35 50" stroke="#1e293b" stroke-width="2" fill="none"/>
            <rect x="28" y="42" width="16" height="8" rx="2" fill="#f59e0b"/>
            <rect x="56" y="42" width="16" height="8" rx="2" fill="#f59e0b"/>
            <rect x="34" y="64" width="32" height="8" rx="2" fill="#0f172a"/>
        </svg>
    `,
    shadow: `
        <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-lg">
            <defs>
                <linearGradient id="g3" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#a855f7"/>
                    <stop offset="100%" stop-color="#1e1b4b"/>
                </linearGradient>
            </defs>
            <polygon points="50,8 86,50 50,92 14,50" fill="url(#g3)" stroke="#e879f9" stroke-width="2.5"/>
            <circle cx="50" cy="48" r="20" fill="#09090b"/>
            <circle cx="42" cy="46" r="4.5" fill="#e879f9"/>
            <circle cx="58" cy="46" r="4.5" fill="#e879f9"/>
            <path d="M40 62 Q50 56 60 62" stroke="#c084fc" stroke-width="2.5" fill="none"/>
        </svg>
    `,
    queen: `
        <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-lg">
            <defs>
                <linearGradient id="g4" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#f43f5e"/>
                    <stop offset="100%" stop-color="#881337"/>
                </linearGradient>
            </defs>
            <path d="M22 26 L36 38 L50 14 L64 38 L78 26 L74 78 L50 90 L26 78 Z" fill="url(#g4)" stroke="#fda4af" stroke-width="2.2"/>
            <polygon points="32,48 46,53 34,57" fill="#fef08a"/>
            <polygon points="68,48 54,53 66,57" fill="#fef08a"/>
            <path d="M38 68 Q50 75 62 68" stroke="#0f172a" stroke-width="3" fill="none"/>
        </svg>
    `,
    illusionist: `
        <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-lg">
            <defs>
                <linearGradient id="g5" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#38bdf8"/>
                    <stop offset="100%" stop-color="#1e1b4b"/>
                </linearGradient>
            </defs>
            <path d="M50 10 L86 82 Q50 92 14 82 Z" fill="url(#g5)" stroke="#7dd3fc" stroke-width="2"/>
            <ellipse cx="50" cy="48" rx="20" ry="22" fill="#09090b"/>
            <circle cx="42" cy="46" r="4" fill="#22d3ee"/>
            <circle cx="58" cy="46" r="4" fill="#22d3ee"/>
            <path d="M38 24 L50 14 L62 24" stroke="#38bdf8" stroke-width="2.5" fill="none"/>
        </svg>
    `,
    cronos: `
        <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-lg">
            <defs>
                <linearGradient id="g6" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#fbbf24"/>
                    <stop offset="50%" stop-color="#f43f5e"/>
                    <stop offset="100%" stop-color="#7c3aed"/>
                </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="38" fill="none" stroke="url(#g6)" stroke-width="4" stroke-dasharray="10 4"/>
            <polygon points="50,14 82,76 18,76" fill="#1e1b4b" stroke="#fbbf24" stroke-width="2.5"/>
            <circle cx="50" cy="52" r="14" fill="url(#g6)"/>
            <path d="M50 42 L50 52 L58 56" stroke="#0f172a" stroke-width="3" fill="none" stroke-linecap="round"/>
        </svg>
    `
};

export const MERCHANT_SVG = `
    <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-lg">
        <defs>
            <linearGradient id="mgrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#f59e0b"/>
                <stop offset="100%" stop-color="#7c2d12"/>
            </linearGradient>
        </defs>
        <path d="M50 8 L86 78 Q50 92 14 78 Z" fill="url(#mgrad)" stroke="#fcd34d" stroke-width="2.5"/>
        <ellipse cx="50" cy="46" rx="20" ry="20" fill="#09090b"/>
        <circle cx="42" cy="45" r="4" fill="#fbbf24"/>
        <circle cx="58" cy="45" r="4" fill="#fbbf24"/>
        <path d="M34 68 Q50 75 66 68" stroke="#fcd34d" stroke-width="2" fill="none"/>
        <circle cx="50" cy="22" r="5" fill="#22d3ee" stroke="#fef08a" stroke-width="1.5"/>
    </svg>
`;

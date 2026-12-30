const GAME_VERSION = 'v0.5';

tailwind.config = {
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                display: [
                    'Cinzel',
                    'serif',
                    'Apple Color Emoji',
                    'Segoe UI Emoji',
                    'Noto Color Emoji'
                ],
                sans: [
                    'Inter',
                    'system-ui',
                    '-apple-system',
                    'Segoe UI',
                    'Roboto',
                    'Apple Color Emoji',
                    'Segoe UI Emoji',
                    'Noto Color Emoji',
                    'sans-serif'
                ]
            },
            colors: {
                abyss: '#08090f',
                obsidian: '#111320',
                panel: '#171a2b',
                neonPurple: '#a855f7',
                neonCyan: '#22d3ee',
                neonGold: '#fbbf24',
                neonCrimson: '#f43f5e'
            }
        }
    }
};

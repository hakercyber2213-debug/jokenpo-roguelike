import { UpgradeDef } from '@/types/game';

export const UPGRADE_DEFS: UpgradeDef[] = [
    {
        id: 'vitality',
        name: 'Vitalidade',
        subtitle: 'HP Máximo',
        icon: '❤️',
        maxLevel: 10,
        baseCost: 25,
        costScale: 1.45,
        desc: 'Aumenta seu HP máximo inicial em cada run.',
        getEffectText: l => `+${l * 15} HP`,
        getNextText: l => `+${(l + 1) * 15} HP`
    },
    {
        id: 'strength',
        name: 'Força Bruta',
        subtitle: 'Dano Base',
        icon: '⚔️',
        maxLevel: 10,
        baseCost: 30,
        costScale: 1.5,
        desc: 'Aumenta seu ATK base em todas as runs.',
        getEffectText: l => `+${l * 3} ATK`,
        getNextText: l => `+${(l + 1) * 3} ATK`
    },
    {
        id: 'wallet',
        name: 'Carteira Inicial',
        subtitle: 'Moedas na Run',
        icon: '🪙',
        maxLevel: 8,
        baseCost: 25,
        costScale: 1.45,
        desc: 'Comece cada run com mais moedas para apostar e comprar.',
        getEffectText: l => `+${l * 8} Moedas`,
        getNextText: l => `+${(l + 1) * 8} Moedas`
    },
    {
        id: 'crit',
        name: 'Golpe Crítico',
        subtitle: 'Chance de Crítico',
        icon: '💥',
        maxLevel: 8,
        baseCost: 35,
        costScale: 1.55,
        desc: 'Aumenta sua chance de causar dano crítico.',
        getEffectText: l => `+${l * 5}% Crít`,
        getNextText: l => `+${(l + 1) * 5}% Crít`
    },
    {
        id: 'drawMastery',
        name: 'Vantagem no Empate',
        subtitle: 'Dano & Cura',
        icon: '⚖️',
        maxLevel: 8,
        baseCost: 30,
        costScale: 1.5,
        desc: 'Em empates, causa dano ao Boss e recupera HP.',
        getEffectText: l => (l === 0 ? 'Sem bônus' : `${l * 3} Dano / +${l * 2} HP`),
        getNextText: l => `${(l + 1) * 3} Dano / +${(l + 1) * 2} HP`
    },
    {
        id: 'pressure',
        name: 'Pressão',
        subtitle: 'Pressão no Inimigo',
        icon: '🔥',
        maxLevel: 8,
        baseCost: 40,
        costScale: 1.55,
        desc: 'Faz a barra de Pressão do Boss subir mais rápido em derrotas seguidas dele.',
        getEffectText: l => `${25 + l * 4}% / perda seg.`,
        getNextText: l => `${25 + (l + 1) * 4}% / perda seg.`
    },
    {
        id: 'vampirism',
        name: 'Vampirismo',
        subtitle: 'Dreno Vital',
        icon: '🩸',
        maxLevel: 8,
        baseCost: 45,
        costScale: 1.6,
        desc: 'Recupera parte do HP máximo ao vencer rodadas.',
        getEffectText: l => `${l * 3}% HP Máx`,
        getNextText: l => `${(l + 1) * 3}% HP Máx`
    },
    {
        id: 'greed',
        name: 'Coletor de Almas',
        subtitle: '+Fragmentos',
        icon: '💎',
        maxLevel: 10,
        baseCost: 35,
        costScale: 1.5,
        desc: 'Aumenta os Fragmentos ganhos ao finalizar runs.',
        getEffectText: l => `+${l * 15}% Frag.`,
        getNextText: l => `+${(l + 1) * 15}% Frag.`
    },
    {
        id: 'pieceCap',
        name: 'Arsenal de Peças',
        subtitle: 'Máximo de Peças',
        icon: '✋',
        maxLevel: 5,
        baseCost: 40,
        costScale: 1.55,
        desc: 'Aumenta sua quantidade máxima de Pedras, Papéis e Tesouras por luta (3 até 8).',
        getEffectText: l => `${3 + l} de cada`,
        getNextText: l => `${4 + l} de cada`
    },
    {
        id: 'deckCap',
        name: 'Grimório Expansivo',
        subtitle: 'Limite do Baralho',
        icon: '📚',
        maxLevel: 7,
        baseCost: 40,
        costScale: 1.5,
        desc: 'Aumenta o limite máximo de cartas no baralho (7 até 14).',
        getEffectText: l => `${7 + l} Cartas`,
        getNextText: l => `${8 + l} Cartas`
    },
    {
        id: 'relicCap',
        name: 'Cinto de Relíquias',
        subtitle: 'Limite de Relíquias',
        icon: '🎒',
        maxLevel: 5,
        baseCost: 50,
        costScale: 1.55,
        desc: 'Aumenta o limite máximo de relíquias equipadas (5 até 10).',
        getEffectText: l => `${5 + l} Relíquias`,
        getNextText: l => `${6 + l} Relíquias`
    }
];

export function getUpgradeCost(def: UpgradeDef, lvl: number): number {
    return Math.floor(def.baseCost * Math.pow(def.costScale, lvl));
}

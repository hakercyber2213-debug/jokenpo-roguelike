import { MoveDef, MoveKey, RarityKey, RarityStyle } from '@/types/game';

export const MOVES: Record<MoveKey, MoveDef> = {
    rock: {
        id: 'rock',
        name: 'Pedra',
        emoji: '🪨',
        key: '1',
        beats: 'scissors',
        losesTo: 'paper'
    },
    paper: {
        id: 'paper',
        name: 'Papel',
        emoji: '📜',
        key: '2',
        beats: 'rock',
        losesTo: 'scissors'
    },
    scissors: {
        id: 'scissors',
        name: 'Tesoura',
        emoji: '✂️',
        key: '3',
        beats: 'paper',
        losesTo: 'rock'
    }
};

export const MOVE_LIST: MoveKey[] = ['rock', 'paper', 'scissors'];

export const RARITY_STYLES: Record<RarityKey, RarityStyle> = {
    Comum: {
        badge: 'bg-slate-700/80 text-slate-200 border border-slate-500/50',
        forgeCost: 20
    },
    Raro: {
        badge: 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/50',
        forgeCost: 30
    },
    Épico: {
        badge: 'bg-purple-500/25 text-purple-300 border border-purple-400/60',
        forgeCost: 45
    },
    Lendário: {
        badge: 'bg-amber-500/25 text-amber-300 border border-amber-400/70',
        forgeCost: 60
    }
};

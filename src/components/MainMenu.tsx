'use client';

import AudioButton from '@/components/AudioButton';
import { GAME_VERSION } from '@/config/version';
import { CARD_DEFS } from '@/data/cards';
import { CHARACTERS } from '@/data/characters';
import { RELIC_POOL } from '@/data/relics';
import { goToScreen } from '@/systems/progression-system';
import {
    setAccountDrawerOpen,
    setResetAccountModalOpen
} from '@/systems/store';
import { SaveData } from '@/types/game';

interface MainMenuProps {
    saveData: SaveData;
    audioOpen: boolean;
}

export default function MainMenu({ saveData, audioOpen }: MainMenuProps) {
    return (
        <div className="w-full max-w-xl mx-auto animate-fade-in py-4">
            <div className="flex items-center justify-between mb-6 px-1">
                <div className="flex items-center gap-2">
                    <button
                        id="menu-drawer-btn"
                        type="button"
                        onClick={() => setAccountDrawerOpen(true)}
                        title="Menu da Conta"
                        aria-label="Abrir menu da conta"
                        className="btn-arcade w-10 h-10 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-purple-500/40 text-slate-100 flex flex-col items-center justify-center gap-1.5 shadow"
                    >
                        <span className="w-4 h-0.5 bg-purple-300 rounded-full block" />
                        <span className="w-4 h-0.5 bg-purple-300 rounded-full block" />
                        <span className="w-4 h-0.5 bg-purple-300 rounded-full block" />
                    </button>
                    <div className="flex items-center gap-2 bg-panel/90 border border-purple-500/30 px-3.5 py-1.5 rounded-full shadow-lg">
                        <span className="text-lg">💎</span>
                        <span className="font-bold text-purple-300 text-sm">
                            {saveData.fragments}
                        </span>
                        <span className="text-xs text-slate-400">Fragmentos</span>
                    </div>
                </div>
                <AudioButton muted={saveData.muted} audioOpen={audioOpen} />
            </div>

            <div className="bg-panel/90 border border-slate-800/90 rounded-3xl p-6 sm:p-8 text-center shadow-2xl glow-purple mb-4 relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-52 h-52 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-52 h-52 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

                <div className="flex justify-center gap-3 text-3xl mb-3 animate-float">
                    <span className="p-2.5 bg-slate-900/80 rounded-2xl border border-amber-500/40">
                        🪨
                    </span>
                    <span className="p-2.5 bg-slate-900/80 rounded-2xl border border-cyan-500/40">
                        📜
                    </span>
                    <span className="p-2.5 bg-slate-900/80 rounded-2xl border border-rose-500/40">
                        ✂️
                    </span>
                </div>

                <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-purple-300 to-cyan-300 mb-1">
                    JOKENPÔ ROGUELIKE
                </h1>
                <p className="font-display text-xs sm:text-sm tracking-widest text-slate-400 uppercase mb-4">
                    A Torre dos Bosses
                </p>

                <div className="inline-flex flex-wrap justify-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700/80 text-[11px] font-bold text-slate-300 mb-6">
                    <span className="text-amber-300">{CHARACTERS.length} Heróis</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-cyan-300">{CARD_DEFS.length} Cartas (+1)</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-purple-300">
                        {RELIC_POOL.length} Relíquias (+1)
                    </span>
                </div>

                <div className="flex flex-col gap-2.5 max-w-sm mx-auto">
                    <button
                        type="button"
                        onClick={() => goToScreen('select_char')}
                        className="btn-arcade w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-rose-600 text-white font-extrabold text-base sm:text-lg shadow-xl glow-purple flex items-center justify-center gap-2"
                    >
                        <span>⚔️</span>
                        <span>Jogar — Escolher Herói</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => goToScreen('shop')}
                        className="btn-arcade w-full py-3 px-5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-purple-500/40 text-purple-200 font-bold text-sm flex items-center justify-center gap-2"
                    >
                        <span>💎</span>
                        <span>Melhorias Permanentes</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => goToScreen('card_shop')}
                        className="btn-arcade w-full py-3 px-5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-cyan-500/40 text-cyan-200 font-bold text-sm flex items-center justify-center gap-2"
                    >
                        <span>🃏 Loja de Cartas Iniciais</span>
                        <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-xs">
                            {saveData.starterCards.length}/3
                        </span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 mb-5">
                <div className="bg-panel/80 border border-slate-800 rounded-2xl p-3 text-center">
                    <div className="text-[11px] text-slate-400">Melhor Andar</div>
                    <div className="text-sm font-bold text-cyan-300">
                        {saveData.bestFloor > 0 ? `Andar ${saveData.bestFloor}` : '—'}
                    </div>
                </div>
                <div className="bg-panel/80 border border-slate-800 rounded-2xl p-3 text-center">
                    <div className="text-[11px] text-slate-400">Runs</div>
                    <div className="text-sm font-bold text-white">
                        {saveData.totalRuns}
                    </div>
                </div>
                <div className="bg-panel/80 border border-slate-800 rounded-2xl p-3 text-center">
                    <div className="text-[11px] text-slate-400">Vitórias</div>
                    <div className="text-sm font-bold text-amber-300">
                        {saveData.victories}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center px-1">
                <span className="text-xs text-slate-500 text-left">
                    {GAME_VERSION}
                </span>
                <button
                    type="button"
                    onClick={() => setResetAccountModalOpen(true)}
                    className="text-xs text-slate-500 hover:text-rose-400 underline"
                >
                    Resetar progresso salvo
                </button>
                <span />
            </div>
        </div>
    );
}

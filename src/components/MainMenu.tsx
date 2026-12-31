'use client';

import AudioButton from '@/components/AudioButton';
import { GAME_VERSION } from '@/config/version';
import {
    goToScreen,
    openRankingModal
} from '@/systems/progression-system';
import { setAccountDrawerOpen } from '@/systems/store';
import { SaveData } from '@/types/game';

interface MainMenuProps {
    saveData: SaveData;
    audioOpen: boolean;
}

export default function MainMenu({ saveData, audioOpen }: MainMenuProps) {
    return (
        <div className="w-full max-w-xl mx-auto animate-fade-in">
            <div className="flex items-center justify-between gap-1.5 sm:gap-2 mb-4 px-0.5 sm:px-1">
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                    <button
                        id="menu-drawer-btn"
                        type="button"
                        onClick={() => setAccountDrawerOpen(true)}
                        title="Menu da Conta"
                        aria-label="Abrir menu da conta"
                        className="btn-arcade w-10 h-10 shrink-0 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-purple-500/40 text-slate-100 flex flex-col items-center justify-center gap-1.5 shadow"
                    >
                        <span className="w-4 h-0.5 bg-purple-300 rounded-full block" />
                        <span className="w-4 h-0.5 bg-purple-300 rounded-full block" />
                        <span className="w-4 h-0.5 bg-purple-300 rounded-full block" />
                    </button>
                    <div className="flex items-center gap-1.5 sm:gap-2 bg-panel/90 border border-purple-500/30 px-3 sm:px-3.5 py-1.5 rounded-full shadow-lg whitespace-nowrap shrink-0">
                        <span className="text-base sm:text-lg">💎</span>
                        <span className="font-bold text-purple-300 text-sm">
                            {saveData.fragments}
                        </span>
                        <span className="text-xs text-slate-400">Fragmentos</span>
                    </div>
                    <button
                        id="menu-ranking-btn"
                        type="button"
                        onClick={() => void openRankingModal()}
                        title="Abrir Ranque dos Jogadores"
                        className="btn-arcade flex items-center gap-1 sm:gap-1.5 bg-panel/90 hover:bg-slate-800 border border-amber-500/40 px-2.5 sm:px-3.5 py-1.5 rounded-full shadow-lg text-amber-300 font-bold text-xs sm:text-sm whitespace-nowrap shrink-0"
                    >
                        <span className="text-sm sm:text-base">🏆</span>
                        <span>Ranque</span>
                    </button>
                </div>
                <div className="shrink-0">
                    <AudioButton muted={saveData.muted} audioOpen={audioOpen} />
                </div>
            </div>

            <div className="bg-panel/90 border border-slate-800/90 rounded-3xl p-5 sm:p-8 text-center shadow-2xl glow-purple mb-3.5 relative overflow-hidden">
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

                <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight mb-1 leading-tight">
                    <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-purple-300 to-cyan-300">
                        JOKENPÔ
                    </span>
                    <span className="relative inline-block">
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-purple-300 to-cyan-300">
                            ROGUELIKE
                        </span>
                        <span
                            id="game-version-badge"
                            className="absolute left-full bottom-0.5 sm:bottom-1 ml-1.5 whitespace-nowrap font-sans text-[11px] sm:text-xs font-bold tracking-normal text-slate-400"
                        >
                            {GAME_VERSION}
                        </span>
                    </span>
                </h1>
                <p className="font-display text-xs sm:text-sm tracking-widest text-slate-400 uppercase mb-5">
                    A Torre dos Bosses
                </p>

                <div className="flex flex-col gap-2.5 max-w-sm mx-auto">
                    <button
                        type="button"
                        onClick={() => goToScreen('select_char')}
                        className="btn-arcade w-full py-3.5 sm:py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-rose-600 text-white font-extrabold text-base sm:text-lg shadow-xl glow-purple flex items-center justify-center gap-2"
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

            <div className="grid grid-cols-3 gap-2.5">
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
        </div>
    );
}

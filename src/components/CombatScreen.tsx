'use client';

import { useEffect, useRef } from 'react';
import AudioButton from '@/components/AudioButton';
import { MOVES, MOVE_LIST } from '@/data/moves';
import {
    getDrawPowerMult,
    getMaxDeckSize,
    getMaxRelicSize,
    getPlayerAtk,
    getPlayerCrit,
    getPlayerMaxPieces,
    getPlayerSkipRegen,
    hasUpgradedRelic
} from '@/state/save-utils';
import { getActiveEffects } from '@/systems/active-effects';
import {
    adjustBet,
    handlePlayerMove,
    handlePlayerSkip,
    useCharacterSkill
} from '@/systems/combat-system';
import { promptAbandonRun } from '@/systems/progression-system';
import {
    setActiveEffectsModalOpen,
    setBattleHistoryModalOpen,
    setDeckModalOpen,
    setRelicsModalOpen,
    setSkillInfoModalOpen,
    setTalkModalOpen
} from '@/systems/store';
import {
    ActionKey,
    ClashState,
    FloatingTextItem,
    RunState,
    SaveData
} from '@/types/game';

interface CombatScreenProps {
    runState: RunState;
    saveData: SaveData;
    audioOpen: boolean;
    floatingTexts: FloatingTextItem[];
}

function getActionEmoji(act: ActionKey): string {
    return act === 'skip' ? '⏭️' : MOVES[act].emoji;
}

function ClashStage({ clash }: { clash: ClashState | null }) {
    if (!clash) {
        return (
            <div className="text-center py-4 text-slate-400">
                <div className="text-xs sm:text-sm font-semibold text-slate-300">
                    Escolha sua jogada abaixo ou use uma Carta Mágica!
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                    Atalhos no teclado: [1] Pedra • [2] Papel • [3] Tesoura
                </div>
            </div>
        );
    }

    const resColor =
        clash.res === 'win'
            ? clash.isCrit
                ? 'text-amber-300 text-glow-gold'
                : 'text-emerald-400'
            : clash.res === 'lose'
              ? clash.nullified
                  ? 'text-sky-300'
                  : 'text-rose-400 text-glow-crimson'
              : 'text-slate-200';

    let pAnim = '';
    let bAnim = '';
    let pSplit = false;
    let bSplit = false;
    let slashDir: 'right' | 'left' | null = null;
    let ringColor: string | null = null;

    if (clash.res === 'draw') {
        pAnim = 'anim-repel-p';
        bAnim = 'anim-repel-b';
        ringColor = 'border-cyan-300/90';
    } else if (clash.res === 'win') {
        if (clash.b === 'skip') {
            pAnim =
                clash.p === 'scissors'
                    ? 'anim-scissors-win-p'
                    : clash.p === 'paper'
                      ? 'anim-paper-win-p'
                      : 'anim-rock-win-p';
            bAnim = 'anim-rock-lose';
            ringColor = 'border-amber-300/90';
        } else if (clash.p === 'scissors' && clash.b === 'paper') {
            pAnim = 'anim-scissors-win-p';
            bSplit = true;
            slashDir = 'left';
        } else if (clash.p === 'paper' && clash.b === 'rock') {
            pAnim = 'anim-paper-win-p';
            bAnim = 'anim-rock-lose';
        } else if (clash.p === 'rock' && clash.b === 'scissors') {
            pAnim = 'anim-rock-win-p';
            bAnim = 'anim-scissors-lose';
        } else {
            pAnim =
                clash.p === 'scissors'
                    ? 'anim-scissors-win-p'
                    : clash.p === 'paper'
                      ? 'anim-paper-win-p'
                      : 'anim-rock-win-p';
            bAnim = 'anim-rock-lose';
            ringColor = 'border-amber-300/90';
        }
    } else {
        if (clash.p === 'skip') {
            bAnim =
                clash.b === 'scissors'
                    ? 'anim-scissors-win-b'
                    : clash.b === 'paper'
                      ? 'anim-paper-win-b'
                      : 'anim-rock-win-b';
            pAnim = 'anim-rock-lose';
            ringColor = 'border-rose-400/90';
        } else if (clash.b === 'scissors' && clash.p === 'paper') {
            bAnim = 'anim-scissors-win-b';
            pSplit = true;
            slashDir = 'right';
        } else if (clash.b === 'paper' && clash.p === 'rock') {
            bAnim = 'anim-paper-win-b';
            pAnim = 'anim-rock-lose';
        } else if (clash.b === 'rock' && clash.p === 'scissors') {
            bAnim = 'anim-rock-win-b';
            pAnim = 'anim-scissors-lose';
        } else {
            bAnim =
                clash.b === 'scissors'
                    ? 'anim-scissors-win-b'
                    : clash.b === 'paper'
                      ? 'anim-paper-win-b'
                      : 'anim-rock-win-b';
            pAnim = 'anim-rock-lose';
            ringColor = 'border-rose-400/90';
        }
    }

    const renderSplitPaper = () => (
        <div className="relative w-10 h-10 flex items-center justify-center text-3xl sm:text-4xl">
            <span className="absolute inset-0 flex items-center justify-center paper-half-top">
                📜
            </span>
            <span className="absolute inset-0 flex items-center justify-center paper-half-bot">
                📜
            </span>
        </div>
    );

    return (
        <div
            key={clash.clashId}
            className="w-full flex flex-col items-center justify-center py-1 relative"
        >
            {ringColor && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div
                        className={`w-14 h-14 rounded-full border-4 ${ringColor} shockwave-fx`}
                    />
                </div>
            )}
            {slashDir === 'right' && (
                <svg
                    viewBox="0 0 120 120"
                    className="absolute right-6 w-20 h-20 pointer-events-none z-30"
                >
                    <line
                        x1="15"
                        y1="100"
                        x2="105"
                        y2="20"
                        stroke="#f43f5e"
                        strokeWidth="6"
                        strokeLinecap="round"
                        className="slash-line"
                    />
                </svg>
            )}
            {slashDir === 'left' && (
                <svg
                    viewBox="0 0 120 120"
                    className="absolute left-6 w-20 h-20 pointer-events-none z-30"
                >
                    <line
                        x1="105"
                        y1="100"
                        x2="15"
                        y2="20"
                        stroke="#f43f5e"
                        strokeWidth="6"
                        strokeLinecap="round"
                        className="slash-line"
                    />
                </svg>
            )}

            <div className="flex items-center justify-center gap-8 sm:gap-14 mb-1.5 relative w-full max-w-xs">
                <div className={`flex flex-col items-center ${bAnim}`}>
                    <span className="text-[9px] uppercase text-rose-300 font-bold mb-0.5">
                        {clash.b === 'skip' ? 'Pulou' : 'Boss'}
                    </span>
                    <div className="bg-slate-950 p-2.5 rounded-xl border-2 border-rose-500/50">
                        {bSplit ? (
                            renderSplitPaper()
                        ) : (
                            <span className="text-3xl sm:text-4xl block">
                                {getActionEmoji(clash.b)}
                            </span>
                        )}
                    </div>
                </div>
                <div className="font-display font-black text-base text-slate-600">
                    VS
                </div>
                <div className={`flex flex-col items-center ${pAnim}`}>
                    <span className="text-[9px] uppercase text-cyan-300 font-bold mb-0.5">
                        {clash.p === 'skip' ? 'Pulou' : 'Você'}
                    </span>
                    <div className="bg-slate-950 p-2.5 rounded-xl border-2 border-cyan-500/50">
                        {pSplit ? (
                            renderSplitPaper()
                        ) : (
                            <span className="text-3xl sm:text-4xl block">
                                {getActionEmoji(clash.p)}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            <div
                id="clash-result-msg"
                className={`text-xs sm:text-sm font-extrabold tracking-wide text-center ${resColor}`}
            >
                {clash.msg}
            </div>
        </div>
    );
}

export default function CombatScreen({
    runState,
    saveData,
    audioOpen,
    floatingTexts
}: CombatScreenProps) {
    const historyRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const el = historyRef.current;
        if (el) {
            el.scrollLeft = el.scrollWidth;
        }
    }, [runState.battleLog.length]);

    const activeEffects = getActiveEffects(runState);
    const hasEnemyStatus = activeEffects.some(
        eff => eff.source === 'enemy' && !eff.isConstant
    );

    const b = runState.boss;
    const c = runState.character;
    const theaterMult = runState.theaterDebuffTurn
        ? hasUpgradedRelic(runState, 'theater_mask')
            ? 0.75
            : 0.85
        : 1;
    const effBossAtk = Math.round(
        runState.bossAtk *
            (runState.bossFury ? 1.35 : 1) *
            (runState.bossWeakTurns > 0 ? 0.5 : 1) *
            (runState.shadowThiefTurns > 0 ? runState.shadowThiefBossMult : 1) *
            theaterMult
    );

    const bPct = Math.max(
        0,
        Math.min(100, (runState.bossHp / runState.bossMaxHp) * 100)
    );
    const bpPct = Math.max(0, Math.min(100, runState.bossPressure));
    const pPct = Math.max(
        0,
        Math.min(100, (runState.playerHp / runState.playerMaxHp) * 100)
    );
    const ppPct = Math.max(0, Math.min(100, runState.playerPressure));

    const pMax = getPlayerMaxPieces(saveData, runState);
    const skipRegen = getPlayerSkipRegen(runState);
    const drawMult = getDrawPowerMult(runState);

    const bossFloats = floatingTexts.filter(f => f.target === 'boss');
    const playerFloats = floatingTexts.filter(f => f.target === 'player');
    const coinFloats = floatingTexts.filter(f => f.target === 'coins');

    const maxBet = Math.min(50, runState.coins);
    const minBet = maxBet > 0 ? 1 : 0;
    const betNote =
        runState.coins <= 0
            ? 'Sem moedas para apostar'
            : runState.bossCoins <= 0
              ? 'Boss sem moedas!'
              : '';

    return (
        <div
            id="combat-view"
            className="w-full max-w-2xl mx-auto animate-fade-in flex flex-col gap-2.5 py-1"
        >
            <div className="flex items-center justify-between gap-2 bg-panel/90 border border-slate-800 rounded-2xl px-3 py-2 shadow-lg">
                <div className="flex items-center gap-2 min-w-0">
                    <span
                        id="cmb-floor-label"
                        className="font-display font-bold text-xs sm:text-sm text-purple-300 whitespace-nowrap"
                    >
                        {runState.endlessMode
                            ? `♾️ Andar ${runState.floor}`
                            : `🏰 Andar ${runState.floor} / 6`}
                    </span>
                    <button
                        type="button"
                        onClick={() => setRelicsModalOpen(true)}
                        className="px-2 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-amber-500/30 text-[11px] font-bold text-amber-300 flex items-center gap-1 whitespace-nowrap"
                    >
                        <span>✨</span>
                        <span id="cmb-relics-count">
                            {runState.relics.length}/{getMaxRelicSize(saveData)}
                        </span>
                    </button>
                </div>
                <div className="flex items-center gap-1.5">
                    <AudioButton muted={saveData.muted} audioOpen={audioOpen} />
                    <button
                        type="button"
                        onClick={promptAbandonRun}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-900/60 border border-slate-700 text-xs font-bold text-slate-300"
                    >
                        ✕
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-1.5 sm:gap-2.5 items-stretch">
                <div
                    id="cmb-boss-card"
                    className={`min-w-0 overflow-hidden bg-panel/95 border ${runState.bossFury ? 'border-rose-500 fury-aura' : 'border-slate-700/80'} rounded-2xl p-2 sm:p-3 flex flex-col justify-between gap-1.5 relative`}
                >
                    <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                        <div
                            id="boss-avatar-box"
                            className="relative w-11 h-11 sm:w-14 sm:h-14 shrink-0 bg-slate-900/90 rounded-xl p-1 border border-slate-700"
                        >
                            <div
                                className="w-full h-full"
                                dangerouslySetInnerHTML={{ __html: b.svg }}
                            />
                            {runState.bossFury && (
                                <span
                                    id="cmb-fury-badge"
                                    className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white text-[8px] font-black px-1 py-0.5 rounded-full animate-pulse"
                                >
                                    FÚRIA
                                </span>
                            )}
                            {bossFloats.map(ft => (
                                <span
                                    key={ft.id}
                                    className={`floating-text left-1/2 top-2 ${ft.colorClasses}`}
                                >
                                    {ft.text}
                                </span>
                            ))}
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="font-display font-bold text-[11px] sm:text-sm text-white leading-tight truncate">
                                {b.displayName}
                            </div>
                            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                <span
                                    className={`text-[9px] sm:text-[10px] font-bold uppercase ${b.diffColor}`}
                                >
                                    {b.difficulty}
                                </span>
                                <span
                                    id="cmb-boss-atk"
                                    className="text-[9px] sm:text-[10px] text-rose-300 font-bold"
                                >
                                    ⚔️{effBossAtk}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="w-full h-4 sm:h-5 bg-slate-950 rounded-full overflow-hidden border border-slate-700 relative">
                        <div
                            id="boss-hp-trail"
                            className="hp-trail absolute inset-y-0 left-0 bg-amber-400/80"
                            style={{ width: `${bPct}%` }}
                        />
                        <div
                            id="boss-hp-fill"
                            className="hp-fill absolute inset-y-0 left-0 bg-gradient-to-r from-rose-600 to-rose-400"
                            style={{ width: `${bPct}%` }}
                        />
                        <div
                            id="boss-hp-text"
                            className="absolute inset-0 flex items-center justify-center text-[9px] sm:text-[10px] font-extrabold text-white drop-shadow"
                        >
                            {runState.bossHp}/{runState.bossMaxHp}
                        </div>
                    </div>

                    <div
                        className="w-full h-3.5 bg-slate-950 rounded-full overflow-hidden border border-slate-700/90 relative"
                        title="Pressão no Boss: em 100%, você vê com 100% de certeza a próxima jogada do Boss!"
                    >
                        <div
                            id="boss-pressure-fill"
                            className="hp-fill absolute inset-y-0 left-0 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500"
                            style={{ width: `${bpPct}%` }}
                        />
                        <div
                            id="boss-pressure-text"
                            className="absolute inset-0 flex items-center justify-center text-[8px] sm:text-[9px] font-extrabold text-white drop-shadow"
                        >
                            {bpPct >= 100
                                ? '🔥 PRESSÃO 100%!'
                                : `🔥 Pressão ${bpPct}%`}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1 text-[9px] sm:text-[10px] min-w-0">
                        <span
                            id="cmb-boss-coins"
                            className="px-1.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold shrink-0"
                        >
                            🪙 {runState.bossCoins}
                        </span>
                        <span
                            id="cmb-boss-pieces"
                            title={
                                runState.bossHandRevealTurns > 0
                                    ? `Peças reveladas (${runState.bossHandRevealTurns} turno(s) restante(s))`
                                    : 'Peças do Boss ocultas — use a carta Leitura de Mão para espionar!'
                            }
                            className={
                                runState.bossHandRevealTurns > 0
                                    ? 'px-1.5 py-0.5 rounded-md bg-cyan-950/80 border border-cyan-400/60 text-cyan-200 font-extrabold shrink-0'
                                    : 'px-1.5 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-400 font-bold shrink-0'
                            }
                        >
                            {runState.bossHandRevealTurns > 0
                                ? `🖐️ 🪨${runState.bossPieces.rock} 📜${runState.bossPieces.paper} ✂️${runState.bossPieces.scissors}`
                                : '🖐️ 🪨? 📜? ✂️?'}
                        </span>
                    </div>

                    <div className="flex flex-col gap-1 text-[9px] sm:text-[10px] min-w-0">
                        <div
                            id="cmb-boss-passive"
                            className={
                                runState.bossPassiveRevealed
                                    ? 'px-1.5 py-0.5 rounded-md bg-cyan-950/70 border border-cyan-500/40 text-cyan-200 leading-tight'
                                    : 'px-1.5 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-400'
                            }
                        >
                            {runState.bossPassiveRevealed
                                ? `🔍 ${b.passiveName}: ${b.passiveDesc}`
                                : '🔍 Passiva: ???'}
                        </div>
                        <div
                            id="cmb-boss-active"
                            className={
                                runState.bossActiveRevealed
                                    ? 'px-1.5 py-0.5 rounded-md bg-indigo-950/70 border border-indigo-500/40 text-indigo-200 leading-tight'
                                    : 'px-1.5 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-400'
                            }
                        >
                            {runState.bossActiveRevealed
                                ? `🔭 ${b.activeName} (CD: ${runState.bossActiveCdLeft}t)`
                                : '🔭 Habilidade: ???'}
                        </div>
                    </div>

                    <div
                        id="cmb-boss-bubble"
                        key={runState.currentTaunt}
                        className="speech-bubble-boss px-2 py-1 mt-0.5 animate-pop-in"
                    >
                        <p
                            id="cmb-boss-taunt"
                            className="text-[10px] italic text-amber-100 leading-snug break-words"
                        >
                            &ldquo;{runState.currentTaunt}&rdquo;
                        </p>
                    </div>
                </div>

                <div className="flex flex-col items-center justify-center gap-1 px-0.5">
                    <div className="font-display font-black text-sm sm:text-lg text-slate-600">
                        VS
                    </div>
                    <span
                        id="cmb-turn-badge"
                        className="text-[9px] font-bold text-slate-400 bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded-md"
                    >
                        T{runState.turnNumber}
                    </span>
                    <div
                        id="cmb-field-badges"
                        className="flex flex-col items-center gap-1"
                    >
                        {runState.drawStreak > 0 && (
                            <span
                                title="Poder Acumulado por Empates Seguidos"
                                className="px-1.5 py-0.5 rounded bg-amber-500/25 border border-amber-400 text-[8px] sm:text-[9px] font-black text-amber-200 whitespace-nowrap"
                            >
                                ⚡ {drawMult.toFixed(1)}x
                            </span>
                        )}
                        {runState.rulesInverted && (
                            <span
                                title="Regras Invertidas"
                                className="px-1 py-0.5 rounded bg-violet-600/30 border border-violet-400 text-[8px] font-bold text-violet-200"
                            >
                                🪞 INV
                            </span>
                        )}
                        {runState.bossStunned && (
                            <span
                                title="Boss Atordoado"
                                className="px-1 py-0.5 rounded bg-amber-600/30 border border-amber-400 text-[8px] font-bold text-amber-200"
                            >
                                🔔 STUN
                            </span>
                        )}
                        {runState.bossShield50 && (
                            <span
                                title="Escudo do Boss (-50% dano)"
                                className="px-1 py-0.5 rounded bg-purple-600/30 border border-purple-400 text-[8px] font-bold text-purple-200"
                            >
                                🛡️ -50%
                            </span>
                        )}
                        {runState.bossWeakTurns > 0 && (
                            <span
                                title="Teia Pegajosa (-50% ATK Boss)"
                                className="px-1 py-0.5 rounded bg-slate-700/70 border border-slate-400 text-[8px] font-bold text-slate-200"
                            >
                                🕸️ {runState.bossWeakTurns}t
                            </span>
                        )}
                        {runState.shadowThiefTurns > 0 && (
                            <span
                                title="Sombra Ladrã"
                                className="px-1 py-0.5 rounded bg-slate-800/90 border border-indigo-400 text-[8px] font-bold text-indigo-200"
                            >
                                👤 {runState.shadowThiefTurns}t
                            </span>
                        )}
                        {runState.bluffTurns > 0 && (
                            <span
                                title="Máscara do Blefe"
                                className="px-1 py-0.5 rounded bg-purple-700/40 border border-purple-400 text-[8px] font-bold text-purple-200"
                            >
                                🎭 {runState.bluffTurns}t
                            </span>
                        )}
                        {runState.bossRandomTurns > 0 && (
                            <span
                                title="Vendaval Caótico (IA Aleatória)"
                                className="px-1 py-0.5 rounded bg-teal-700/40 border border-teal-400 text-[8px] font-bold text-teal-200"
                            >
                                🌪️ {runState.bossRandomTurns}t
                            </span>
                        )}
                        {runState.theaterDebuffTurn && (
                            <span
                                title="Máscara Teatral (-ATK Boss)"
                                className="px-1 py-0.5 rounded bg-rose-700/40 border border-rose-400 text-[8px] font-bold text-rose-200"
                            >
                                🎭 -ATK
                            </span>
                        )}
                        {runState.bossForcedMove && (
                            <span
                                title="Jogada do Boss Forçada"
                                className="px-1 py-0.5 rounded bg-amber-700/40 border border-amber-400 text-[8px] font-bold text-amber-200"
                            >
                                ⛓️ {MOVES[runState.bossForcedMove].emoji}
                            </span>
                        )}
                    </div>
                </div>

                <div
                    id="player-status-box"
                    className="min-w-0 overflow-hidden bg-panel/95 border border-cyan-500/40 rounded-2xl p-2 sm:p-3 flex flex-col justify-between gap-1.5 relative"
                >
                    {playerFloats.map(ft => (
                        <span
                            key={ft.id}
                            className={`floating-text left-1/2 top-4 ${ft.colorClasses}`}
                        >
                            {ft.text}
                        </span>
                    ))}

                    <div className="flex items-center justify-end gap-1.5 sm:gap-2 min-w-0">
                        <div className="min-w-0 flex-1 text-right">
                            <div className="font-display font-bold text-[11px] sm:text-sm text-white leading-tight truncate">
                                {c.name}
                            </div>
                            <div
                                id="cmb-player-stats"
                                className="text-[9px] sm:text-[10px] font-bold text-cyan-300 mt-0.5 truncate"
                            >
                                ⚔️{getPlayerAtk(runState)} • 💥{getPlayerCrit(runState)}%
                            </div>
                        </div>
                        <div
                            className={`w-11 h-11 sm:w-14 sm:h-14 shrink-0 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center text-2xl sm:text-3xl shadow-md`}
                        >
                            {c.emoji}
                        </div>
                    </div>

                    <div className="w-full h-4 sm:h-5 bg-slate-950 rounded-full overflow-hidden border border-slate-700 relative">
                        <div
                            id="player-hp-trail"
                            className="hp-trail absolute inset-y-0 left-0 bg-cyan-300/80"
                            style={{ width: `${pPct}%` }}
                        />
                        <div
                            id="player-hp-fill"
                            className="hp-fill absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-600 to-emerald-400"
                            style={{ width: `${pPct}%` }}
                        />
                        <div
                            id="player-hp-text"
                            className="absolute inset-0 flex items-center justify-center text-[9px] sm:text-[10px] font-extrabold text-white drop-shadow"
                        >
                            {runState.playerHp}/{runState.playerMaxHp}
                        </div>
                    </div>

                    <div
                        className="w-full h-3.5 bg-slate-950 rounded-full overflow-hidden border border-slate-700/90 relative"
                        title="Sua Pressão: em 100%, o Boss lê sua próxima jogada com 100% de certeza!"
                    >
                        <div
                            id="player-pressure-fill"
                            className="hp-fill absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-rose-500"
                            style={{ width: `${ppPct}%` }}
                        />
                        <div
                            id="player-pressure-text"
                            className="absolute inset-0 flex items-center justify-center text-[8px] sm:text-[9px] font-extrabold text-white drop-shadow"
                        >
                            {ppPct >= 100
                                ? '⚠️ PRESSÃO 100%!'
                                : `😰 Pressão ${ppPct}%`}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-1 text-[9px] sm:text-[10px] min-w-0">
                        <button
                            type="button"
                            id="cmb-player-relics-btn"
                            onClick={() => setRelicsModalOpen(true)}
                            title="Ver suas relíquias atuais"
                            aria-label="Ver suas relíquias atuais"
                            className="btn-arcade px-1.5 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-amber-500/40 text-amber-300 font-extrabold inline-flex items-center gap-0.5 shrink-0"
                        >
                            <span>✨</span>
                            <span>
                                {runState.relics.length}/{getMaxRelicSize(saveData)}
                            </span>
                        </button>
                        <span
                            id="player-coins-badge"
                            className="relative px-1.5 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-300 font-extrabold shrink-0"
                        >
                            🪙 {runState.coins}
                            {coinFloats.map(ft => (
                                <span
                                    key={ft.id}
                                    className={`floating-text left-1/2 -top-2 ${ft.colorClasses}`}
                                >
                                    {ft.text}
                                </span>
                            ))}
                        </span>
                        <span
                            id="cmb-buff-badges"
                            className="flex flex-wrap justify-end gap-1"
                        >
                            {runState.nullifyActive && (
                                <span
                                    title={
                                        runState.reflectActive
                                            ? 'Bloqueia e reflete próximo dano'
                                            : 'Anula próximo dano'
                                    }
                                    className="px-1 py-0.5 rounded bg-sky-500/25 text-sky-200 font-bold"
                                >
                                    {runState.reflectActive ? '🛡️↩️' : '🛡️'}
                                </span>
                            )}
                            {runState.powerFlameMult > 0 && (
                                <span
                                    title="Chama do Poder"
                                    className="px-1 py-0.5 rounded bg-rose-500/25 text-rose-200 font-bold"
                                >
                                    🔥{runState.powerFlameMult}x
                                </span>
                            )}
                            {runState.loadedDiceActive && (
                                <span
                                    title="Dado Viciado (100% Crít)"
                                    className="px-1 py-0.5 rounded bg-orange-500/25 text-orange-200 font-bold"
                                >
                                    🎲100%
                                </span>
                            )}
                            {runState.vampireFangMult > 0 && (
                                <span
                                    title="Presa Vampírica"
                                    className="px-1 py-0.5 rounded bg-rose-600/30 text-rose-200 font-bold"
                                >
                                    🦇{Math.round(runState.vampireFangMult * 100)}%
                                </span>
                            )}
                            {runState.goldenDrawTurns > 0 && (
                                <span
                                    title="Empate = Vitória"
                                    className="px-1 py-0.5 rounded bg-yellow-500/25 text-yellow-200 font-bold"
                                >
                                    ⚖️{runState.goldenDrawTurns}t
                                </span>
                            )}
                            {runState.safeBetMult > 0 && (
                                <span
                                    title="Aposta Segura"
                                    className="px-1 py-0.5 rounded bg-amber-500/25 text-amber-200 font-bold"
                                >
                                    🎰{runState.safeBetMult}x
                                </span>
                            )}
                            {runState.doubleBetActive && (
                                <span
                                    title="Saque Sombrio (2x aposta)"
                                    className="px-1 py-0.5 rounded bg-amber-600/30 text-amber-200 font-bold"
                                >
                                    💰2x
                                </span>
                            )}
                            {runState.stunBellActive && (
                                <span
                                    title="Sino Atordoante ativo"
                                    className="px-1 py-0.5 rounded bg-amber-500/25 text-amber-200 font-bold"
                                >
                                    🔔
                                </span>
                            )}
                            {runState.wildJokerActive && (
                                <span
                                    title="Coringa Supremo"
                                    className="px-1 py-0.5 rounded bg-fuchsia-500/25 text-fuchsia-200 font-bold"
                                >
                                    🃏{runState.wildJokerCrit ? '💥' : ''}
                                </span>
                            )}
                            {runState.tempAtkBonus > 0 && (
                                <span
                                    title="ATK bônus na luta"
                                    className="px-1 py-0.5 rounded bg-amber-500/25 text-amber-200 font-bold"
                                >
                                    +{runState.tempAtkBonus}⚔️
                                </span>
                            )}
                        </span>
                    </div>

                    {runState.playerSpeech && (
                        <div
                            id="cmb-player-bubble"
                            className="speech-bubble-player px-2 py-1 animate-pop-in"
                        >
                            <p
                                id="cmb-player-speech"
                                className="text-[10px] italic text-cyan-100 leading-snug text-right break-words"
                            >
                                &ldquo;{runState.playerSpeech}&rdquo;
                            </p>
                        </div>
                    )}

                    <div className="flex flex-col gap-1.5 mt-1">
                        <div className="flex items-stretch rounded-xl overflow-hidden bg-gradient-to-r from-purple-600 to-indigo-600 shadow-lg border border-purple-400/40">
                            <button
                                id="cmb-skill-btn"
                                type="button"
                                onClick={useCharacterSkill}
                                disabled={
                                    runState.skillUsesLeft <= 0 || runState.isAnimating
                                }
                                className="btn-arcade flex-1 py-2.5 px-2.5 text-white text-[11px] sm:text-xs font-extrabold truncate flex items-center justify-center gap-1.5"
                            >
                                <span>{c.skillIcon}</span>
                                <span className="truncate">
                                    Especial ({runState.skillUsesLeft})
                                </span>
                            </button>
                            <button
                                id="cmb-skill-help-btn"
                                type="button"
                                onClick={() => setSkillInfoModalOpen(true)}
                                title={`Descrição: ${c.skillName}`}
                                aria-label="Ver descrição da Habilidade Especial"
                                className="w-8 sm:w-9 shrink-0 bg-indigo-950/60 hover:bg-indigo-900/80 border-l border-purple-300/30 flex items-center justify-center transition"
                            >
                                <span className="w-5 h-5 rounded-full bg-white/15 border border-purple-200/70 text-[11px] font-black text-purple-100 flex items-center justify-center leading-none">
                                    ?
                                </span>
                            </button>
                        </div>
                        <button
                            type="button"
                            onClick={() => setTalkModalOpen(true)}
                            disabled={runState.isAnimating}
                            className="btn-arcade w-full py-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-cyan-200 text-[10px] sm:text-xs font-bold truncate"
                        >
                            💬 Falar
                        </button>
                    </div>
                </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-2.5 sm:p-3.5 flex flex-col items-center gap-1.5 overflow-hidden">
                {runState.drawStreak > 0 && (
                    <div
                        id="cmb-draw-power"
                        className="w-full text-center px-2.5 py-1 rounded-xl bg-amber-950/80 border border-amber-400/60 text-amber-200 text-[11px] sm:text-xs font-extrabold"
                    >
                        ⚡ Poder Acumulado de Empate: {drawMult.toFixed(1)}x no
                        próximo golpe vencedor! ({runState.drawStreak} empate(s)
                        seguido(s))
                    </div>
                )}

                {runState.playerPressure >= 100 && (
                    <div
                        id="cmb-player-pressure-alert"
                        className="w-full text-center px-2.5 py-1.5 rounded-xl bg-rose-950/90 border-2 border-rose-500/80 text-rose-200 text-xs font-extrabold glow-crimson"
                    >
                        ⚠️ SUA PRESSÃO ESTÁ EM 100%! O Boss vai ler e contra-atacar
                        sua próxima jogada!
                    </div>
                )}

                {runState.foresightHint && (
                    <div
                        id="cmb-foresight"
                        className={`w-full text-center px-2.5 py-1.5 rounded-xl text-xs font-bold ${
                            runState.exactReveal
                                ? 'bg-amber-950/90 border-2 border-amber-400/80 text-amber-200 glow-gold'
                                : 'bg-cyan-950/85 border border-cyan-400/50 text-cyan-200'
                        }`}
                    >
                        {runState.foresightHint}
                    </div>
                )}

                <div
                    id="clash-stage"
                    className="w-full min-h-[112px] flex flex-col items-center justify-center relative"
                >
                    <ClashStage clash={runState.lastClash} />
                </div>

                <div className="w-full flex items-center gap-2 pt-1.5 border-t border-slate-800/80">
                    <div className="flex-1 min-w-0 flex items-center justify-center overflow-hidden">
                        <div className="inline-flex items-center gap-1.5 max-w-full min-w-0">
                            <span className="text-[10px] text-slate-500 shrink-0 whitespace-nowrap">
                                Histórico:
                            </span>
                            <div
                                ref={historyRef}
                                id="cmb-history"
                                className="flex items-center gap-1 min-w-0 overflow-x-auto no-scrollbar"
                            >
                                {runState.battleLog.length === 0 ? (
                                    <span className="text-[10px] text-slate-500 shrink-0">
                                        —
                                    </span>
                                ) : (
                                    runState.battleLog.map(item => {
                                        if (item.kind === 'move') {
                                            const bc =
                                                item.res === 'win'
                                                    ? 'border-emerald-500/50 bg-emerald-950/50'
                                                    : item.res === 'lose'
                                                      ? 'border-rose-500/50 bg-rose-950/50'
                                                      : 'border-slate-600 bg-slate-800/60';
                                            return (
                                                <span
                                                    key={item.id}
                                                    title={`T${item.turn}: ${item.summary}`}
                                                    className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border text-[11px] shrink-0 ${bc}`}
                                                >
                                                    {getActionEmoji(item.b)}
                                                    {getActionEmoji(item.p)}
                                                </span>
                                            );
                                        }
                                        const style =
                                            item.kind === 'card'
                                                ? 'border-purple-500/60 bg-purple-950/60 text-purple-200'
                                                : item.kind === 'player_skill'
                                                  ? 'border-cyan-400/60 bg-cyan-950/60 text-cyan-200'
                                                  : 'border-rose-500/70 bg-rose-950/60 text-rose-200';
                                        return (
                                            <span
                                                key={item.id}
                                                title={`T${item.turn}: ${item.title} — ${item.detail}`}
                                                className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded border text-[11px] shrink-0 ${style}`}
                                            >
                                                {item.icon}
                                            </span>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                    <button
                        type="button"
                        id="cmb-history-modal-btn"
                        onClick={() => setBattleHistoryModalOpen(true)}
                        title="Ver histórico completo da batalha"
                        aria-label="Ver histórico completo da batalha"
                        className="btn-arcade shrink-0 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-[11px] font-bold flex items-center justify-center"
                    >
                        <span>📜</span>
                    </button>
                </div>
            </div>

            <div className="bg-panel/95 border border-slate-800 rounded-2xl p-2.5 sm:p-3.5 flex flex-col gap-2">
                <div className="flex flex-col gap-1 bg-slate-900/80 border border-slate-800 rounded-xl px-2.5 sm:px-3 py-1.5">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                            <span className="text-[11px] sm:text-xs font-bold text-amber-300 whitespace-nowrap">
                                🎰 Aposta:
                            </span>
                            <button
                                type="button"
                                onClick={() => adjustBet(-1)}
                                disabled={
                                    runState.isAnimating || runState.bet <= minBet
                                }
                                className="btn-arcade w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-black text-sm shrink-0"
                            >
                                −
                            </button>
                            <span
                                id="cmb-bet-val"
                                className="text-xs sm:text-sm font-extrabold text-amber-200 min-w-[38px] sm:min-w-[44px] text-center whitespace-nowrap"
                            >
                                🪙 {runState.bet}
                            </span>
                            <button
                                type="button"
                                onClick={() => adjustBet(1)}
                                disabled={
                                    runState.isAnimating || runState.bet >= maxBet
                                }
                                className="btn-arcade w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-black text-sm shrink-0"
                            >
                                +
                            </button>
                        </div>
                        <button
                            type="button"
                            id="cmb-effects-btn"
                            onClick={() => setActiveEffectsModalOpen(true)}
                            title="Ver efeitos ativados no combate"
                            className={`btn-arcade shrink-0 px-2 sm:px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 whitespace-nowrap ${
                                hasEnemyStatus
                                    ? 'bg-rose-950/60 hover:bg-rose-900/60 border-rose-500/60 text-rose-200'
                                    : 'bg-slate-800 hover:bg-slate-700 border-indigo-400/50 text-indigo-200'
                            }`}
                        >
                            <span>⚡</span>
                            <span>Efeitos</span>
                            <span
                                className={`px-1.5 py-0.5 rounded-full text-[9px] font-black leading-none ${
                                    hasEnemyStatus
                                        ? 'bg-rose-500/30 text-rose-100'
                                        : 'bg-indigo-500/30 text-indigo-100'
                                }`}
                            >
                                {activeEffects.length}
                            </span>
                        </button>
                    </div>
                    {betNote && (
                        <span
                            id="cmb-bet-note"
                            className="text-[10px] text-rose-300 font-semibold text-left"
                        >
                            {betNote}
                        </span>
                    )}
                </div>

                <div id="cmb-action-row" className="flex flex-col gap-2">
                    <div className="grid grid-cols-3 gap-2">
                        {MOVE_LIST.map(mKey => {
                            const effKey = runState.petrifiedHand ? 'rock' : mKey;
                            const m = MOVES[effKey];
                            const left = runState.playerPieces[effKey];
                            const maxCap = pMax[effKey];
                            const isCursed =
                                !runState.petrifiedHand &&
                                runState.cursedMove === mKey;
                            const isEmpty = left <= 0;
                            const style =
                                effKey === 'rock'
                                    ? 'from-amber-600/30 to-amber-900/40 border-amber-500/60 hover:border-amber-300'
                                    : effKey === 'paper'
                                      ? 'from-cyan-600/30 to-cyan-900/40 border-cyan-500/60 hover:border-cyan-300'
                                      : 'from-rose-600/30 to-rose-900/40 border-rose-500/60 hover:border-rose-300';
                            const countCls = isEmpty
                                ? 'bg-rose-950/90 text-rose-300 border-rose-500/70'
                                : 'bg-slate-950/90 text-amber-200 border-slate-600';

                            return (
                                <button
                                    key={mKey}
                                    type="button"
                                    onClick={() => handlePlayerMove(mKey)}
                                    disabled={
                                        runState.isAnimating || isCursed || isEmpty
                                    }
                                    className={`btn-arcade relative py-3 px-1.5 rounded-2xl bg-gradient-to-b ${style} border-2 ${isCursed ? 'cursed-btn' : ''} flex flex-col items-center justify-center gap-0.5 shadow-lg`}
                                >
                                    <span
                                        className={`absolute top-1 right-1 text-[9px] font-black px-1.5 py-0.5 rounded-full border ${countCls}`}
                                    >
                                        {left}/{maxCap}
                                    </span>
                                    <span className="text-2xl sm:text-3xl mt-1">
                                        {isCursed ? '🔒' : m.emoji}
                                    </span>
                                    <span className="font-extrabold text-[11px] sm:text-xs text-white">
                                        {isCursed
                                            ? 'Selado'
                                            : isEmpty
                                              ? 'Sem peça'
                                              : m.name}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={handlePlayerSkip}
                            disabled={runState.isAnimating}
                            className="btn-arcade relative py-2.5 px-2.5 rounded-2xl bg-gradient-to-r from-amber-700/40 to-orange-900/45 border-2 border-amber-500/60 hover:border-amber-300 flex items-center justify-center gap-2 shadow-lg"
                        >
                            <span className="text-xl sm:text-2xl">⏭️</span>
                            <div className="text-left leading-tight">
                                <div className="font-extrabold text-[11px] sm:text-xs text-amber-200">
                                    Pular Rodada
                                </div>
                                <div className="text-[9px] sm:text-[10px] text-amber-300/80 font-semibold">
                                    +{skipRegen} de cada • sofre dano
                                </div>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => setDeckModalOpen(true)}
                            disabled={runState.isAnimating}
                            className="btn-arcade relative py-2.5 px-2.5 rounded-2xl bg-gradient-to-r from-purple-600/35 to-indigo-900/45 border-2 border-purple-500/60 hover:border-purple-300 flex items-center justify-center gap-2 shadow-lg"
                        >
                            <span className="absolute -top-2 -right-1 bg-purple-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full shadow">
                                {runState.cards.length}/{getMaxDeckSize(saveData)}
                            </span>
                            <span className="text-xl sm:text-2xl">🃏</span>
                            <div className="text-left leading-tight">
                                <div className="font-extrabold text-[11px] sm:text-xs text-purple-200">
                                    Baralho Mágico
                                </div>
                                <div className="text-[9px] sm:text-[10px] text-purple-300/80 font-semibold">
                                    Usar carta
                                </div>
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

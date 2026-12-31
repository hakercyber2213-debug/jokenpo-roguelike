'use client';

import AudioButton from '@/components/AudioButton';
import { CARD_DEFS } from '@/data/cards';
import { CHARACTERS } from '@/data/characters';
import { RARITY_STYLES } from '@/data/moves';
import { UPGRADE_DEFS, getUpgradeCost } from '@/data/upgrades';
import {
    getBaseMaxPieces,
    getMaxDeckSize,
    getMaxRelicSize
} from '@/state/save-utils';
import { createNewRun } from '@/systems/combat-system';
import {
    buyStarterCard,
    buyUpgrade,
    goToScreen,
    refundStarterCard
} from '@/systems/progression-system';
import { SaveData } from '@/types/game';

interface ShopScreenProps {
    saveData: SaveData;
    audioOpen: boolean;
}

export function PermanentShop({ saveData, audioOpen }: ShopScreenProps) {
    return (
        <div className="w-full max-w-2xl mx-auto animate-fade-in py-2">
            <div className="flex items-center justify-between mb-4">
                <button
                    type="button"
                    onClick={() => goToScreen('menu')}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs sm:text-sm font-bold text-slate-200 border border-slate-700"
                >
                    ← Voltar
                </button>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-panel border border-purple-500/40 px-3 py-1.5 rounded-xl">
                        <span>💎</span>
                        <span className="font-bold text-purple-300 text-sm">
                            {saveData.fragments}
                        </span>
                    </div>
                    <AudioButton muted={saveData.muted} audioOpen={audioOpen} />
                </div>
            </div>

            <div className="mb-4">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    💎 Melhorias Permanentes
                </h2>
                <p className="text-xs sm:text-sm text-slate-400">
                    Invista Fragmentos da Torre para fortalecer permanentemente todas as suas runs.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-6">
                {UPGRADE_DEFS.map(u => {
                    const lvl = saveData.upgrades[u.id];
                    const isMax = lvl >= u.maxLevel;
                    const cost = getUpgradeCost(u, lvl);
                    const canBuy = !isMax && saveData.fragments >= cost;
                    return (
                        <div
                            key={u.id}
                            className="bg-panel/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-lg"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-2 mb-1.5">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-xl">
                                            {u.icon}
                                        </div>
                                        <div>
                                            <div className="font-bold text-sm text-white">
                                                {u.name}
                                            </div>
                                            <div className="text-[11px] text-purple-300">
                                                {u.subtitle}
                                            </div>
                                        </div>
                                    </div>
                                    <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 border border-slate-700">
                                        Nv. {lvl}/{u.maxLevel}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-400 mb-2 leading-relaxed">
                                    {u.desc}
                                </p>
                                <div className="text-xs bg-slate-900/80 rounded-xl px-2.5 py-1.5 border border-slate-800 flex items-center justify-between">
                                    <span className="text-slate-400">
                                        Atual:{' '}
                                        <strong className="text-emerald-400">
                                            {u.getEffectText(lvl)}
                                        </strong>
                                    </span>
                                    {!isMax && (
                                        <span className="text-slate-400">
                                            Próx:{' '}
                                            <strong className="text-cyan-300">
                                                {u.getNextText(lvl)}
                                            </strong>
                                        </span>
                                    )}
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => buyUpgrade(u.id)}
                                disabled={!canBuy}
                                className={`btn-arcade w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 ${
                                    isMax
                                        ? 'bg-emerald-900/40 text-emerald-300 border border-emerald-500/30'
                                        : canBuy
                                          ? 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-md'
                                          : 'bg-slate-800 text-slate-400'
                                }`}
                            >
                                {isMax ? '✓ Nível Máximo' : `💎 Melhorar (${cost})`}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export function StarterCardShop({ saveData, audioOpen }: ShopScreenProps) {
    return (
        <div className="w-full max-w-3xl mx-auto animate-fade-in py-2">
            <div className="flex items-center justify-between mb-4">
                <button
                    type="button"
                    onClick={() => goToScreen('menu')}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs sm:text-sm font-bold text-slate-200 border border-slate-700"
                >
                    ← Voltar
                </button>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-panel border border-purple-500/40 px-3 py-1.5 rounded-xl">
                        <span>💎</span>
                        <span className="font-bold text-purple-300 text-sm">
                            {saveData.fragments}
                        </span>
                    </div>
                    <AudioButton muted={saveData.muted} audioOpen={audioOpen} />
                </div>
            </div>

            <div className="bg-panel/90 border border-cyan-500/30 rounded-2xl p-4 mb-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-cyan-300">
                        🃏 Loja de Cartas Iniciais
                    </h2>
                    <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-200 border border-cyan-400/40">
                        Equipada(s): {saveData.starterCards.length}/3
                    </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                    Encontre cartas no Mercador ou em Baús durante suas runs para descobri-las aqui. Você pode começar cada run com até{' '}
                    <strong className="text-white">3 cartas iniciais</strong> e reembolsá-las quando quiser!
                </p>
                <div className="text-[11px] text-slate-400 mt-1.5">
                    Descobertas:{' '}
                    <strong className="text-amber-300">
                        {saveData.discoveredCards.length}/{CARD_DEFS.length}
                    </strong>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pb-6">
                {CARD_DEFS.map(def => {
                    const discovered = saveData.discoveredCards.includes(def.id);
                    const equipped = saveData.starterCards.includes(def.id);
                    const rStyle = (
                        RARITY_STYLES[def.rarity] || RARITY_STYLES.Comum
                    ).badge;

                    if (!discovered) {
                        return (
                            <div
                                key={def.id}
                                className="bg-slate-900/60 border border-slate-800 rounded-2xl p-3.5 flex flex-col justify-between gap-2 opacity-65"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-2xl grayscale">❓</span>
                                    <span
                                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${rStyle}`}
                                    >
                                        {def.rarity}
                                    </span>
                                </div>
                                <div>
                                    <div className="font-bold text-sm text-slate-400">
                                        Carta Desconhecida
                                    </div>
                                    <p className="text-[11px] text-slate-500 mt-0.5">
                                        Encontre esta carta em uma run para desbloqueá-la na loja inicial.
                                    </p>
                                </div>
                                <div className="py-1.5 text-center rounded-xl bg-slate-950/70 text-[11px] font-bold text-slate-500">
                                    🔒 Bloqueada
                                </div>
                            </div>
                        );
                    }

                    const canBuy =
                        !equipped &&
                        saveData.starterCards.length < 3 &&
                        saveData.fragments >= def.fragPrice;

                    return (
                        <div
                            key={def.id}
                            className={`rounded-2xl border ${def.color} ${equipped ? 'ring-2 ring-emerald-400' : ''} p-3.5 flex flex-col justify-between gap-2.5`}
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-1">
                                    <span className="text-2xl">{def.icon}</span>
                                    <span
                                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${rStyle}`}
                                    >
                                        {def.rarity}
                                    </span>
                                </div>
                                <div className="font-bold text-sm text-white">
                                    {def.name}
                                </div>
                                <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                                    {def.desc}
                                </p>
                            </div>
                            {equipped ? (
                                <button
                                    type="button"
                                    onClick={() => refundStarterCard(def.id)}
                                    className="btn-arcade w-full py-2 rounded-xl bg-emerald-600/30 hover:bg-rose-600/40 border border-emerald-400/60 text-emerald-200 text-xs font-extrabold"
                                >
                                    ✓ Equipada (Reembolsar +{def.fragPrice} 💎)
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => buyStarterCard(def.id)}
                                    disabled={!canBuy}
                                    className={`btn-arcade w-full py-2 rounded-xl text-xs font-extrabold ${
                                        canBuy
                                            ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-slate-950 shadow'
                                            : 'bg-slate-800 text-slate-400'
                                    }`}
                                >
                                    💎 Equipar ({def.fragPrice})
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export function CharacterSelect({ saveData, audioOpen }: ShopScreenProps) {
    return (
        <div className="w-full max-w-2xl mx-auto animate-fade-in py-2">
            <div className="flex items-center justify-between mb-4">
                <button
                    type="button"
                    onClick={() => goToScreen('menu')}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs sm:text-sm font-bold text-slate-200 border border-slate-700"
                >
                    ← Voltar
                </button>
                <AudioButton muted={saveData.muted} audioOpen={audioOpen} />
            </div>

            <div className="text-center mb-4">
                <h2 className="font-display text-2xl sm:text-3xl font-black text-white">
                    Escolha seu Herói
                </h2>
                <p className="text-xs text-slate-400">
                    Peças por luta: {getBaseMaxPieces(saveData)} de cada • Cartas iniciais:{' '}
                    {saveData.starterCards.length}/3 • Baralho: {getMaxDeckSize(saveData)} •
                    Relíquias: {getMaxRelicSize(saveData)}
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4">
                {CHARACTERS.map(c => {
                    const hp = c.hp + saveData.upgrades.vitality * 15;
                    const atk = c.atk + saveData.upgrades.strength * 3;
                    const crit = c.crit + saveData.upgrades.crit * 5;
                    const coins = c.coins + saveData.upgrades.wallet * 8;
                    return (
                        <div
                            key={c.id}
                            className="bg-panel/95 border border-slate-800 hover:border-purple-500/60 rounded-3xl p-4 flex flex-col justify-between gap-3 shadow-xl transition"
                        >
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <div
                                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${c.color} flex items-center justify-center text-2xl shadow-lg shrink-0`}
                                    >
                                        {c.emoji}
                                    </div>
                                    <div>
                                        <div className="font-display font-bold text-lg text-white leading-tight">
                                            {c.name}
                                        </div>
                                        <div className={`text-xs font-semibold ${c.accent}`}>
                                            {c.role}
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-4 gap-1.5 bg-slate-900/80 rounded-xl p-2 border border-slate-800 text-center text-xs mb-2.5">
                                    <div>
                                        <div className="text-[10px] text-slate-400">HP</div>
                                        <div className="font-bold text-emerald-400">{hp}</div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] text-slate-400">ATK</div>
                                        <div className="font-bold text-rose-400">{atk}</div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] text-slate-400">CRÍT</div>
                                        <div className="font-bold text-amber-300">{crit}%</div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] text-slate-400">🪙</div>
                                        <div className="font-bold text-yellow-300">{coins}</div>
                                    </div>
                                </div>
                                <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-2.5">
                                    <div className="text-[11px] font-bold text-purple-300 mb-0.5">
                                        {c.skillIcon} Especial: {c.skillName}
                                    </div>
                                    <p className="text-[11px] text-slate-300 leading-snug">
                                        {c.skillDesc}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => createNewRun(c.id)}
                                className={`btn-arcade w-full py-2.5 rounded-xl bg-gradient-to-r ${c.color} text-white font-extrabold text-sm shadow-lg`}
                            >
                                ⚔️ Iniciar com {c.name}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

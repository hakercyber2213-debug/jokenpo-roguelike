'use client';

import AudioButton from '@/components/AudioButton';
import { MERCHANT_SVG } from '@/data/avatars';
import { RARITY_STYLES } from '@/data/moves';
import { getMaxDeckSize, getMaxRelicSize } from '@/state/save-utils';
import {
    advanceToNextFloor,
    buyMerchantCard,
    buyMerchantHeal,
    buyMerchantRelic,
    calculateRewards,
    chooseChestReward,
    continueEndlessMode,
    goToScreen,
    openBossChest,
    openMerchant,
    payDebtAtMerchant,
    rerollMerchant
} from '@/systems/progression-system';
import {
    setBlacksmithModalOpen,
    setDeckModalOpen,
    setRelicsModalOpen
} from '@/systems/store';
import { RunState, SaveData } from '@/types/game';

interface PostCombatProps {
    runState: RunState;
    saveData: SaveData;
    audioOpen: boolean;
}

export function ChestScreen({ runState }: { runState: RunState }) {
    const ch = runState.chest;
    if (!ch) return null;

    if (!ch.opened) {
        return (
            <div className="w-full max-w-md mx-auto animate-fade-in py-6 text-center">
                <div className="bg-panel/95 border border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl glow-gold">
                    <div className="text-xs uppercase tracking-widest text-amber-400 font-bold mb-1">
                        Boss Derrotado!
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-black text-white mb-2">
                        Tesouro do Andar {runState.floor}
                    </h2>
                    <p className="text-xs text-slate-300 mb-6">
                        Um baú antigo brilha entre os destroços do Boss. Toque para abrir!
                    </p>

                    <button
                        type="button"
                        onClick={openBossChest}
                        className="btn-arcade mx-auto mb-5 w-36 h-36 rounded-3xl bg-gradient-to-b from-amber-500/25 to-orange-900/40 border-2 border-amber-400 flex flex-col items-center justify-center shadow-2xl animate-chest"
                    >
                        <span className="text-6xl">🧰</span>
                        <span className="text-xs font-extrabold text-amber-200 mt-1">
                            ABRIR BAÚ
                        </span>
                    </button>

                    <div className="text-xs font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 py-2 px-3 rounded-xl inline-block">
                        Garante +{ch.guaranteedCoins} 🪙 Moedas
                    </div>
                </div>
            </div>
        );
    }

    if (!ch.pickedReward) {
        return (
            <div className="w-full max-w-lg mx-auto animate-fade-in py-4">
                <div className="bg-panel/95 border border-amber-500/40 rounded-3xl p-5 sm:p-6 shadow-2xl glow-gold text-center">
                    <div className="text-xs uppercase tracking-widest text-emerald-400 font-bold mb-1">
                        Baú Aberto!
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-black text-amber-300 mb-1">
                        Escolha 1 Recompensa
                    </h2>
                    <p className="text-xs text-slate-300 mb-4">
                        Você já recebeu{' '}
                        <strong className="text-amber-300">
                            +{ch.guaranteedCoins} Moedas
                        </strong>{' '}
                        garantidas.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left mb-2">
                        <button
                            type="button"
                            onClick={() => chooseChestReward('coins')}
                            className="btn-arcade p-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-amber-500/40 flex items-center gap-3"
                        >
                            <span className="text-3xl shrink-0">🪙</span>
                            <div>
                                <div className="font-bold text-sm text-amber-300">
                                    +{ch.extraCoins} Moedas
                                </div>
                                <div className="text-[11px] text-slate-400">
                                    Moedas extras para compras na loja
                                </div>
                            </div>
                        </button>
                        <button
                            type="button"
                            onClick={() => chooseChestReward('fragments')}
                            className="btn-arcade p-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-purple-500/40 flex items-center gap-3"
                        >
                            <span className="text-3xl shrink-0">💎</span>
                            <div>
                                <div className="font-bold text-sm text-purple-300">
                                    +{ch.extraFrag} Fragmentos
                                </div>
                                <div className="text-[11px] text-slate-400">
                                    Para melhorias permanentes
                                </div>
                            </div>
                        </button>
                        <button
                            type="button"
                            onClick={() => chooseChestReward('card')}
                            className="btn-arcade p-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-cyan-500/40 flex items-center gap-3"
                        >
                            <span className="text-3xl shrink-0">🃏</span>
                            <div>
                                <div className="font-bold text-sm text-cyan-300">
                                    Nova Carta Mágica
                                </div>
                                <div className="text-[11px] text-slate-400">
                                    Carta aleatória para seu baralho
                                </div>
                            </div>
                        </button>
                        <button
                            type="button"
                            onClick={() => chooseChestReward('relic')}
                            className="btn-arcade p-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-emerald-500/40 flex items-center gap-3"
                        >
                            <span className="text-3xl shrink-0">✨</span>
                            <div>
                                <div className="font-bold text-sm text-emerald-300">
                                    Nova Relíquia
                                </div>
                                <div className="text-[11px] text-slate-400">
                                    Poder passivo para sua run
                                </div>
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-md mx-auto animate-fade-in py-6 text-center">
            <div className="bg-panel/95 border border-emerald-500/40 rounded-3xl p-6 shadow-2xl glow-cyan">
                <div className="text-4xl mb-2">{ch.pickedReward.icon}</div>
                <div className="text-xs uppercase tracking-widest text-emerald-400 font-bold mb-1">
                    Recompensa Escolhida
                </div>
                <h2 className="font-display text-xl font-bold text-white mb-1">
                    {ch.pickedReward.title}
                </h2>
                <p className="text-xs text-slate-300 mb-6 leading-relaxed">
                    {ch.pickedReward.desc}
                </p>
                <button
                    type="button"
                    onClick={openMerchant}
                    className="btn-arcade w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 font-black text-sm shadow-xl"
                >
                    Avançar para o Mercador →
                </button>
            </div>
        </div>
    );
}

export function MerchantScreen({
    runState,
    saveData,
    audioOpen
}: PostCombatProps) {
    const m = runState.merchant;
    if (!m) return null;

    const canHeal =
        !m.healUsed &&
        runState.coins >= m.healCost &&
        runState.playerHp < runState.playerMaxHp;
    const canReroll = runState.coins >= m.rerollCost;

    return (
        <div className="w-full max-w-2xl mx-auto animate-fade-in py-2">
            <div className="flex items-center justify-between gap-2 bg-panel/95 border border-slate-800 rounded-2xl px-3 py-2 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-slate-300">
                        HP:{' '}
                        <strong className="text-emerald-400">
                            {runState.playerHp}/{runState.playerMaxHp}
                        </strong>
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-extrabold">
                        🪙 {runState.coins}
                    </span>
                    {runState.debt > 0 && (
                        <span className="px-2 py-0.5 rounded-lg bg-rose-600/25 text-rose-300 text-xs font-bold">
                            Dívida: {runState.debt}
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => setRelicsModalOpen(true)}
                        className="px-2 py-1 rounded-xl bg-slate-800 text-amber-300 text-xs font-bold border border-amber-500/30"
                    >
                        ✨ {runState.relics.length}/{getMaxRelicSize(saveData)}
                    </button>
                    <button
                        type="button"
                        onClick={() => setDeckModalOpen(true)}
                        className="px-2 py-1 rounded-xl bg-slate-800 text-purple-300 text-xs font-bold border border-purple-500/30"
                    >
                        🃏 {runState.cards.length}/{getMaxDeckSize(saveData)}
                    </button>
                    <AudioButton muted={saveData.muted} audioOpen={audioOpen} />
                </div>
            </div>

            <div className="bg-panel/90 border border-amber-500/35 rounded-3xl p-4 sm:p-5 shadow-2xl glow-gold mb-3.5">
                <div className="flex items-center gap-3 mb-2">
                    <div
                        className="w-12 h-12 shrink-0 bg-slate-900 p-1 rounded-2xl border border-amber-500/40"
                        dangerouslySetInnerHTML={{ __html: MERCHANT_SVG }}
                    />
                    <div className="min-w-0">
                        <div className="text-[10px] uppercase font-bold text-amber-400">
                            Andar {runState.floor} Concluído
                        </div>
                        <h2 className="font-display font-black text-lg sm:text-xl text-white">
                            Bazar do Mercador
                        </h2>
                    </div>
                </div>
                <p className="text-xs italic text-amber-200/90 bg-slate-900/70 border border-slate-800 p-2.5 rounded-xl mb-3">
                    &ldquo;{m.quote}&rdquo;
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                        type="button"
                        onClick={buyMerchantHeal}
                        disabled={!canHeal}
                        className={`btn-arcade p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
                            m.healUsed
                                ? 'bg-slate-800 text-slate-500'
                                : canHeal
                                  ? 'bg-emerald-900/60 border border-emerald-500/50 text-emerald-200'
                                  : 'bg-slate-800 text-slate-400'
                        }`}
                    >
                        <span>💖</span>
                        <span>
                            {m.healUsed ? 'Curado' : `Curar 35% (${m.healCost} 🪙)`}
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setBlacksmithModalOpen(true)}
                        className="btn-arcade p-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 flex items-center justify-center gap-1.5 shadow glow-forge"
                    >
                        <span>🔨</span>
                        <span>Ferreiro (+1)</span>
                    </button>

                    <button
                        type="button"
                        onClick={rerollMerchant}
                        disabled={!canReroll}
                        className={`btn-arcade p-2.5 rounded-xl text-xs font-bold col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 ${
                            canReroll
                                ? 'bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200'
                                : 'bg-slate-800 text-slate-500'
                        }`}
                    >
                        <span>🔄</span>
                        <span>Trocar ({m.rerollCost} 🪙)</span>
                    </button>
                </div>

                {runState.debt > 0 && (
                    <div className="mt-2.5 flex items-center justify-between p-2.5 rounded-xl bg-rose-950/40 border border-rose-500/40">
                        <span className="text-xs text-rose-300 font-bold">
                            Dívida de Jogo: {runState.debt} 🪙
                        </span>
                        <button
                            type="button"
                            onClick={payDebtAtMerchant}
                            disabled={runState.coins <= 0}
                            className="btn-arcade px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
                        >
                            Pagar Dívida
                        </button>
                    </div>
                )}
            </div>

            <div className="mb-3.5">
                <div className="flex items-center justify-between mb-1.5">
                    <h3 className="font-display font-bold text-xs sm:text-sm text-cyan-300 flex items-center gap-1.5">
                        🃏 Cartas Mágicas
                    </h3>
                    <span className="text-[10px] sm:text-[11px] text-slate-400">
                        Espaço: {runState.cards.length}/{getMaxDeckSize(saveData)}
                    </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {m.cardItems.map((item, i) => {
                        const rStyle = (
                            RARITY_STYLES[item.rarity] || RARITY_STYLES.Comum
                        ).badge;
                        const can = !item.sold && runState.coins >= item.finalPrice;
                        return (
                            <div
                                key={`${item.id}-${i}`}
                                className={`rounded-2xl border ${item.color} ${item.sold ? 'opacity-40 bg-slate-950/60' : 'bg-slate-900/80'} p-3 flex flex-col justify-between gap-2`}
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-2xl">{item.icon}</span>
                                        <span
                                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${rStyle}`}
                                        >
                                            {item.rarity}
                                        </span>
                                    </div>
                                    <div className="font-bold text-sm text-white">
                                        {item.name}
                                    </div>
                                    <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                                        {item.desc}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => buyMerchantCard(i)}
                                    disabled={!can}
                                    className={`btn-arcade w-full py-2 rounded-xl font-extrabold text-xs ${
                                        item.sold
                                            ? 'bg-slate-800 text-slate-500'
                                            : can
                                              ? 'bg-cyan-500 text-slate-950 shadow'
                                              : 'bg-slate-800 text-slate-400'
                                    }`}
                                >
                                    {item.sold
                                        ? '✓ Comprada'
                                        : `🪙 Comprar (${item.finalPrice})`}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="mb-4">
                <div className="flex items-center justify-between mb-1.5">
                    <h3 className="font-display font-bold text-xs sm:text-sm text-amber-300 flex items-center gap-1.5">
                        ✨ Relíquias da Torre
                    </h3>
                    <span className="text-[10px] sm:text-[11px] text-slate-400">
                        Espaço: {runState.relics.length}/{getMaxRelicSize(saveData)}
                    </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {m.relicItems.map((item, i) => {
                        const can = !item.sold && runState.coins >= item.finalPrice;
                        return (
                            <div
                                key={`${item.id}-${i}`}
                                className={`rounded-2xl border ${item.sold ? 'opacity-40 bg-slate-950/60 border-slate-800' : 'border-amber-500/40 bg-slate-900/80'} p-3 flex flex-col justify-between gap-2`}
                            >
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-2xl">{item.icon}</span>
                                        <div className="font-bold text-sm text-white">
                                            {item.name}
                                        </div>
                                    </div>
                                    <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                                        {item.desc}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => buyMerchantRelic(i)}
                                    disabled={!can}
                                    className={`btn-arcade w-full py-2 rounded-xl font-extrabold text-xs ${
                                        item.sold
                                            ? 'bg-slate-800 text-slate-500'
                                            : can
                                              ? 'bg-amber-500 text-slate-950 shadow'
                                              : 'bg-slate-800 text-slate-400'
                                    }`}
                                >
                                    {item.sold
                                        ? '✓ Comprada'
                                        : `🪙 Comprar (${item.finalPrice})`}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            <button
                type="button"
                onClick={advanceToNextFloor}
                className="btn-arcade w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-rose-600 text-white font-extrabold text-sm sm:text-base shadow-2xl glow-purple flex items-center justify-center gap-2"
            >
                <span>
                    ⚔️ Avançar para o Andar {runState.floor + 1} (Próximo Boss)
                </span>
                <span>→</span>
            </button>
        </div>
    );
}

export function DefeatScreen({
    runState,
    saveData
}: {
    runState: RunState;
    saveData: SaveData;
}) {
    const rew = runState.defeatReward || calculateRewards(false);
    const b = runState.boss;

    return (
        <div className="w-full max-w-lg mx-auto animate-fade-in py-4 text-center">
            <div className="bg-panel/95 border-2 border-rose-500/60 rounded-3xl p-6 sm:p-8 shadow-2xl glow-crimson mb-4">
                <div className="inline-block px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/50 text-rose-300 text-[11px] font-black tracking-widest uppercase mb-3">
                    Você foi Derrotado
                </div>
                <h1 className="font-display text-2xl sm:text-4xl font-black text-rose-400 text-glow-crimson mb-2">
                    FIM DA JORNADA
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 mb-5">
                    Seus pontos de vida chegaram a zero contra{' '}
                    <strong className="text-rose-300">
                        {b ? b.displayName : 'o Boss'}
                    </strong>{' '}
                    no <strong className="text-white">Andar {runState.floor}</strong>.
                </p>

                <div className="grid grid-cols-3 gap-2 bg-slate-900/80 rounded-2xl p-3 border border-slate-800 mb-5 text-center">
                    <div>
                        <div className="text-[10px] uppercase text-slate-400 font-bold">
                            Andar
                        </div>
                        <div className="text-base font-black text-purple-300">
                            {runState.floor}
                        </div>
                    </div>
                    <div>
                        <div className="text-[10px] uppercase text-slate-400 font-bold">
                            Rodadas
                        </div>
                        <div className="text-base font-black text-emerald-300">
                            {runState.roundsWon}
                        </div>
                    </div>
                    <div>
                        <div className="text-[10px] uppercase text-slate-400 font-bold">
                            Dano
                        </div>
                        <div className="text-base font-black text-rose-300">
                            {runState.totalDamageDealt}
                        </div>
                    </div>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 mb-6 text-left">
                    <div className="flex justify-between items-center mb-2">
                        <span className="font-display font-bold text-xs uppercase text-slate-300">
                            Fragmentos Coletados
                        </span>
                        <span className="font-black text-amber-300 text-sm">
                            💎 +{rew.total}
                        </span>
                    </div>
                    <div className="space-y-1 text-xs text-slate-400">
                        <div className="flex justify-between">
                            <span>Consolação</span>
                            <span className="font-bold text-slate-200">
                                +{rew.baseBonus}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span>Rodadas Vencidas ({rew.roundsCount})</span>
                            <span className="font-bold text-slate-200">
                                +{rew.fromRounds}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span>Dano Causado ({rew.damageCount})</span>
                            <span className="font-bold text-slate-200">
                                +{rew.fromDamage}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span>Bosses Derrotados ({rew.bossesCount})</span>
                            <span className="font-bold text-slate-200">
                                +{rew.fromBosses}
                            </span>
                        </div>
                        {rew.fromChests > 0 && (
                            <div className="flex justify-between">
                                <span>Baús</span>
                                <span className="font-bold text-slate-200">
                                    +{rew.fromChests}
                                </span>
                            </div>
                        )}
                        {rew.greedBonus > 0 && (
                            <div className="flex justify-between text-amber-300">
                                <span>Bônus de Ganância (+{rew.greedPct}%)</span>
                                <span className="font-bold">+{rew.greedBonus}</span>
                            </div>
                        )}
                    </div>
                    <div className="border-t border-slate-700 mt-2.5 pt-2 flex justify-between items-center font-bold text-xs">
                        <span className="text-purple-200">
                            Saldo Atual de Fragmentos:
                        </span>
                        <span className="text-amber-300 text-sm">
                            💎 {saveData.fragments}
                        </span>
                    </div>
                </div>

                <div className="flex flex-col gap-2.5">
                    <button
                        type="button"
                        onClick={() => goToScreen('shop')}
                        className="btn-arcade w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-extrabold text-sm shadow-xl"
                    >
                        💎 Melhorar Atributos Permanentes
                    </button>
                    <button
                        type="button"
                        onClick={() => goToScreen('select_char')}
                        className="btn-arcade w-full py-2.5 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs"
                    >
                        ⚔️ Tentar Novamente
                    </button>
                    <button
                        type="button"
                        onClick={() => goToScreen('menu')}
                        className="btn-arcade w-full py-2.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold text-xs"
                    >
                        🏠 Menu Principal
                    </button>
                </div>
            </div>
        </div>
    );
}

export function VictoryScreen({
    runState,
    saveData
}: {
    runState: RunState;
    saveData: SaveData;
}) {
    const rew = runState.victoryReward || calculateRewards(true);

    return (
        <div className="w-full max-w-lg mx-auto animate-fade-in py-4 text-center">
            <div className="bg-panel/95 border-2 border-amber-400/70 rounded-3xl p-6 sm:p-8 shadow-2xl glow-gold mb-4">
                <div className="text-5xl mb-2 animate-float">👑</div>
                <div className="inline-block px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[11px] font-black tracking-widest uppercase mb-2">
                    Torre Conquistada!
                </div>
                <h1 className="font-display text-2xl sm:text-4xl font-black text-amber-300 text-glow-gold mb-2">
                    VITÓRIA SUPREMA
                </h1>
                <p className="text-xs sm:text-sm text-slate-200 mb-5">
                    Você derrotou <strong className="text-amber-300">Cronos</strong> e
                    alcançou o topo da Torre com{' '}
                    <strong className="text-cyan-300">
                        {runState.character.name}
                    </strong>
                    !
                </p>

                <div className="bg-slate-900/80 border border-purple-500/40 rounded-2xl p-4 mb-6 text-left">
                    <div className="flex justify-between items-center mb-2">
                        <span className="font-display font-bold text-xs uppercase text-amber-300">
                            Recompensa da Conquista
                        </span>
                        <span className="font-black text-amber-300 text-sm">
                            💎 +{rew.total}
                        </span>
                    </div>
                    <div className="space-y-1 text-xs text-slate-300">
                        <div className="flex justify-between">
                            <span>Vitória Base</span>
                            <span className="font-bold text-slate-200">
                                +{rew.baseBonus}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span>Rodadas Vencidas ({runState.roundsWon})</span>
                            <span className="font-bold text-slate-200">
                                +{rew.fromRounds}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span>Dano Total ({runState.totalDamageDealt})</span>
                            <span className="font-bold text-slate-200">
                                +{rew.fromDamage}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span>Bosses ({runState.bossesDefeated})</span>
                            <span className="font-bold text-slate-200">
                                +{rew.fromBosses}
                            </span>
                        </div>
                        {rew.fromChests > 0 && (
                            <div className="flex justify-between">
                                <span>Baús de Tesouro</span>
                                <span className="font-bold text-slate-200">
                                    +{rew.fromChests}
                                </span>
                            </div>
                        )}
                        {rew.greedBonus > 0 && (
                            <div className="flex justify-between text-amber-300">
                                <span>Bônus de Ganância (+{rew.greedPct}%)</span>
                                <span className="font-bold">+{rew.greedBonus}</span>
                            </div>
                        )}
                    </div>
                    <div className="border-t border-purple-500/30 mt-2.5 pt-2 flex justify-between items-center font-bold text-xs">
                        <span className="text-purple-200">
                            Saldo Atual de Fragmentos:
                        </span>
                        <span className="text-amber-300 text-sm">
                            💎 {saveData.fragments}
                        </span>
                    </div>
                </div>

                <div className="flex flex-col gap-2.5">
                    <button
                        type="button"
                        onClick={continueEndlessMode}
                        className="btn-arcade w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-rose-600 text-white font-extrabold text-sm shadow-xl glow-purple"
                    >
                        ♾️ Continuar no Modo Infinito (Andar 7+)
                    </button>
                    <button
                        type="button"
                        onClick={() => goToScreen('menu')}
                        className="btn-arcade w-full py-2.5 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs"
                    >
                        🏠 Voltar ao Menu Principal
                    </button>
                </div>
            </div>
        </div>
    );
}

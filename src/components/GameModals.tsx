'use client';

import { FormEvent, useEffect, useState } from 'react';
import { MusicEngine } from '@/audio/music-engine';
import { MOVES, MOVE_LIST, RARITY_STYLES } from '@/data/moves';
import { countryCodeToFlag } from '@/lib/country';
import {
    getCardDesc,
    getCardForgeCost,
    getCardSellPrice,
    getMaxDeckSize,
    getMaxRelicSize,
    getRelicDesc,
    getRelicForgeCost,
    getRelicSellPrice
} from '@/state/save-utils';
import { getActiveEffects } from '@/systems/active-effects';
import { sendPlayerPhrase, useMagicCard } from '@/systems/combat-system';
import {
    forgeCard,
    forgeRelic,
    handleLogoutAccount,
    openTransferCodeModal,
    refreshRanking,
    sellMerchantCard,
    sellMerchantRelic,
    submitChangeNickname,
    submitChangePassword,
    submitMandatoryPasswordReset,
    submitResetAccount,
    submitVerifyTransferProtocol
} from '@/systems/progression-system';
import {
    GameSnapshot,
    cancelPieceChoice,
    closeConfirmModal,
    discardCardFromOverflow,
    discardRelicFromOverflow,
    selectPieceChoice,
    setAccountActionModal,
    setAccountDrawerOpen,
    setActiveEffectsModalOpen,
    setAudioPopoverOpen,
    setBattleHistoryModalOpen,
    setBlacksmithModalOpen,
    setBlacksmithTab,
    setDeckModalOpen,
    setMerchantSellModalOpen,
    setMerchantSellTab,
    setMusicVolume,
    setRankingModalOpen,
    setRelicsModalOpen,
    setResetAccountModalOpen,
    setSfxVolume,
    setSkillInfoModalOpen,
    setTalkModalOpen,
    setTransferCodeModalOpen,
    setTransferRecoveryMode,
    showToast,
    toggleMuteAudio
} from '@/systems/store';
import { ActionKey, BattleLogEntry } from '@/types/game';

interface GameModalsProps {
    state: GameSnapshot;
}

function formatActionLabel(act: ActionKey): string {
    return act === 'skip' ? '⏭️ Pulou' : `${MOVES[act].emoji} ${MOVES[act].name}`;
}

export default function GameModals({ state }: GameModalsProps) {
    const {
        runState,
        saveData,
        accountState,
        currentScreen,
        deckOpen,
        relicsOpen,
        talkOpen,
        skillInfoOpen,
        battleHistoryOpen,
        activeEffectsOpen,
        rankingOpen,
        leaderboardLoading,
        leaderboardError,
        leaderboardEntries,
        blacksmithOpen,
        blacksmithTab,
        merchantSellOpen,
        merchantSellTab,
        discardCardOpen,
        discardRelicOpen,
        pieceChoice,
        confirmModal,
        drawerOpen,
        accountModal,
        transferCodeModalOpen,
        transferCodeLoading,
        transferCodeError,
        transferRecoveryMode,
        mandatoryPasswordReset,
        resetAccountOpen,
        audioOpen,
        toasts,
        cardVfx
    } = state;

    const [newNick, setNewNick] = useState('');
    const [curPass, setCurPass] = useState('');
    const [newPass, setNewPass] = useState('');
    const [confPass, setConfPass] = useState('');
    const [accountFormErr, setAccountFormErr] = useState('');
    const [accountFormBusy, setAccountFormBusy] = useState(false);
    const [wrongCurPass, setWrongCurPass] = useState(false);

    const [revealTransferCode, setRevealTransferCode] = useState(false);
    const [copiedTransferCode, setCopiedTransferCode] = useState(false);

    const [recoveryInput, setRecoveryInput] = useState('');
    const [recoveryErr, setRecoveryErr] = useState('');
    const [recoveryBusy, setRecoveryBusy] = useState(false);

    const [mandatoryNewPass, setMandatoryNewPass] = useState('');
    const [mandatoryConfPass, setMandatoryConfPass] = useState('');
    const [mandatoryErr, setMandatoryErr] = useState('');
    const [mandatoryBusy, setMandatoryBusy] = useState(false);

    const [resetWord, setResetWord] = useState('');
    const [resetErr, setResetErr] = useState('');
    const [resetBusy, setResetBusy] = useState(false);

    useEffect(() => {
        if (accountModal === 'nickname') {
            setNewNick(accountState.nickname);
            setAccountFormErr('');
            setAccountFormBusy(false);
            setWrongCurPass(false);
        } else if (accountModal === 'password') {
            setCurPass('');
            setNewPass('');
            setConfPass('');
            setAccountFormErr('');
            setAccountFormBusy(false);
            setWrongCurPass(false);
        }
    }, [accountModal, accountState.nickname]);

    useEffect(() => {
        if (!transferCodeModalOpen) {
            setRevealTransferCode(false);
            setCopiedTransferCode(false);
        }
    }, [transferCodeModalOpen]);

    useEffect(() => {
        if (transferRecoveryMode) {
            setRecoveryInput('');
            setRecoveryErr('');
            setRecoveryBusy(false);
        }
    }, [transferRecoveryMode]);

    useEffect(() => {
        if (mandatoryPasswordReset) {
            setMandatoryNewPass('');
            setMandatoryConfPass('');
            setMandatoryErr('');
            setMandatoryBusy(false);
        }
    }, [mandatoryPasswordReset]);

    useEffect(() => {
        if (resetAccountOpen) {
            setResetWord('');
            setResetErr('');
            setResetBusy(false);
        }
    }, [resetAccountOpen]);

    const onSubmitNick = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (accountFormBusy) return;
        setAccountFormBusy(true);
        setAccountFormErr('');
        const res = await submitChangeNickname(newNick);
        setAccountFormBusy(false);
        if (!res.ok) setAccountFormErr(res.error || 'Erro ao alterar nickname.');
    };

    const onSubmitPassword = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (accountFormBusy) return;
        setAccountFormBusy(true);
        setAccountFormErr('');
        const res = await submitChangePassword(curPass, newPass, confPass);
        setAccountFormBusy(false);
        if (!res.ok) {
            const errMsg = res.error || 'Erro ao alterar senha.';
            setAccountFormErr(errMsg);
            if (errMsg === 'Senha atual incorreta.') {
                setWrongCurPass(true);
            }
        }
    };

    const onCopyTransferCode = async () => {
        const code = accountState.transferCode;
        if (!code) return;
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(code);
            } else {
                const area = document.createElement('textarea');
                area.value = code;
                area.setAttribute('readonly', '');
                area.style.position = 'fixed';
                area.style.opacity = '0';
                document.body.appendChild(area);
                area.select();
                document.execCommand('copy');
                document.body.removeChild(area);
            }
            setCopiedTransferCode(true);
            showToast(
                'Protocolo copiado para a área de transferência!',
                'emerald'
            );
            setTimeout(() => setCopiedTransferCode(false), 2200);
        } catch {
            showToast('Não foi possível copiar automaticamente.', 'rose');
        }
    };

    const onSubmitRecoveryCode = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (recoveryBusy || !transferRecoveryMode) return;
        setRecoveryBusy(true);
        setRecoveryErr('');
        const res = await submitVerifyTransferProtocol(
            recoveryInput,
            transferRecoveryMode
        );
        setRecoveryBusy(false);
        if (!res.ok) {
            setRecoveryErr(res.error || 'Protocolo de transferência inválido.');
        }
    };

    const onSubmitMandatoryPassword = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (mandatoryBusy) return;
        setMandatoryBusy(true);
        setMandatoryErr('');
        const res = await submitMandatoryPasswordReset(
            mandatoryNewPass,
            mandatoryConfPass
        );
        setMandatoryBusy(false);
        if (!res.ok) {
            setMandatoryErr(res.error || 'Erro ao definir nova senha.');
        }
    };

    const onConfirmReset = async () => {
        if (resetBusy || resetWord.trim() !== 'DELETAR') return;
        setResetBusy(true);
        setResetErr('');
        const res = await submitResetAccount(resetWord);
        setResetBusy(false);
        if (!res.ok) setResetErr(res.error || 'Erro ao resetar a conta.');
    };

    const inCombat = currentScreen === 'combat';

    return (
        <>
            {confirmModal && (
                <div
                    id="confirm-modal"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
                >
                    <div className="bg-panel border border-purple-500/40 rounded-3xl p-6 max-w-sm w-full shadow-2xl glow-purple animate-pop-in">
                        <div className="text-3xl mb-2">{confirmModal.icon}</div>
                        <h3 className="font-display text-xl font-bold text-white mb-2">
                            {confirmModal.title}
                        </h3>
                        <p className="text-slate-300 text-sm mb-6 leading-relaxed">
                            {confirmModal.desc}
                        </p>
                        <div className="flex justify-end gap-2.5">
                            <button
                                type="button"
                                onClick={closeConfirmModal}
                                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={confirmModal.onConfirm}
                                className="btn-arcade px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow-lg"
                            >
                                {confirmModal.confirmLabel}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {deckOpen && runState && (
                <div
                    id="deck-modal"
                    className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-2 sm:p-4"
                    onClick={() => setDeckModalOpen(false)}
                >
                    <div
                        className="bg-panel border border-purple-500/50 rounded-3xl w-full max-w-xl max-h-[84vh] flex flex-col shadow-2xl glow-purple animate-pop-in overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/80">
                            <h3 className="font-display font-bold text-base sm:text-lg text-purple-300">
                                🃏 Baralho Mágico ({runState.cards.length}/
                                {getMaxDeckSize(saveData)})
                            </h3>
                            <button
                                type="button"
                                onClick={() => setDeckModalOpen(false)}
                                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-3 sm:p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {runState.cards.length === 0 ? (
                                <div className="col-span-full text-center py-8 text-slate-400 text-sm">
                                    Seu baralho está vazio. Compre cartas no Comerciante,
                                    ganhe em Baús ou equipe na Loja de Cartas Iniciais!
                                </div>
                            ) : (
                                runState.cards.map(c => {
                                    const noSnapshot =
                                        c.id === 'rewind' && !runState.prevRoundSnapshot;
                                    const disabled = !inCombat || noSnapshot;
                                    const btnLabel = !inCombat
                                        ? '⚔️ Somente em combate'
                                        : noSnapshot
                                          ? 'Sem round anterior'
                                          : '✨ Usar Carta';
                                    const rStyle = (
                                        RARITY_STYLES[c.rarity] || RARITY_STYLES.Comum
                                    ).badge;
                                    return (
                                        <div
                                            key={c.uid}
                                            className={`rounded-2xl border ${c.color} ${c.upgraded ? 'upgraded-card' : ''} p-3 flex flex-col justify-between gap-2`}
                                        >
                                            <div>
                                                <div className="flex items-center justify-between gap-2 mb-1">
                                                    <span className="text-2xl">
                                                        {c.icon}
                                                    </span>
                                                    <div className="flex items-center gap-1">
                                                        {c.upgraded && (
                                                            <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950">
                                                                +1
                                                            </span>
                                                        )}
                                                        <span
                                                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${rStyle}`}
                                                        >
                                                            {c.rarity}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="font-bold text-sm text-white">
                                                    {c.name}
                                                    {c.upgraded && (
                                                        <span className="text-amber-300">
                                                            {' '}
                                                            +1
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                                                    {getCardDesc(c)}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => useMagicCard(c.uid)}
                                                disabled={disabled}
                                                className="btn-arcade w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-extrabold"
                                            >
                                                {btnLabel}
                                            </button>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            )}

            {relicsOpen && runState && (
                <div
                    id="relics-modal"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
                    onClick={() => setRelicsModalOpen(false)}
                >
                    <div
                        className="bg-panel border border-amber-500/40 rounded-3xl w-full max-w-md max-h-[80vh] flex flex-col shadow-2xl glow-gold animate-pop-in overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/80">
                            <h3 className="font-display font-bold text-base sm:text-lg text-amber-300">
                                ✨ Relíquias da Run ({runState.relics.length}/
                                {getMaxRelicSize(saveData)})
                            </h3>
                            <button
                                type="button"
                                onClick={() => setRelicsModalOpen(false)}
                                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-4 overflow-y-auto space-y-2">
                            {runState.relics.length === 0 ? (
                                <div className="text-center py-6 text-slate-400 text-sm">
                                    Você ainda não coletou nenhuma relíquia nesta run.
                                </div>
                            ) : (
                                runState.relics.map(r => (
                                    <div
                                        key={r.uid}
                                        className={`flex items-start gap-3 bg-slate-900/80 border ${r.upgraded ? 'upgraded-card' : 'border-slate-800'} rounded-2xl p-3`}
                                    >
                                        <span className="text-2xl shrink-0">
                                            {r.icon}
                                        </span>
                                        <div>
                                            <div className="font-bold text-sm text-white">
                                                {r.name}
                                                {r.upgraded && (
                                                    <span className="text-amber-300">
                                                        {' '}
                                                        +1
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-xs text-slate-300 leading-snug">
                                                {getRelicDesc(r)}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {discardCardOpen && runState && (
                <div
                    id="discard-card-modal"
                    className="fixed inset-0 z-[55] flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm p-2 sm:p-4"
                >
                    <div className="bg-panel border-2 border-rose-500/60 rounded-3xl w-full max-w-2xl max-h-[86vh] flex flex-col shadow-2xl glow-crimson animate-pop-in overflow-hidden">
                        <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/90">
                            <h3 className="font-display font-bold text-base sm:text-lg text-rose-300">
                                ⚠️ Baralho Cheio — Escolha para Descartar
                            </h3>
                            <p className="text-xs text-slate-300 mt-0.5">
                                Você tem {runState.cards.length}/
                                {getMaxDeckSize(saveData)} cartas. Descarte{' '}
                                {runState.cards.length - getMaxDeckSize(saveData)}{' '}
                                carta(s) — você pode descartar inclusive as marcadas como
                                NOVA!
                            </p>
                        </div>
                        <div className="p-3 sm:p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {runState.cards.map(c => {
                                const rStyle = (
                                    RARITY_STYLES[c.rarity] || RARITY_STYLES.Comum
                                ).badge;
                                return (
                                    <div
                                        key={c.uid}
                                        className={`rounded-2xl border ${c.color} ${c.upgraded ? 'upgraded-card' : ''} p-3 flex flex-col justify-between gap-2 relative`}
                                    >
                                        {c.isNew && (
                                            <span className="absolute -top-2 right-2 px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black shadow">
                                                NOVA!
                                            </span>
                                        )}
                                        <div>
                                            <div className="flex items-center justify-between gap-2 mb-1">
                                                <span className="text-2xl">{c.icon}</span>
                                                <span
                                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${rStyle}`}
                                                >
                                                    {c.rarity}
                                                </span>
                                            </div>
                                            <div className="font-bold text-sm text-white">
                                                {c.name}
                                                {c.upgraded && (
                                                    <span className="text-amber-300">
                                                        {' '}
                                                        +1
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                                                {getCardDesc(c)}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                discardCardFromOverflow(c.uid)
                                            }
                                            className="btn-arcade w-full py-2 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-white text-xs font-extrabold"
                                        >
                                            🗑️ Descartar esta carta
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {discardRelicOpen && runState && (
                <div
                    id="discard-relic-modal"
                    className="fixed inset-0 z-[55] flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm p-2 sm:p-4"
                >
                    <div className="bg-panel border-2 border-amber-500/60 rounded-3xl w-full max-w-xl max-h-[86vh] flex flex-col shadow-2xl glow-gold animate-pop-in overflow-hidden">
                        <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/90">
                            <h3 className="font-display font-bold text-base sm:text-lg text-amber-300">
                                ⚠️ Limite de Relíquias — Escolha 1 para Descartar
                            </h3>
                            <p className="text-xs text-slate-300 mt-0.5">
                                Você tem {runState.relics.length}/
                                {getMaxRelicSize(saveData)} relíquias. Descarte 1
                                relíquia (você pode descartar a NOVA! para preservar sua
                                build).
                            </p>
                        </div>
                        <div className="p-3 sm:p-4 overflow-y-auto space-y-2.5">
                            {runState.relics.map(r => (
                                <div
                                    key={r.uid}
                                    className={`flex items-center justify-between gap-3 bg-slate-900/90 border ${r.upgraded ? 'upgraded-card' : 'border-slate-700'} rounded-2xl p-3 relative`}
                                >
                                    {r.isNew && (
                                        <span className="absolute -top-2 right-3 px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black shadow">
                                            NOVA!
                                        </span>
                                    )}
                                    <div className="flex items-center gap-3 min-w-0">
                                        <span className="text-2xl shrink-0">
                                            {r.icon}
                                        </span>
                                        <div className="min-w-0">
                                            <div className="font-bold text-sm text-white truncate">
                                                {r.name}
                                                {r.upgraded && (
                                                    <span className="text-amber-300">
                                                        {' '}
                                                        +1
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-xs text-slate-300 leading-snug">
                                                {getRelicDesc(r)}
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => discardRelicFromOverflow(r.uid)}
                                        className="btn-arcade shrink-0 px-3 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-white text-xs font-extrabold"
                                    >
                                        🗑️ Descartar
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {blacksmithOpen && runState && (
                <div
                    id="blacksmith-modal"
                    className="fixed inset-0 z-[52] flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm p-2 sm:p-4"
                    onClick={() => setBlacksmithModalOpen(false)}
                >
                    <div
                        className="bg-panel border-2 border-orange-500/60 rounded-3xl w-full max-w-2xl max-h-[88vh] flex flex-col shadow-2xl glow-forge animate-pop-in overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-gradient-to-r from-orange-950/90 via-slate-900 to-amber-950/80">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-11 h-11 rounded-2xl bg-slate-950 border border-orange-400/60 flex items-center justify-center text-2xl shrink-0">
                                    🔨
                                </div>
                                <div className="min-w-0">
                                    <h3 className="font-display font-bold text-base sm:text-lg text-amber-300 truncate">
                                        Ferreiro da Torre
                                    </h3>
                                    <p className="text-[11px] italic text-orange-200/90 truncate">
                                        &ldquo;Fogo e aço elevam qualquer relíquia ou
                                        pergaminho ao +1!&rdquo;
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/50 text-xs font-extrabold text-amber-300">
                                    🪙 {runState.coins}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setBlacksmithModalOpen(false)}
                                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 p-3 bg-slate-900/70 border-b border-slate-800">
                            <button
                                type="button"
                                onClick={() => setBlacksmithTab('cards')}
                                className={`py-2 px-3 rounded-xl font-bold text-xs transition ${
                                    blacksmithTab === 'cards'
                                        ? 'bg-orange-500 text-slate-950 shadow'
                                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                }`}
                            >
                                🃏 Aprimorar Cartas ({runState.cards.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setBlacksmithTab('relics')}
                                className={`py-2 px-3 rounded-xl font-bold text-xs transition ${
                                    blacksmithTab === 'relics'
                                        ? 'bg-amber-500 text-slate-950 shadow'
                                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                }`}
                            >
                                ✨ Aprimorar Relíquias ({runState.relics.length})
                            </button>
                        </div>

                        <div className="p-3 sm:p-4 overflow-y-auto space-y-2.5">
                            {blacksmithTab === 'cards' ? (
                                runState.cards.length === 0 ? (
                                    <div className="text-center py-8 text-slate-400 text-sm">
                                        Você não possui cartas no baralho para forjar.
                                    </div>
                                ) : (
                                    runState.cards.map(c => {
                                        const cost = getCardForgeCost(runState, c);
                                        const can = !c.upgraded && runState.coins >= cost;
                                        return (
                                            <div
                                                key={c.uid}
                                                className={`rounded-2xl border ${c.upgraded ? 'upgraded-card bg-amber-950/25' : 'border-slate-700 bg-slate-900/85'} p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="text-xl">
                                                            {c.icon}
                                                        </span>
                                                        <span className="font-bold text-sm text-white">
                                                            {c.name}{' '}
                                                            {c.upgraded ? (
                                                                <span className="text-amber-300">
                                                                    +1
                                                                </span>
                                                            ) : (
                                                                <>
                                                                    <span className="text-slate-400">
                                                                        →
                                                                    </span>{' '}
                                                                    <span className="text-amber-300">
                                                                        +1
                                                                    </span>
                                                                </>
                                                            )}
                                                        </span>
                                                    </div>
                                                    {c.upgraded ? (
                                                        <div className="text-xs text-amber-200">
                                                            {c.descUpgraded}
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <div className="text-[11px] text-slate-400 line-through">
                                                                {c.desc}
                                                            </div>
                                                            <div className="text-xs text-emerald-300 font-semibold mt-0.5">
                                                                ✨ +1: {c.descUpgraded}
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => forgeCard(c.uid)}
                                                    disabled={!can}
                                                    className={`btn-arcade shrink-0 px-4 py-2.5 rounded-xl font-extrabold text-xs ${
                                                        c.upgraded
                                                            ? 'bg-amber-500/20 text-amber-300 border border-amber-400/50'
                                                            : can
                                                              ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow'
                                                              : 'bg-slate-800 text-slate-400'
                                                    }`}
                                                >
                                                    {c.upgraded
                                                        ? '✨ +1 FORJADA'
                                                        : `🔨 Forjar (${cost} 🪙)`}
                                                </button>
                                            </div>
                                        );
                                    })
                                )
                            ) : runState.relics.length === 0 ? (
                                <div className="text-center py-8 text-slate-400 text-sm">
                                    Você não possui relíquias equipadas para forjar.
                                </div>
                            ) : (
                                runState.relics.map(r => {
                                    const cost = getRelicForgeCost(runState);
                                    const can = !r.upgraded && runState.coins >= cost;
                                    return (
                                        <div
                                            key={r.uid}
                                            className={`rounded-2xl border ${r.upgraded ? 'upgraded-card bg-amber-950/25' : 'border-slate-700 bg-slate-900/85'} p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
                                        >
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-xl">
                                                        {r.icon}
                                                    </span>
                                                    <span className="font-bold text-sm text-white">
                                                        {r.name}{' '}
                                                        {r.upgraded ? (
                                                            <span className="text-amber-300">
                                                                +1
                                                            </span>
                                                        ) : (
                                                            <>
                                                                <span className="text-slate-400">
                                                                    →
                                                                </span>{' '}
                                                                <span className="text-amber-300">
                                                                    +1
                                                                </span>
                                                            </>
                                                        )}
                                                    </span>
                                                </div>
                                                {r.upgraded ? (
                                                    <div className="text-xs text-amber-200">
                                                        {getRelicDesc(r, true)}
                                                    </div>
                                                ) : (
                                                    <>
                                                        <div className="text-[11px] text-slate-400 line-through">
                                                            {getRelicDesc(r, false)}
                                                        </div>
                                                        <div className="text-xs text-emerald-300 font-semibold mt-0.5">
                                                            ✨ +1:{' '}
                                                            {getRelicDesc(r, true)}
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => forgeRelic(r.uid)}
                                                disabled={!can}
                                                className={`btn-arcade shrink-0 px-4 py-2.5 rounded-xl font-extrabold text-xs ${
                                                    r.upgraded
                                                        ? 'bg-amber-500/20 text-amber-300 border border-amber-400/50'
                                                        : can
                                                          ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow'
                                                          : 'bg-slate-800 text-slate-400'
                                                }`}
                                            >
                                                {r.upgraded
                                                    ? '✨ +1 FORJADA'
                                                    : `🔨 Forjar (${cost} 🪙)`}
                                            </button>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            )}

            {merchantSellOpen && runState && (
                <div
                    id="merchant-sell-modal"
                    className="fixed inset-0 z-[52] flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm p-2 sm:p-4"
                    onClick={() => setMerchantSellModalOpen(false)}
                >
                    <div
                        className="bg-panel border-2 border-amber-400/60 rounded-3xl w-full max-w-2xl max-h-[88vh] flex flex-col shadow-2xl glow-gold animate-pop-in overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-gradient-to-r from-emerald-950/90 via-slate-900 to-amber-950/80">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-11 h-11 rounded-2xl bg-slate-950 border border-amber-400/60 flex items-center justify-center text-2xl shrink-0">
                                    💰
                                </div>
                                <div className="min-w-0">
                                    <h3 className="font-display font-bold text-base sm:text-lg text-amber-300 truncate">
                                        Vender ao Mercador
                                    </h3>
                                    <p className="text-[11px] italic text-emerald-200/90 truncate">
                                        &ldquo;Compro suas cartas e relíquias por um bom
                                        preço em moedas!&rdquo;
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/50 text-xs font-extrabold text-amber-300">
                                    🪙 {runState.coins}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setMerchantSellModalOpen(false)}
                                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 p-3 bg-slate-900/70 border-b border-slate-800">
                            <button
                                type="button"
                                onClick={() => setMerchantSellTab('cards')}
                                className={`py-2 px-3 rounded-xl font-bold text-xs transition ${
                                    merchantSellTab === 'cards'
                                        ? 'bg-cyan-500 text-slate-950 shadow'
                                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                }`}
                            >
                                🃏 Vender Cartas ({runState.cards.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setMerchantSellTab('relics')}
                                className={`py-2 px-3 rounded-xl font-bold text-xs transition ${
                                    merchantSellTab === 'relics'
                                        ? 'bg-amber-500 text-slate-950 shadow'
                                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                }`}
                            >
                                ✨ Vender Relíquias ({runState.relics.length})
                            </button>
                        </div>

                        <div className="p-3 sm:p-4 overflow-y-auto space-y-2.5">
                            {merchantSellTab === 'cards' ? (
                                runState.cards.length === 0 ? (
                                    <div className="text-center py-8 text-slate-400 text-sm">
                                        Você não possui cartas mágicas para vender.
                                    </div>
                                ) : (
                                    runState.cards.map(c => {
                                        const value = getCardSellPrice(c);
                                        const rStyle = (
                                            RARITY_STYLES[c.rarity] ||
                                            RARITY_STYLES.Comum
                                        ).badge;
                                        return (
                                            <div
                                                key={c.uid}
                                                className={`rounded-2xl border ${c.upgraded ? 'upgraded-card' : 'border-slate-700'} bg-slate-900/90 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                        <span className="text-2xl">
                                                            {c.icon}
                                                        </span>
                                                        <span className="font-bold text-sm text-white">
                                                            {c.name}
                                                            {c.upgraded && (
                                                                <span className="text-amber-300">
                                                                    {' '}
                                                                    +1
                                                                </span>
                                                            )}
                                                        </span>
                                                        <span
                                                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${rStyle}`}
                                                        >
                                                            {c.rarity}
                                                        </span>
                                                    </div>
                                                    <div className="text-xs text-slate-300 leading-snug">
                                                        {getCardDesc(c)}
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        sellMerchantCard(c.uid)
                                                    }
                                                    className="btn-arcade shrink-0 px-4 py-2.5 rounded-xl font-extrabold text-xs bg-gradient-to-r from-emerald-500 to-amber-400 text-slate-950 shadow"
                                                >
                                                    💰 Vender (+{value} 🪙)
                                                </button>
                                            </div>
                                        );
                                    })
                                )
                            ) : runState.relics.length === 0 ? (
                                <div className="text-center py-8 text-slate-400 text-sm">
                                    Você não possui relíquias para vender.
                                </div>
                            ) : (
                                runState.relics.map(r => {
                                    const value = getRelicSellPrice(r);
                                    return (
                                        <div
                                            key={r.uid}
                                            className={`rounded-2xl border ${r.upgraded ? 'upgraded-card' : 'border-slate-700'} bg-slate-900/90 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
                                        >
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                    <span className="text-2xl">
                                                        {r.icon}
                                                    </span>
                                                    <span className="font-bold text-sm text-white">
                                                        {r.name}
                                                        {r.upgraded && (
                                                            <span className="text-amber-300">
                                                                {' '}
                                                                +1
                                                            </span>
                                                        )}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-slate-300 leading-snug">
                                                    {getRelicDesc(r)}
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    sellMerchantRelic(r.uid)
                                                }
                                                className="btn-arcade shrink-0 px-4 py-2.5 rounded-xl font-extrabold text-xs bg-gradient-to-r from-emerald-500 to-amber-400 text-slate-950 shadow"
                                            >
                                                💰 Vender (+{value} 🪙)
                                            </button>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            )}

            {battleHistoryOpen && runState && (() => {
                const grouped: Array<{ turn: number; entries: BattleLogEntry[] }> =
                    [];
                runState.battleLog.forEach(entry => {
                    const last = grouped[grouped.length - 1];
                    if (last && last.turn === entry.turn) {
                        last.entries.push(entry);
                    } else {
                        grouped.push({ turn: entry.turn, entries: [entry] });
                    }
                });

                return (
                    <div
                        id="battle-history-modal"
                        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-3"
                        onClick={() => setBattleHistoryModalOpen(false)}
                    >
                        <div
                            className="bg-panel border border-cyan-500/40 rounded-3xl w-full max-w-lg max-h-[82vh] flex flex-col shadow-2xl glow-cyan animate-pop-in overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/80">
                                <div className="min-w-0">
                                    <h3 className="font-display font-bold text-sm sm:text-base text-cyan-300 truncate">
                                        📜 Histórico da Batalha
                                    </h3>
                                    <p className="text-[11px] text-slate-400 truncate">
                                        Contra {runState.boss.displayName} • Turno atual:{' '}
                                        {runState.turnNumber}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setBattleHistoryModalOpen(false)}
                                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold shrink-0"
                                >
                                    ✕
                                </button>
                            </div>
                            <div className="p-3 sm:p-4 overflow-y-auto space-y-3">
                                {grouped.length === 0 ? (
                                    <div className="text-center py-8 text-slate-400 text-sm">
                                        Nenhuma ação registrada nesta batalha ainda.
                                    </div>
                                ) : (
                                    grouped.map(group => (
                                        <div
                                            key={group.turn}
                                            className="rounded-2xl bg-slate-900/80 border border-slate-800 p-3 space-y-2"
                                        >
                                            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                                                <span className="font-display font-bold text-xs text-amber-300">
                                                    Turno {group.turn}
                                                </span>
                                                <span className="text-[10px] text-slate-500 font-semibold">
                                                    {group.entries.length} evento(s)
                                                </span>
                                            </div>
                                            <div className="space-y-1.5">
                                                {group.entries.map(item => {
                                                    if (item.kind === 'move') {
                                                        const boxStyle =
                                                            item.res === 'win'
                                                                ? 'border-emerald-500/45 bg-emerald-950/30'
                                                                : item.res === 'lose'
                                                                  ? 'border-rose-500/45 bg-rose-950/30'
                                                                  : 'border-slate-700 bg-slate-950/60';
                                                        const resText =
                                                            item.res === 'win'
                                                                ? 'text-emerald-300'
                                                                : item.res === 'lose'
                                                                  ? 'text-rose-300'
                                                                  : 'text-slate-300';
                                                        return (
                                                            <div
                                                                key={item.id}
                                                                className={`rounded-xl border px-2.5 py-2 ${boxStyle}`}
                                                            >
                                                                <div className="flex items-center justify-between gap-2 text-xs">
                                                                    <span className="text-rose-200 font-semibold">
                                                                        Boss:{' '}
                                                                        {formatActionLabel(
                                                                            item.b
                                                                        )}
                                                                    </span>
                                                                    <span className="text-[10px] font-black text-slate-500">
                                                                        VS
                                                                    </span>
                                                                    <span className="text-cyan-200 font-semibold">
                                                                        Você:{' '}
                                                                        {formatActionLabel(
                                                                            item.p
                                                                        )}
                                                                    </span>
                                                                </div>
                                                                <div
                                                                    className={`text-[11px] font-extrabold mt-1 text-center ${resText}`}
                                                                >
                                                                    {item.summary}
                                                                </div>
                                                            </div>
                                                        );
                                                    }

                                                    const isBoss =
                                                        item.kind === 'boss_skill';
                                                    const isCard =
                                                        item.kind === 'card';
                                                    const cardStyle = isBoss
                                                        ? 'border-rose-500/50 bg-rose-950/35'
                                                        : isCard
                                                          ? 'border-purple-500/45 bg-purple-950/30'
                                                          : 'border-cyan-500/45 bg-cyan-950/30';
                                                    const badgeStyle = isBoss
                                                        ? 'bg-rose-500/25 text-rose-200 border-rose-400/40'
                                                        : isCard
                                                          ? 'bg-purple-500/25 text-purple-200 border-purple-400/40'
                                                          : 'bg-cyan-500/25 text-cyan-200 border-cyan-400/40';
                                                    const badgeLabel = isBoss
                                                        ? 'Inimigo'
                                                        : isCard
                                                          ? 'Carta Mágica'
                                                          : 'Habilidade';

                                                    return (
                                                        <div
                                                            key={item.id}
                                                            className={`rounded-xl border px-2.5 py-2 flex items-start gap-2.5 ${cardStyle}`}
                                                        >
                                                            <span className="text-lg shrink-0 leading-none mt-0.5">
                                                                {item.icon}
                                                            </span>
                                                            <div className="min-w-0 flex-1">
                                                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                                                    <span
                                                                        className={`text-xs font-bold ${isBoss ? 'text-rose-200' : 'text-white'}`}
                                                                    >
                                                                        {item.title}
                                                                    </span>
                                                                    <span
                                                                        className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full border ${badgeStyle}`}
                                                                    >
                                                                        {badgeLabel}
                                                                    </span>
                                                                </div>
                                                                <div className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                                                                    {item.detail}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                );
            })()}

            {activeEffectsOpen && runState && (() => {
                const effects = getActiveEffects(runState);
                return (
                    <div
                        id="active-effects-modal"
                        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-3"
                        onClick={() => setActiveEffectsModalOpen(false)}
                    >
                        <div
                            className="bg-panel border border-indigo-400/50 rounded-3xl w-full max-w-md max-h-[82vh] flex flex-col shadow-2xl glow-purple animate-pop-in overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/80">
                                <h3 className="font-display font-bold text-sm sm:text-base text-indigo-200">
                                    ⚡ Efeitos Ativados ({effects.length})
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setActiveEffectsModalOpen(false)}
                                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                                >
                                    ✕
                                </button>
                            </div>
                            <div className="p-3 sm:p-4 overflow-y-auto space-y-2">
                                {effects.length === 0 ? (
                                    <div className="text-center py-6 text-slate-400 text-sm">
                                        Nenhum efeito ativo no momento.
                                    </div>
                                ) : (
                                    effects.map(eff => {
                                        const isEnemy = eff.source === 'enemy';
                                        const boxCls = isEnemy
                                            ? 'bg-rose-950/45 border-rose-500/60'
                                            : eff.isConstant
                                              ? 'bg-slate-900/85 border-amber-500/35'
                                              : 'bg-indigo-950/40 border-indigo-400/45';
                                        return (
                                            <div
                                                key={eff.id}
                                                className={`rounded-2xl border p-3 flex items-start gap-3 ${boxCls}`}
                                            >
                                                <span className="text-2xl shrink-0 leading-none">
                                                    {eff.icon}
                                                </span>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center justify-between gap-2 flex-wrap">
                                                        <span
                                                            className={`font-bold text-xs sm:text-sm ${
                                                                isEnemy
                                                                    ? 'text-rose-200'
                                                                    : 'text-white'
                                                            }`}
                                                        >
                                                            {eff.name}
                                                        </span>
                                                        {isEnemy ? (
                                                            <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-500/25 border border-rose-400/50 text-rose-200 shrink-0">
                                                                Inimigo
                                                            </span>
                                                        ) : (
                                                            eff.durationLabel && (
                                                                <span
                                                                    className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full border shrink-0 ${
                                                                        eff.isConstant
                                                                            ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                                                                            : 'bg-cyan-500/20 border-cyan-400/40 text-cyan-200'
                                                                    }`}
                                                                >
                                                                    {eff.durationLabel}
                                                                </span>
                                                            )
                                                        )}
                                                    </div>
                                                    <p
                                                        className={`text-xs mt-1 leading-snug ${
                                                            isEnemy
                                                                ? 'text-rose-100/90'
                                                                : 'text-slate-300'
                                                        }`}
                                                    >
                                                        {eff.desc}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                );
            })()}

            {talkOpen && runState && (
                <div
                    id="talk-modal"
                    className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3"
                    onClick={() => setTalkModalOpen(false)}
                >
                    <div
                        className="bg-panel border border-cyan-500/50 rounded-3xl w-full max-w-md max-h-[80vh] flex flex-col shadow-2xl glow-cyan animate-pop-in overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/80">
                            <h3 className="font-display font-bold text-sm sm:text-base text-cyan-300">
                                💬 Falas de {runState.character.name}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setTalkModalOpen(false)}
                                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-3 overflow-y-auto space-y-2">
                            {runState.character.phrases.map((p, idx) => (
                                <button
                                    key={p.cat}
                                    type="button"
                                    onClick={() => sendPlayerPhrase(idx)}
                                    className="w-full text-left p-3 rounded-2xl bg-slate-900/90 hover:bg-cyan-950/60 border border-slate-700 hover:border-cyan-400/60 transition flex items-center justify-between gap-2"
                                >
                                    <span className="text-xs sm:text-sm text-slate-100">
                                        &ldquo;{p.text}&rdquo;
                                    </span>
                                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300 shrink-0">
                                        {p.cat}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {pieceChoice && (
                <div
                    id="piece-choice-modal"
                    className="fixed inset-0 z-[58] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3"
                >
                    <div className="bg-panel border-2 border-amber-400/60 rounded-3xl w-full max-w-md flex flex-col shadow-2xl glow-gold animate-pop-in overflow-hidden">
                        <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between gap-2">
                            <div>
                                <h3 className="font-display font-bold text-base text-amber-300">
                                    {pieceChoice.title}
                                </h3>
                                <p className="text-xs text-slate-300 mt-0.5">
                                    {pieceChoice.subtitle}
                                </p>
                            </div>
                            {pieceChoice.allowCancel && (
                                <button
                                    type="button"
                                    onClick={cancelPieceChoice}
                                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold shrink-0"
                                >
                                    ✕ Cancelar
                                </button>
                            )}
                        </div>
                        <div className="p-4 grid grid-cols-3 gap-2.5">
                            {MOVE_LIST.map(mKey => {
                                const m = MOVES[mKey];
                                const note = pieceChoice.getButtonNote
                                    ? pieceChoice.getButtonNote(mKey)
                                    : '';
                                const style =
                                    mKey === 'rock'
                                        ? 'from-amber-600/30 to-amber-900/40 border-amber-500/60 hover:border-amber-300'
                                        : mKey === 'paper'
                                          ? 'from-cyan-600/30 to-cyan-900/40 border-cyan-500/60 hover:border-cyan-300'
                                          : 'from-rose-600/30 to-rose-900/40 border-rose-500/60 hover:border-rose-300';
                                return (
                                    <button
                                        key={mKey}
                                        type="button"
                                        onClick={() => selectPieceChoice(mKey)}
                                        className={`btn-arcade py-3.5 px-2 rounded-2xl bg-gradient-to-b ${style} border-2 flex flex-col items-center justify-center gap-1 shadow`}
                                    >
                                        <span className="text-3xl">{m.emoji}</span>
                                        <span className="font-extrabold text-xs sm:text-sm text-white">
                                            {m.name}
                                        </span>
                                        {note && (
                                            <span className="text-[10px] font-bold text-slate-300 text-center leading-tight">
                                                {note}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {skillInfoOpen && runState && (
                <div
                    id="skill-info-modal"
                    className="fixed inset-0 z-[53] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
                    onClick={() => setSkillInfoModalOpen(false)}
                >
                    <div
                        className="bg-panel border-2 border-purple-500/60 rounded-3xl w-full max-w-sm p-5 shadow-2xl glow-purple animate-pop-in"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3 mb-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-2xl shrink-0 shadow">
                                    {runState.character.skillIcon}
                                </div>
                                <div className="min-w-0">
                                    <div className="text-[10px] uppercase tracking-wider text-purple-300 font-bold">
                                        Habilidade Especial • {runState.character.name}
                                    </div>
                                    <h3 className="font-display font-bold text-base sm:text-lg text-white leading-tight">
                                        {runState.character.skillName}
                                    </h3>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSkillInfoModalOpen(false)}
                                className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold shrink-0"
                            >
                                ✕
                            </button>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 mb-4">
                            {runState.character.skillDesc}
                        </p>
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-purple-300">
                                Usos restantes nesta luta: {runState.skillUsesLeft}
                            </span>
                            <button
                                type="button"
                                onClick={() => setSkillInfoModalOpen(false)}
                                className="btn-arcade px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-extrabold"
                            >
                                Entendi
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {rankingOpen && accountState.loggedIn && (
                <div
                    id="ranking-modal"
                    className="fixed inset-0 z-[54] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-2 sm:p-4"
                    onClick={() => setRankingModalOpen(false)}
                >
                    <div
                        className="bg-panel border-2 border-amber-500/50 rounded-3xl w-full max-w-2xl max-h-[86vh] flex flex-col shadow-2xl glow-gold animate-pop-in overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-800 bg-gradient-to-r from-amber-950/60 via-slate-900 to-purple-950/60">
                            <div className="min-w-0">
                                <h3 className="font-display font-bold text-base sm:text-lg text-amber-300 flex items-center gap-2">
                                    <span>🏆</span>
                                    <span>Ranque da Torre</span>
                                </h3>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => void refreshRanking()}
                                    disabled={leaderboardLoading}
                                    title="Atualizar Ranque"
                                    className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-200 text-xs font-bold"
                                >
                                    🔄
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setRankingModalOpen(false)}
                                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>

                        <div className="p-3 sm:p-4 overflow-y-auto space-y-2">
                            {leaderboardLoading ? (
                                <div className="text-center py-10 text-slate-300 text-sm">
                                    Carregando classificação da Torre...
                                </div>
                            ) : leaderboardError ? (
                                <div
                                    role="alert"
                                    className="px-4 py-3 rounded-2xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs font-semibold text-center"
                                >
                                    ⚠️ {leaderboardError}
                                </div>
                            ) : leaderboardEntries.length === 0 ? (
                                <div className="text-center py-10 text-slate-400 text-sm">
                                    Nenhum jogador registrado no ranque ainda.
                                </div>
                            ) : (
                                leaderboardEntries.map((entry, idx) => {
                                    const rank = idx + 1;
                                    const isMe = entry.id === accountState.uid;
                                    const flag = countryCodeToFlag(entry.countryCode);
                                    const rankBadge =
                                        rank === 1
                                            ? 'bg-amber-400/25 border-amber-400 text-amber-200'
                                            : rank === 2
                                              ? 'bg-slate-300/20 border-slate-300 text-slate-100'
                                              : rank === 3
                                                ? 'bg-orange-500/20 border-orange-400 text-orange-200'
                                                : 'bg-slate-800/90 border-slate-700 text-slate-300';
                                    const rankText =
                                        rank === 1
                                            ? '🥇'
                                            : rank === 2
                                              ? '🥈'
                                              : rank === 3
                                                ? '🥉'
                                                : `#${rank}`;

                                    return (
                                        <div
                                            key={entry.id}
                                            className={`rounded-2xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                                                isMe
                                                    ? 'bg-purple-950/45 border-purple-400/70'
                                                    : 'bg-slate-900/85 border-slate-800'
                                            }`}
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <span
                                                    className={`w-9 h-9 rounded-xl border flex items-center justify-center text-xs font-black shrink-0 ${rankBadge}`}
                                                >
                                                    {rankText}
                                                </span>
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5 min-w-0">
                                                        <span
                                                            className="text-base shrink-0"
                                                            title={`País: ${entry.countryCode}`}
                                                        >
                                                            {flag}
                                                        </span>
                                                        <span className="font-bold text-sm text-white truncate">
                                                            {entry.nickname}
                                                        </span>
                                                        {isMe && (
                                                            <span className="px-1.5 py-0.5 rounded-md bg-purple-500/30 border border-purple-400/60 text-[10px] font-extrabold text-purple-200 shrink-0">
                                                                Você
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-4 gap-1.5 text-center sm:min-w-[290px]">
                                                <div className="bg-slate-950/75 border border-slate-800 rounded-xl px-2 py-1">
                                                    <div className="text-[9px] text-slate-400">
                                                        Andar
                                                    </div>
                                                    <div className="text-xs font-extrabold text-cyan-300">
                                                        {entry.bestFloor > 0
                                                            ? entry.bestFloor
                                                            : '—'}
                                                    </div>
                                                </div>
                                                <div className="bg-slate-950/75 border border-slate-800 rounded-xl px-2 py-1">
                                                    <div className="text-[9px] text-slate-400">
                                                        Runs
                                                    </div>
                                                    <div className="text-xs font-extrabold text-white">
                                                        {entry.totalRuns}
                                                    </div>
                                                </div>
                                                <div className="bg-slate-950/75 border border-slate-800 rounded-xl px-2 py-1">
                                                    <div className="text-[9px] text-slate-400">
                                                        Vitórias
                                                    </div>
                                                    <div className="text-xs font-extrabold text-amber-300">
                                                        {entry.victories}
                                                    </div>
                                                </div>
                                                <div className="bg-slate-950/75 border border-slate-800 rounded-xl px-2 py-1">
                                                    <div className="text-[9px] text-slate-400">
                                                        💎
                                                    </div>
                                                    <div className="text-xs font-extrabold text-purple-300">
                                                        {entry.fragments}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            )}

            {drawerOpen && accountState.loggedIn && (
                <div
                    id="account-drawer"
                    className="fixed inset-0 z-[54] flex bg-black/75 backdrop-blur-sm"
                    onClick={() => setAccountDrawerOpen(false)}
                >
                    <div
                        className="w-72 sm:w-80 max-w-[88vw] h-full bg-panel border-r border-purple-500/50 shadow-2xl glow-purple flex flex-col justify-between p-5 animate-fade-in"
                        onClick={e => e.stopPropagation()}
                    >
                        <div>
                            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-800">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-10 h-10 rounded-2xl bg-purple-600/25 border border-purple-400/50 flex items-center justify-center text-xl shrink-0">
                                        👤
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-[10px] uppercase tracking-wider text-purple-300 font-bold">
                                            Sua Conta
                                        </div>
                                        <div
                                            id="drawer-nickname"
                                            className="font-display font-bold text-base text-white truncate"
                                        >
                                            {accountState.nickname}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setAccountDrawerOpen(false)}
                                    className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="mt-4 p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
                                <div className="text-[11px] font-bold text-emerald-300 mb-2">
                                    ☁️ Progresso salvo na nuvem
                                </div>
                                <div className="grid grid-cols-3 gap-1.5 text-center text-xs">
                                    <div className="bg-slate-950/70 rounded-xl p-1.5">
                                        <div className="text-[10px] text-slate-400">
                                            💎
                                        </div>
                                        <div className="font-bold text-purple-300">
                                            {saveData.fragments}
                                        </div>
                                    </div>
                                    <div className="bg-slate-950/70 rounded-xl p-1.5">
                                        <div className="text-[10px] text-slate-400">
                                            Andar
                                        </div>
                                        <div className="font-bold text-cyan-300">
                                            {saveData.bestFloor}
                                        </div>
                                    </div>
                                    <div className="bg-slate-950/70 rounded-xl p-1.5">
                                        <div className="text-[10px] text-slate-400">
                                            Vitórias
                                        </div>
                                        <div className="font-bold text-amber-300">
                                            {saveData.victories}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-5 space-y-2.5">
                                <button
                                    type="button"
                                    onClick={() => setAccountActionModal('nickname')}
                                    className="btn-arcade w-full py-3 px-4 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-cyan-500/40 text-cyan-200 font-bold text-xs sm:text-sm flex items-center gap-2.5"
                                >
                                    <span>✏️</span>
                                    <span>Mudar Nickname</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setAccountActionModal('password')}
                                    className="btn-arcade w-full py-3 px-4 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-purple-500/40 text-purple-200 font-bold text-xs sm:text-sm flex items-center gap-2.5"
                                >
                                    <span>🔑</span>
                                    <span>Mudar Senha</span>
                                </button>
                                <button
                                    id="drawer-transfer-protocol-btn"
                                    type="button"
                                    onClick={() => void openTransferCodeModal()}
                                    className="btn-arcade w-full py-3 px-4 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-amber-500/40 text-amber-200 font-bold text-xs sm:text-sm flex items-center gap-2.5"
                                >
                                    <span>🔐</span>
                                    <span>Protocolo de Transferência</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setResetAccountModalOpen(true)}
                                    className="btn-arcade w-full py-3 px-4 rounded-2xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/50 text-rose-200 font-bold text-xs sm:text-sm flex items-center gap-2.5"
                                >
                                    <span>🗑️</span>
                                    <span>Resetar Conta</span>
                                </button>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-800">
                            <button
                                type="button"
                                onClick={handleLogoutAccount}
                                className="btn-arcade w-full py-2.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center gap-2"
                            >
                                <span>🚪</span>
                                <span>Sair da Conta</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {accountModal && (
                <div
                    id="account-action-modal"
                    className="fixed inset-0 z-[56] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                    onClick={() => setAccountActionModal(null)}
                >
                    <div
                        className="bg-panel border border-purple-500/50 rounded-3xl p-6 max-w-sm w-full shadow-2xl glow-purple animate-pop-in"
                        onClick={e => e.stopPropagation()}
                    >
                        {accountModal === 'nickname' ? (
                            <>
                                <h3 className="font-display text-lg font-bold text-white mb-1">
                                    ✏️ Mudar Nickname
                                </h3>
                                <p className="text-xs text-slate-400 mb-4">
                                    Escolha um novo nickname único (3 a 20 caracteres).
                                </p>
                                {accountFormErr && (
                                    <div
                                        role="alert"
                                        className="mb-3 px-3 py-2 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs font-semibold"
                                    >
                                        ⚠️ {accountFormErr}
                                    </div>
                                )}
                                <form onSubmit={onSubmitNick} className="space-y-3">
                                    <input
                                        type="text"
                                        required
                                        minLength={3}
                                        maxLength={20}
                                        value={newNick}
                                        onChange={e => setNewNick(e.target.value)}
                                        placeholder="Novo nickname"
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
                                    />
                                    <div className="flex justify-end gap-2 pt-1">
                                        <button
                                            type="button"
                                            onClick={() => setAccountActionModal(null)}
                                            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={accountFormBusy}
                                            className="btn-arcade px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold"
                                        >
                                            {accountFormBusy
                                                ? 'Salvando...'
                                                : 'Salvar Nickname'}
                                        </button>
                                    </div>
                                </form>
                            </>
                        ) : (
                            <>
                                <h3 className="font-display text-lg font-bold text-white mb-1">
                                    🔑 Mudar Senha
                                </h3>
                                <p className="text-xs text-slate-400 mb-4">
                                    Informe sua senha atual e defina uma nova senha.
                                </p>
                                {accountFormErr && (
                                    <div
                                        role="alert"
                                        className="mb-3 px-3 py-2 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs font-semibold"
                                    >
                                        ⚠️ {accountFormErr}
                                    </div>
                                )}
                                <form onSubmit={onSubmitPassword} className="space-y-3">
                                    <div>
                                        <input
                                            type="password"
                                            required
                                            autoComplete="current-password"
                                            placeholder="Senha atual"
                                            value={curPass}
                                            onChange={e => setCurPass(e.target.value)}
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-purple-400 focus:outline-none text-sm text-white"
                                        />
                                        {wrongCurPass && (
                                            <button
                                                id="change-pass-transfer-protocol-btn"
                                                type="button"
                                                onClick={() =>
                                                    setTransferRecoveryMode(
                                                        'change_password'
                                                    )
                                                }
                                                className="mt-1.5 inline-block text-xs text-slate-400 hover:text-purple-300 underline bg-transparent border-0 p-0 cursor-pointer"
                                            >
                                                inserir protocolo de transferência
                                            </button>
                                        )}
                                    </div>
                                    <input
                                        type="password"
                                        required
                                        minLength={6}
                                        autoComplete="new-password"
                                        placeholder="Nova senha (mín. 6 caracteres)"
                                        value={newPass}
                                        onChange={e => setNewPass(e.target.value)}
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-purple-400 focus:outline-none text-sm text-white"
                                    />
                                    <input
                                        type="password"
                                        required
                                        minLength={6}
                                        autoComplete="new-password"
                                        placeholder="Confirmar nova senha"
                                        value={confPass}
                                        onChange={e => setConfPass(e.target.value)}
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-purple-400 focus:outline-none text-sm text-white"
                                    />
                                    <div className="flex justify-end gap-2 pt-1">
                                        <button
                                            type="button"
                                            onClick={() => setAccountActionModal(null)}
                                            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={accountFormBusy}
                                            className="btn-arcade px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-extrabold"
                                        >
                                            {accountFormBusy
                                                ? 'Atualizando...'
                                                : 'Atualizar Senha'}
                                        </button>
                                    </div>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            )}

            {transferCodeModalOpen && accountState.loggedIn && (
                <div
                    id="transfer-code-modal"
                    className="fixed inset-0 z-[56] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                    onClick={() => setTransferCodeModalOpen(false)}
                >
                    <div
                        className="bg-panel border-2 border-amber-500/50 rounded-3xl p-6 max-w-md w-full shadow-2xl glow-gold animate-pop-in"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3 mb-3">
                            <div>
                                <h3 className="font-display text-lg font-bold text-amber-300 flex items-center gap-2">
                                    <span>🔐</span>
                                    <span>Protocolo de Transferência</span>
                                </h3>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    Código único e permanente da conta{' '}
                                    <span className="text-white font-bold">
                                        {accountState.nickname}
                                    </span>
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setTransferCodeModalOpen(false)}
                                className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold shrink-0"
                            >
                                ✕
                            </button>
                        </div>

                        {transferCodeLoading ? (
                            <div className="py-6 text-center text-xs text-slate-300">
                                Carregando seu protocolo de transferência...
                            </div>
                        ) : transferCodeError ? (
                            <div
                                role="alert"
                                className="mb-4 px-3 py-2.5 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs font-semibold"
                            >
                                ⚠️ {transferCodeError}
                            </div>
                        ) : (
                            <div className="mb-4">
                                <div className="flex items-center gap-2 bg-slate-950 border border-amber-500/40 rounded-2xl px-3 py-2.5">
                                    <div
                                        id="transfer-code-display"
                                        className={`flex-1 min-w-0 font-mono text-xs leading-relaxed break-all ${
                                            revealTransferCode
                                                ? 'text-amber-200 select-all'
                                                : 'text-slate-400 tracking-wider select-none'
                                        }`}
                                    >
                                        {revealTransferCode
                                            ? accountState.transferCode
                                            : '*'.repeat(
                                                  Math.max(
                                                      32,
                                                      accountState.transferCode.length || 48
                                                  )
                                              )}
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <button
                                            id="toggle-transfer-code-btn"
                                            type="button"
                                            onClick={() =>
                                                setRevealTransferCode(prev => !prev)
                                            }
                                            title={
                                                revealTransferCode
                                                    ? 'Ocultar protocolo'
                                                    : 'Mostrar protocolo'
                                            }
                                            aria-label={
                                                revealTransferCode
                                                    ? 'Ocultar protocolo'
                                                    : 'Mostrar protocolo'
                                            }
                                            className="btn-arcade w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center"
                                        >
                                            {revealTransferCode ? (
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className="w-4 h-4 text-amber-300"
                                                >
                                                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
                                                    <circle cx="12" cy="12" r="3" />
                                                </svg>
                                            ) : (
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className="w-4 h-4 text-slate-300"
                                                >
                                                    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a21.77 21.77 0 0 1 5.06-5.94" />
                                                    <path d="M9.9 4.24A10.94 10.94 0 0 1 12 5c6.5 0 10 7 10 7a21.8 21.8 0 0 1-3.17 4.49" />
                                                    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                                                    <line x1="2" y1="2" x2="22" y2="22" />
                                                </svg>
                                            )}
                                        </button>
                                        <button
                                            id="copy-transfer-code-btn"
                                            type="button"
                                            onClick={() => void onCopyTransferCode()}
                                            disabled={!accountState.transferCode}
                                            title="Copiar protocolo"
                                            aria-label="Copiar protocolo"
                                            className="btn-arcade w-9 h-9 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 flex items-center justify-center text-sm font-bold"
                                        >
                                            {copiedTransferCode ? '✓' : '📋'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="p-3.5 rounded-2xl bg-amber-950/35 border border-amber-500/40 text-amber-100 text-xs leading-relaxed mb-4">
                            <div className="font-extrabold text-amber-300 mb-1">
                                ⚠️ Guarde em um local seguro!
                            </div>
                            <p>
                                É muito importante salvar este protocolo em um local seguro
                                e privado. Ele é único da sua conta, nunca muda e pode ser
                                usado para redefinir sua senha caso você a esqueça. Nunca
                                compartilhe este código com ninguém.
                            </p>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => setTransferCodeModalOpen(false)}
                                className="btn-arcade px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                            >
                                Fechar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {transferRecoveryMode && (
                <div
                    id="transfer-recovery-modal"
                    className="fixed inset-0 z-[58] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
                    onClick={() => setTransferRecoveryMode(null)}
                >
                    <div
                        className="bg-panel border-2 border-purple-500/60 rounded-3xl p-6 max-w-md w-full shadow-2xl glow-purple animate-pop-in"
                        onClick={e => e.stopPropagation()}
                    >
                        <h3 className="font-display text-lg font-bold text-white mb-1 flex items-center gap-2">
                            <span>🔐</span>
                            <span>Inserir Protocolo de Transferência</span>
                        </h3>
                        <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                            Cole abaixo o protocolo de transferência da sua conta. Após a
                            validação, você precisará definir uma nova senha obrigatória.
                        </p>
                        {recoveryErr && (
                            <div
                                role="alert"
                                className="mb-3 px-3 py-2 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs font-semibold"
                            >
                                ⚠️ {recoveryErr}
                            </div>
                        )}
                        <form onSubmit={onSubmitRecoveryCode} className="space-y-3">
                            <textarea
                                id="transfer-recovery-input"
                                required
                                rows={3}
                                autoComplete="off"
                                spellCheck={false}
                                placeholder="Cole aqui o seu protocolo de transferência"
                                value={recoveryInput}
                                onChange={e => setRecoveryInput(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-purple-400 focus:outline-none font-mono text-xs text-white placeholder-slate-500 resize-none"
                            />
                            <div className="flex justify-end gap-2 pt-1">
                                <button
                                    type="button"
                                    onClick={() => setTransferRecoveryMode(null)}
                                    disabled={recoveryBusy}
                                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                                >
                                    Cancelar
                                </button>
                                <button
                                    id="transfer-recovery-submit"
                                    type="submit"
                                    disabled={recoveryBusy}
                                    className="btn-arcade px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-extrabold"
                                >
                                    {recoveryBusy
                                        ? 'Validando...'
                                        : 'Validar Protocolo'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {mandatoryPasswordReset && (
                <div
                    id="mandatory-password-modal"
                    className="fixed inset-0 z-[59] flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
                >
                    <div className="bg-panel border-2 border-amber-400/70 rounded-3xl p-6 max-w-sm w-full shadow-2xl glow-gold animate-pop-in">
                        <div className="text-3xl mb-2">🔑</div>
                        <h3 className="font-display text-lg font-bold text-amber-300 mb-1">
                            Definir Nova Senha Obrigatória
                        </h3>
                        <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                            Protocolo validado para{' '}
                            <span className="text-white font-extrabold">
                                {mandatoryPasswordReset.nickname}
                            </span>
                            . Para concluir o acesso, você precisa criar uma nova senha
                            que substituirá a antiga. Seu protocolo de transferência
                            continuará o mesmo.
                        </p>
                        {mandatoryErr && (
                            <div
                                role="alert"
                                className="mb-3 px-3 py-2 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs font-semibold"
                            >
                                ⚠️ {mandatoryErr}
                            </div>
                        )}
                        <form
                            onSubmit={onSubmitMandatoryPassword}
                            className="space-y-3"
                        >
                            <input
                                id="mandatory-new-password"
                                type="password"
                                required
                                minLength={6}
                                autoComplete="new-password"
                                placeholder="Nova senha (mín. 6 caracteres)"
                                value={mandatoryNewPass}
                                onChange={e => setMandatoryNewPass(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none text-sm text-white"
                            />
                            <input
                                id="mandatory-confirm-password"
                                type="password"
                                required
                                minLength={6}
                                autoComplete="new-password"
                                placeholder="Confirmar nova senha"
                                value={mandatoryConfPass}
                                onChange={e => setMandatoryConfPass(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none text-sm text-white"
                            />
                            <button
                                id="mandatory-password-submit"
                                type="submit"
                                disabled={mandatoryBusy}
                                className="btn-arcade w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-extrabold text-sm shadow-lg"
                            >
                                {mandatoryBusy
                                    ? 'Salvando nova senha...'
                                    : 'Salvar Nova Senha e Entrar'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {resetAccountOpen && (
                <div
                    id="reset-account-modal"
                    className="fixed inset-0 z-[57] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                    onClick={() => setResetAccountModalOpen(false)}
                >
                    <div
                        className="bg-panel border-2 border-rose-500/60 rounded-3xl p-6 max-w-sm w-full shadow-2xl glow-crimson animate-pop-in"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="text-3xl mb-2">⚠️</div>
                        <h3 className="font-display text-lg font-bold text-rose-300 mb-2">
                            Resetar Conta?
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-3">
                            Esta ação apagará permanentemente seus Fragmentos, melhorias
                            permanentes, cartas descobertas e recordes na nuvem.
                        </p>
                        <p className="text-xs text-rose-200 font-bold mb-2">
                            Para confirmar, digite a palavra{' '}
                            <span className="px-1.5 py-0.5 rounded bg-rose-950 border border-rose-500/60 text-rose-300">
                                DELETAR
                            </span>{' '}
                            abaixo:
                        </p>
                        {resetErr && (
                            <div
                                role="alert"
                                className="mb-3 px-3 py-2 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs font-semibold"
                            >
                                ⚠️ {resetErr}
                            </div>
                        )}
                        <input
                            id="reset-account-input"
                            type="text"
                            autoComplete="off"
                            placeholder="Digite DELETAR"
                            value={resetWord}
                            onChange={e => setResetWord(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-rose-500/50 focus:border-rose-400 focus:outline-none text-sm text-white font-bold tracking-wider mb-4 placeholder-slate-500"
                        />
                        <div className="flex justify-end gap-2.5">
                            <button
                                type="button"
                                onClick={() => setResetAccountModalOpen(false)}
                                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs sm:text-sm"
                            >
                                Cancelar
                            </button>
                            <button
                                id="reset-account-confirm"
                                type="button"
                                onClick={onConfirmReset}
                                disabled={resetBusy || resetWord.trim() !== 'DELETAR'}
                                className="btn-arcade px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs sm:text-sm shadow-lg"
                            >
                                {resetBusy ? 'Resetando...' : '🗑️ Resetar Conta'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {audioOpen && (
                <div
                    id="audio-popover"
                    onClick={e => e.stopPropagation()}
                    className="fixed top-14 right-3 sm:right-6 z-50 w-72 bg-panel/95 backdrop-blur-md border border-purple-500/50 rounded-2xl p-4 shadow-2xl glow-purple animate-pop-in"
                >
                    <div className="flex items-center justify-between mb-3">
                        <span className="font-display font-bold text-sm text-white flex items-center gap-1.5">
                            🎵 Controle de Áudio
                        </span>
                        <button
                            type="button"
                            onClick={() => setAudioPopoverOpen(false)}
                            className="text-slate-400 hover:text-white text-xs px-2 py-0.5 rounded-lg bg-slate-800"
                        >
                            ✕
                        </button>
                    </div>
                    <div className="text-[11px] text-purple-300 bg-slate-900/80 border border-slate-800 rounded-lg px-2.5 py-1.5 mb-3 truncate">
                        {MusicEngine.getCurrentTrackLabel()}
                    </div>
                    <div className="space-y-3 mb-4">
                        <div>
                            <div className="flex justify-between text-xs text-slate-300 mb-1">
                                <span>🎼 Música Tema</span>
                                <span className="font-bold text-cyan-300">
                                    {Math.round(saveData.musicVol * 100)}%
                                </span>
                            </div>
                            <input
                                type="range"
                                min={0}
                                max={100}
                                value={Math.round(saveData.musicVol * 100)}
                                onChange={e =>
                                    setMusicVolume(Number(e.target.value) / 100)
                                }
                                className="w-full accent-purple-500 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
                            />
                        </div>
                        <div>
                            <div className="flex justify-between text-xs text-slate-300 mb-1">
                                <span>⚡ Efeitos (SFX)</span>
                                <span className="font-bold text-amber-300">
                                    {Math.round(saveData.sfxVol * 100)}%
                                </span>
                            </div>
                            <input
                                type="range"
                                min={0}
                                max={100}
                                value={Math.round(saveData.sfxVol * 100)}
                                onChange={e =>
                                    setSfxVolume(Number(e.target.value) / 100)
                                }
                                className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
                            />
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={toggleMuteAudio}
                        className="btn-arcade w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white flex items-center justify-center gap-2"
                    >
                        {saveData.muted ? '🔊 Desmutar Tudo' : '🔇 Mutar Tudo'}
                    </button>
                </div>
            )}

            {cardVfx && (
                <div
                    id="card-vfx-overlay"
                    className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none"
                >
                    <div
                        key={cardVfx.id}
                        className="relative flex items-center justify-center"
                    >
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div
                                className={`w-28 h-28 rounded-full border-4 ${cardVfx.card.upgraded ? 'border-amber-400' : 'border-purple-400'} animate-ring-big`}
                            />
                        </div>
                        <div
                            className={`animate-card-vfx px-6 py-4 rounded-3xl bg-slate-900/95 border-2 ${cardVfx.card.upgraded ? 'border-amber-400' : 'border-purple-400'} backdrop-blur-md shadow-2xl text-center`}
                        >
                            <div className="text-5xl mb-1.5">{cardVfx.card.icon}</div>
                            <div className="font-display font-black text-lg text-white">
                                {cardVfx.card.name}
                                {cardVfx.card.upgraded ? ' +1' : ''}
                            </div>
                            <div className="text-xs font-bold mt-1 text-cyan-300">
                                {cardVfx.subtitle}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div
                id="toast-container"
                className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 pointer-events-none"
            >
                {toasts.map(t => {
                    const cls =
                        t.color === 'emerald'
                            ? 'bg-emerald-950/95 border-emerald-400/70 text-emerald-200'
                            : t.color === 'rose'
                              ? 'bg-rose-950/95 border-rose-400/70 text-rose-200'
                              : t.color === 'amber'
                                ? 'bg-amber-950/95 border-amber-400/70 text-amber-200'
                                : 'bg-purple-950/95 border-purple-400/70 text-purple-200';
                    return (
                        <div
                            key={t.id}
                            className={`animate-pop-in px-4 py-2.5 rounded-2xl border shadow-2xl text-xs font-bold backdrop-blur-md max-w-xs ${cls}`}
                        >
                            {t.message}
                        </div>
                    );
                })}
            </div>
        </>
    );
}

import { MusicEngine } from '@/audio/music-engine';
import { SoundFX } from '@/audio/sound-fx';
import { CARD_DEFS } from '@/data/cards';
import { MOVES } from '@/data/moves';
import { RELIC_POOL } from '@/data/relics';
import {
    defaultSave,
    getMaxDeckSize,
    getMaxRelicSize,
    getPlayerMaxPieces,
    getRelicDesc,
    sanitizeSaveData,
    writeLocalSave
} from '@/state/save-utils';
import { scheduleCloudSync } from '@/systems/account-service';
import {
    AccountState,
    CardDef,
    CardInstance,
    CardVfxState,
    FloatingTextItem,
    LeaderboardEntry,
    MoveKey,
    PieceChoiceConfig,
    RelicDef,
    RelicInstance,
    RunState,
    SaveData,
    ScreenId,
    ToastItem
} from '@/types/game';

export type AccountActionMode = 'nickname' | 'password' | null;
export type TransferRecoveryMode = 'login' | 'change_password' | null;

export interface MandatoryPasswordResetState {
    transferCode: string;
    nickname: string;
    requireCurrentOwner: boolean;
}

export interface ConfirmModalConfig {
    icon: string;
    title: string;
    desc: string;
    confirmLabel: string;
    onConfirm: () => void;
}

export interface GameSnapshot {
    versionTick: number;
    currentScreen: ScreenId;
    saveData: SaveData;
    accountState: AccountState;
    runState: RunState | null;
    deckOpen: boolean;
    relicsOpen: boolean;
    talkOpen: boolean;
    skillInfoOpen: boolean;
    battleHistoryOpen: boolean;
    activeEffectsOpen: boolean;
    rankingOpen: boolean;
    leaderboardLoading: boolean;
    leaderboardError: string;
    leaderboardEntries: LeaderboardEntry[];
    blacksmithOpen: boolean;
    blacksmithTab: 'cards' | 'relics';
    merchantSellOpen: boolean;
    merchantSellTab: 'cards' | 'relics';
    discardCardOpen: boolean;
    discardRelicOpen: boolean;
    pieceChoice: PieceChoiceConfig | null;
    confirmModal: ConfirmModalConfig | null;
    drawerOpen: boolean;
    accountModal: AccountActionMode;
    transferCodeModalOpen: boolean;
    transferCodeLoading: boolean;
    transferCodeError: string;
    transferRecoveryMode: TransferRecoveryMode;
    mandatoryPasswordReset: MandatoryPasswordResetState | null;
    resetAccountOpen: boolean;
    audioOpen: boolean;
    toasts: ToastItem[];
    floatingTexts: FloatingTextItem[];
    cardVfx: CardVfxState | null;
    screenShake: boolean;
}

let uidSeq = 1;

export function generateUid(): number {
    uidSeq += 1;
    return Date.now() * 1000 + (uidSeq % 1000);
}

export const gameStore: GameSnapshot = {
    versionTick: 0,
    currentScreen: 'auth',
    saveData: sanitizeSaveData(defaultSave),
    accountState: {
        ready: false,
        loggedIn: false,
        uid: null,
        nickname: '',
        nickKey: '',
        loginAlias: '',
        countryCode: 'UN',
        transferCode: '',
        authTab: 'login',
        busy: false,
        error: ''
    },
    runState: null,
    deckOpen: false,
    relicsOpen: false,
    talkOpen: false,
    skillInfoOpen: false,
    battleHistoryOpen: false,
    activeEffectsOpen: false,
    rankingOpen: false,
    leaderboardLoading: false,
    leaderboardError: '',
    leaderboardEntries: [],
    blacksmithOpen: false,
    blacksmithTab: 'cards',
    merchantSellOpen: false,
    merchantSellTab: 'cards',
    discardCardOpen: false,
    discardRelicOpen: false,
    pieceChoice: null,
    confirmModal: null,
    drawerOpen: false,
    accountModal: null,
    transferCodeModalOpen: false,
    transferCodeLoading: false,
    transferCodeError: '',
    transferRecoveryMode: null,
    mandatoryPasswordReset: null,
    resetAccountOpen: false,
    audioOpen: false,
    toasts: [],
    floatingTexts: [],
    cardVfx: null,
    screenShake: false
};

let cachedSnapshot: GameSnapshot = { ...gameStore };
const listeners = new Set<() => void>();

export function notifyStore(): void {
    gameStore.versionTick += 1;
    cachedSnapshot = {
        ...gameStore,
        saveData: {
            ...gameStore.saveData,
            discoveredCards: [...gameStore.saveData.discoveredCards],
            starterCards: [...gameStore.saveData.starterCards],
            upgrades: { ...gameStore.saveData.upgrades }
        },
        accountState: { ...gameStore.accountState },
        leaderboardEntries: [...gameStore.leaderboardEntries],
        runState: gameStore.runState
            ? {
                  ...gameStore.runState,
                  relics: [...gameStore.runState.relics],
                  cards: [...gameStore.runState.cards],
                  playerPieces: { ...gameStore.runState.playerPieces },
                  bossPieces: { ...gameStore.runState.bossPieces },
                  playerHistory: [...gameStore.runState.playerHistory],
                  battleLog: [...gameStore.runState.battleLog],
                  chest: gameStore.runState.chest
                      ? { ...gameStore.runState.chest }
                      : null,
                  merchant: gameStore.runState.merchant
                      ? {
                            ...gameStore.runState.merchant,
                            relicItems: [...gameStore.runState.merchant.relicItems],
                            cardItems: [...gameStore.runState.merchant.cardItems]
                        }
                      : null
              }
            : null,
        toasts: [...gameStore.toasts],
        floatingTexts: [...gameStore.floatingTexts]
    };
    listeners.forEach(fn => fn());
}

export function subscribeGameStore(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export function getGameSnapshot(): GameSnapshot {
    return cachedSnapshot;
}

export function applySaveData(raw: unknown): void {
    const clean = sanitizeSaveData(raw);
    gameStore.saveData = clean;
    SoundFX.muted = Boolean(clean.muted);
    SoundFX.sfxVol = typeof clean.sfxVol === 'number' ? clean.sfxVol : 0.6;
    MusicEngine.musicVol = typeof clean.musicVol === 'number' ? clean.musicVol : 0.35;
}

export function persistSave(immediate = false): void {
    gameStore.saveData = sanitizeSaveData(gameStore.saveData);
    writeLocalSave(gameStore.accountState.uid, gameStore.saveData);
    if (gameStore.accountState.loggedIn) {
        scheduleCloudSync(
            gameStore.saveData,
            true,
            gameStore.accountState.nickname,
            gameStore.accountState.countryCode,
            immediate
        );
    }
}

export function markCardDiscovered(cardId: string): void {
    if (!cardId) return;
    if (!gameStore.saveData.discoveredCards.includes(cardId)) {
        gameStore.saveData.discoveredCards.push(cardId);
        persistSave();
    }
}

export function showToast(
    message: string,
    color: 'purple' | 'emerald' | 'rose' | 'amber' = 'purple'
): void {
    const id = generateUid();
    gameStore.toasts = [...gameStore.toasts.slice(-4), { id, message, color }];
    notifyStore();
    setTimeout(() => {
        gameStore.toasts = gameStore.toasts.filter(t => t.id !== id);
        notifyStore();
    }, 2600);
}

export function spawnFloatingText(
    target: 'boss' | 'player' | 'coins',
    text: string,
    colorClasses = 'text-amber-300'
): void {
    const id = generateUid();
    gameStore.floatingTexts = [
        ...gameStore.floatingTexts,
        { id, target, text, colorClasses }
    ];
    notifyStore();
    setTimeout(() => {
        gameStore.floatingTexts = gameStore.floatingTexts.filter(f => f.id !== id);
        notifyStore();
    }, 1050);
}

let shakeTimeout: ReturnType<typeof setTimeout> | null = null;

export function triggerScreenShake(): void {
    if (shakeTimeout) clearTimeout(shakeTimeout);
    gameStore.screenShake = false;
    notifyStore();
    setTimeout(() => {
        gameStore.screenShake = true;
        notifyStore();
        shakeTimeout = setTimeout(() => {
            gameStore.screenShake = false;
            notifyStore();
        }, 420);
    }, 10);
}

export function playCardVfx(card: CardInstance, subtitle: string): void {
    const id = generateUid();
    gameStore.cardVfx = { id, card, subtitle };
    notifyStore();
    setTimeout(() => {
        if (gameStore.cardVfx && gameStore.cardVfx.id === id) {
            gameStore.cardVfx = null;
            notifyStore();
        }
    }, 900);
}

export function makeCardInstance(def: CardDef, isNew = false): CardInstance {
    markCardDiscovered(def.id);
    return {
        ...def,
        uid: generateUid(),
        upgraded: false,
        isNew
    };
}

export function randomCardInstance(
    excludeIds: string[] = [],
    isNew = true
): CardInstance {
    const pool = CARD_DEFS.filter(c => !excludeIds.includes(c.id));
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return makeCardInstance(picked, isNew);
}

export function randomRelicInstance(isNew = true): RelicInstance {
    const ownedIds = gameStore.runState
        ? gameStore.runState.relics.map(r => r.id)
        : [];
    const unowned = RELIC_POOL.filter(r => !ownedIds.includes(r.id));
    const pool = unowned.length > 0 ? unowned : RELIC_POOL;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return {
        ...picked,
        uid: generateUid(),
        upgraded: false,
        isNew
    };
}

export function checkDeckOverflow(): void {
    const run = gameStore.runState;
    if (!run) return;
    const max = getMaxDeckSize(gameStore.saveData);
    if (run.cards.length > max) {
        gameStore.discardCardOpen = true;
    } else {
        run.cards.forEach(c => {
            c.isNew = false;
        });
        gameStore.discardCardOpen = false;
    }
    notifyStore();
}

export function addCardsToRun(newCards: CardInstance[]): void {
    const run = gameStore.runState;
    if (!run || !newCards || newCards.length === 0) return;
    newCards.forEach(c => {
        markCardDiscovered(c.id);
        run.cards.push({
            ...c,
            uid: c.uid || generateUid(),
            upgraded: Boolean(c.upgraded),
            isNew: true
        });
    });
    checkDeckOverflow();
}

export function discardCardFromOverflow(uid: number): void {
    const run = gameStore.runState;
    if (!run) return;
    const idx = run.cards.findIndex(c => c.uid === uid);
    if (idx !== -1) {
        const removed = run.cards.splice(idx, 1)[0];
        SoundFX.click();
        showToast(`Descartou: ${removed.icon} ${removed.name}`, 'rose');
    }
    if (run.cards.length > getMaxDeckSize(gameStore.saveData)) {
        gameStore.discardCardOpen = true;
    } else {
        run.cards.forEach(c => {
            c.isNew = false;
        });
        gameStore.discardCardOpen = false;
    }
    notifyStore();
}

export function openPieceChoiceModal(config: PieceChoiceConfig): void {
    gameStore.pieceChoice = config;
    notifyStore();
}

export function selectPieceChoice(moveKey: MoveKey): void {
    const active = gameStore.pieceChoice;
    if (!active || !MOVES[moveKey]) return;
    gameStore.pieceChoice = null;
    SoundFX.click();
    notifyStore();
    active.onPick(moveKey);
}

export function cancelPieceChoice(): void {
    const active = gameStore.pieceChoice;
    gameStore.pieceChoice = null;
    SoundFX.click();
    notifyStore();
    if (active && active.onCancel) active.onCancel();
}

export function checkRelicOverflow(): void {
    const run = gameStore.runState;
    if (!run) return;
    const max = getMaxRelicSize(gameStore.saveData);
    if (run.relics.length > max) {
        gameStore.discardRelicOpen = true;
    } else {
        run.relics.forEach(r => {
            r.isNew = false;
        });
        gameStore.discardRelicOpen = false;
    }
    notifyStore();
}

function finalizeAddRelic(relicObj: RelicInstance): void {
    const run = gameStore.runState;
    if (!run) return;
    run.relics.push(relicObj);
    if (
        gameStore.currentScreen === 'combat' &&
        relicObj.id === 'master_seal' &&
        relicObj.chosenMove
    ) {
        const bonus = relicObj.upgraded ? 2 : 1;
        run.playerPieces[relicObj.chosenMove] += bonus;
    }
    checkRelicOverflow();
}

export function addRelicToRun(newRelic: RelicDef & Partial<RelicInstance>): void {
    const run = gameStore.runState;
    if (!run || !newRelic) return;
    const relicObj: RelicInstance = {
        ...newRelic,
        uid: newRelic.uid || generateUid(),
        upgraded: Boolean(newRelic.upgraded),
        isNew: true,
        chosenMove: newRelic.chosenMove
    };

    if (relicObj.id === 'master_seal' && !relicObj.chosenMove) {
        const pMax = getPlayerMaxPieces(gameStore.saveData, run);
        const bonus = relicObj.upgraded ? 2 : 1;
        openPieceChoiceModal({
            title: `${relicObj.icon} ${relicObj.name}`,
            subtitle: `Escolha qual peça receberá +${bonus} na quantidade máxima:`,
            allowCancel: false,
            getButtonNote: mKey => `Máx: ${pMax[mKey]} → ${pMax[mKey] + bonus}`,
            onPick: mKey => {
                relicObj.chosenMove = mKey;
                if (run.chest && run.chest.pickedReward) {
                    run.chest.pickedReward.desc = getRelicDesc(relicObj);
                }
                showToast(
                    `🎖️ ${MOVES[mKey].emoji} ${MOVES[mKey].name} ganhou +${bonus} no limite máximo!`,
                    'amber'
                );
                finalizeAddRelic(relicObj);
            }
        });
        return;
    }
    finalizeAddRelic(relicObj);
}

export function discardRelicFromOverflow(uid: number): void {
    const run = gameStore.runState;
    if (!run) return;
    const idx = run.relics.findIndex(r => r.uid === uid);
    if (idx !== -1) {
        const removed = run.relics.splice(idx, 1)[0];
        SoundFX.click();
        showToast(`Descartou relíquia: ${removed.icon} ${removed.name}`, 'rose');
    }
    if (run.relics.length > getMaxRelicSize(gameStore.saveData)) {
        gameStore.discardRelicOpen = true;
    } else {
        run.relics.forEach(r => {
            r.isNew = false;
        });
        gameStore.discardRelicOpen = false;
    }
    notifyStore();
}

export function setDeckModalOpen(open: boolean): void {
    if (open && (!gameStore.runState || gameStore.runState.isAnimating)) return;
    if (open) SoundFX.click();
    gameStore.deckOpen = open;
    notifyStore();
}

export function setRelicsModalOpen(open: boolean): void {
    if (open && !gameStore.runState) return;
    if (open) SoundFX.click();
    gameStore.relicsOpen = open;
    notifyStore();
}

export function setTalkModalOpen(open: boolean): void {
    if (open && (!gameStore.runState || gameStore.runState.isAnimating)) return;
    if (open) SoundFX.click();
    gameStore.talkOpen = open;
    notifyStore();
}

export function setSkillInfoModalOpen(open: boolean): void {
    if (open && !gameStore.runState) return;
    if (open) SoundFX.click();
    gameStore.skillInfoOpen = open;
    notifyStore();
}

export function setBattleHistoryModalOpen(open: boolean): void {
    if (open && !gameStore.runState) return;
    if (open) SoundFX.click();
    gameStore.battleHistoryOpen = open;
    notifyStore();
}

export function setActiveEffectsModalOpen(open: boolean): void {
    if (open && !gameStore.runState) return;
    if (open) SoundFX.click();
    gameStore.activeEffectsOpen = open;
    notifyStore();
}

export function setRankingModalOpen(open: boolean): void {
    if (open) SoundFX.click();
    gameStore.rankingOpen = open;
    notifyStore();
}

export function setBlacksmithModalOpen(open: boolean): void {
    if (open && !gameStore.runState) return;
    if (open) SoundFX.click();
    gameStore.blacksmithOpen = open;
    notifyStore();
}

export function setBlacksmithTab(tab: 'cards' | 'relics'): void {
    gameStore.blacksmithTab = tab;
    SoundFX.click();
    notifyStore();
}

export function setMerchantSellModalOpen(open: boolean): void {
    if (open && !gameStore.runState) return;
    if (open) SoundFX.click();
    gameStore.merchantSellOpen = open;
    notifyStore();
}

export function setMerchantSellTab(tab: 'cards' | 'relics'): void {
    gameStore.merchantSellTab = tab;
    SoundFX.click();
    notifyStore();
}

export function setAudioPopoverOpen(open: boolean): void {
    MusicEngine.unlockAndStart();
    gameStore.audioOpen = open;
    notifyStore();
}

export function setMusicVolume(val: number): void {
    MusicEngine.unlockAndStart();
    const clamped = Math.max(0, Math.min(1, Math.round(val * 100) / 100));
    MusicEngine.musicVol = clamped;
    gameStore.saveData.musicVol = clamped;
    persistSave();
    notifyStore();
}

export function setSfxVolume(val: number): void {
    MusicEngine.unlockAndStart();
    const clamped = Math.max(0, Math.min(1, Math.round(val * 100) / 100));
    SoundFX.sfxVol = clamped;
    gameStore.saveData.sfxVol = clamped;
    persistSave();
    notifyStore();
}

export function toggleMuteAudio(): void {
    MusicEngine.unlockAndStart();
    const next = !gameStore.saveData.muted;
    SoundFX.muted = next;
    gameStore.saveData.muted = next;
    persistSave();
    if (!next) SoundFX.click();
    notifyStore();
}

export function setAccountDrawerOpen(open: boolean): void {
    if (open) SoundFX.click();
    gameStore.drawerOpen = open;
    notifyStore();
}

export function setAccountActionModal(mode: AccountActionMode): void {
    if (mode) {
        SoundFX.click();
        gameStore.drawerOpen = false;
    }
    gameStore.accountModal = mode;
    notifyStore();
}

export function setTransferCodeModalOpen(open: boolean): void {
    if (open) {
        SoundFX.click();
        gameStore.drawerOpen = false;
    }
    gameStore.transferCodeModalOpen = open;
    if (!open) {
        gameStore.transferCodeError = '';
    }
    notifyStore();
}

export function setTransferRecoveryMode(mode: TransferRecoveryMode): void {
    if (mode) {
        SoundFX.click();
        gameStore.accountModal = null;
        gameStore.drawerOpen = false;
    }
    gameStore.transferRecoveryMode = mode;
    notifyStore();
}

export function setMandatoryPasswordReset(
    config: MandatoryPasswordResetState | null
): void {
    gameStore.mandatoryPasswordReset = config;
    notifyStore();
}

export function setResetAccountModalOpen(open: boolean): void {
    if (open) {
        SoundFX.click();
        gameStore.drawerOpen = false;
    }
    gameStore.resetAccountOpen = open;
    notifyStore();
}

export function closeConfirmModal(): void {
    gameStore.confirmModal = null;
    notifyStore();
}

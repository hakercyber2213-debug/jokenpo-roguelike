import { MusicEngine } from '@/audio/music-engine';
import { SoundFX } from '@/audio/sound-fx';
import { CARD_DEFS } from '@/data/cards';
import { RELIC_POOL } from '@/data/relics';
import { UPGRADE_DEFS, getUpgradeCost } from '@/data/upgrades';
import {
    defaultSave,
    getCardForgeCost,
    getCardSellPrice,
    getMerchantDiscount,
    getRelicForgeCost,
    getRelicSellPrice,
    getRelicVal,
    writeLocalSave
} from '@/state/save-utils';
import {
    UserProfileDoc,
    changeAccountNickname,
    changeAccountPassword,
    completeTransferWithNewPassword,
    ensureTransferCode,
    fetchLeaderboard,
    flushCloudSave,
    loginWithNickname,
    logoutCloudAccount,
    registerWithNickname,
    resetCloudAccountProgress,
    verifyTransferProtocol
} from '@/systems/account-service';
import { awardPlayerCoins, startBossBattle } from '@/systems/combat-system';
import {
    addCardsToRun,
    addRelicToRun,
    applySaveData,
    closeConfirmModal,
    gameStore,
    makeCardInstance,
    markCardDiscovered,
    notifyStore,
    persistSave,
    randomCardInstance,
    randomRelicInstance,
    showToast
} from '@/systems/store';
import { MerchantRelicItem, RunRewards, ScreenId, UpgradeId } from '@/types/game';

export function goToScreen(screen: ScreenId): void {
    SoundFX.click();
    if (!gameStore.accountState.loggedIn && screen !== 'auth') {
        gameStore.currentScreen = 'auth';
        MusicEngine.setTheme('menu');
        notifyStore();
        return;
    }
    if (
        screen === 'menu' ||
        screen === 'select_char' ||
        screen === 'shop' ||
        screen === 'card_shop' ||
        screen === 'auth'
    ) {
        MusicEngine.setTheme('menu');
    }
    gameStore.currentScreen = screen;
    notifyStore();
    if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

export function promptAbandonRun(): void {
    SoundFX.click();
    gameStore.confirmModal = {
        icon: '⚠️',
        title: 'Abandonar Run?',
        desc: 'Você receberá os Fragmentos acumulados até agora.',
        confirmLabel: 'Confirmar',
        onConfirm: () => {
            closeConfirmModal();
            handleDefeat();
        }
    };
    notifyStore();
}

export function calculateRewards(isVictory = false): RunRewards {
    const run = gameStore.runState;
    if (!run) {
        return {
            baseBonus: 0,
            roundsCount: 0,
            damageCount: 0,
            bossesCount: 0,
            fromRounds: 0,
            fromDamage: 0,
            fromBosses: 0,
            fromChests: 0,
            greedPct: 0,
            greedBonus: 0,
            total: 0
        };
    }
    const baseBonus = isVictory ? 120 : 18;
    const roundsCount = Math.max(0, run.roundsWon - (run.rewardedRoundsWon || 0));
    const damageCount = Math.max(
        0,
        run.totalDamageDealt - (run.rewardedDamageDealt || 0)
    );
    const bossesCount = Math.max(
        0,
        run.bossesDefeated - (run.rewardedBossesDefeated || 0)
    );
    const chestsCount = Math.max(
        0,
        (run.bonusFragments || 0) - (run.rewardedBonusFragments || 0)
    );
    const fromRounds = roundsCount * 4;
    const fromDamage = Math.floor(damageCount / 25);
    const fromBosses = bossesCount * 28;
    const fromChests = chestsCount;
    const subtotal = baseBonus + fromRounds + fromDamage + fromBosses + fromChests;
    const greedPct =
        gameStore.saveData.upgrades.greed * 15 +
        getRelicVal(run, 'fragment_blade', 25, 40, 0);
    const greedBonus = Math.round(subtotal * (greedPct / 100));

    return {
        baseBonus,
        roundsCount,
        damageCount,
        bossesCount,
        fromRounds,
        fromDamage,
        fromBosses,
        fromChests,
        greedPct,
        greedBonus,
        total: subtotal + greedBonus
    };
}

export function handleDefeat(): void {
    const run = gameStore.runState;
    if (!run) return;
    SoundFX.gameOver();
    MusicEngine.setTheme('menu');
    const reward = calculateRewards(false);
    gameStore.saveData.fragments += reward.total;
    persistSave();
    run.defeatReward = reward;
    gameStore.currentScreen = 'defeat';
    notifyStore();
}

export function handleBossDefeated(): void {
    const run = gameStore.runState;
    if (!run) return;
    run.bossesDefeated += 1;
    SoundFX.bossDefeat();

    if (run.floor === 6 && !run.endlessMode) {
        gameStore.saveData.victories += 1;
        const reward = calculateRewards(true);
        gameStore.saveData.fragments += reward.total;
        run.rewardedRoundsWon = run.roundsWon;
        run.rewardedDamageDealt = run.totalDamageDealt;
        run.rewardedBossesDefeated = run.bossesDefeated;
        run.rewardedBonusFragments = run.bonusFragments || 0;
        persistSave();
        run.victoryReward = reward;
        SoundFX.victory();
        MusicEngine.setTheme('menu');
        gameStore.currentScreen = 'victory';
        notifyStore();
        return;
    }

    const shoeCoins = getRelicVal(run, 'magnetic_horseshoe', 15, 25, 0);
    const shoeFrags = getRelicVal(run, 'magnetic_horseshoe', 10, 18, 0);
    const baseChestCoins = 15 + run.floor * 5 + shoeCoins;
    const extraFrag = 25 + run.floor * 6 + shoeFrags;
    const extraCoins = 25 + run.floor * 5;
    run.chest = {
        opened: false,
        guaranteedCoins: baseChestCoins,
        extraFrag,
        extraCoins,
        pickedReward: null
    };
    gameStore.currentScreen = 'chest';
    MusicEngine.setTheme('merchant');
    notifyStore();
}

export function continueEndlessMode(): void {
    const run = gameStore.runState;
    if (!run) return;
    SoundFX.click();
    run.endlessMode = true;
    run.playerHp = Math.min(
        run.playerMaxHp,
        run.playerHp + Math.round(run.playerMaxHp * 0.5)
    );
    openMerchant();
}

export function openBossChest(): void {
    const run = gameStore.runState;
    if (!run || !run.chest || run.chest.opened) return;
    run.chest.opened = true;
    awardPlayerCoins(run.chest.guaranteedCoins);
    SoundFX.chestOpen();
    notifyStore();
}

export function chooseChestReward(
    type: 'fragments' | 'coins' | 'relic' | 'card'
): void {
    const run = gameStore.runState;
    if (!run || !run.chest || !run.chest.opened || run.chest.pickedReward) return;
    SoundFX.buy();
    if (type === 'fragments') {
        run.bonusFragments += run.chest.extraFrag;
        run.chest.pickedReward = {
            icon: '💎',
            title: `+${run.chest.extraFrag} Fragmentos`,
            desc: 'Guardados para o final da sua run!'
        };
    } else if (type === 'coins') {
        awardPlayerCoins(run.chest.extraCoins);
        run.chest.pickedReward = {
            icon: '🪙',
            title: `+${run.chest.extraCoins} Moedas`,
            desc: 'Adicionadas à sua carteira!'
        };
    } else if (type === 'relic') {
        const rel = randomRelicInstance(true);
        run.chest.pickedReward = {
            icon: rel.icon,
            title: `Relíquia: ${rel.name}`,
            desc: rel.desc
        };
        notifyStore();
        addRelicToRun(rel);
        return;
    } else if (type === 'card') {
        const card = randomCardInstance([], true);
        run.chest.pickedReward = {
            icon: card.icon,
            title: `Carta: ${card.name}`,
            desc: card.desc
        };
        notifyStore();
        addCardsToRun([card]);
        return;
    }
    notifyStore();
}

function pickMerchantRelics(disc: number): MerchantRelicItem[] {
    const ownedIds = gameStore.runState
        ? gameStore.runState.relics.map(r => r.id)
        : [];
    const unowned = RELIC_POOL.filter(r => !ownedIds.includes(r.id));
    const pool = unowned.length > 0 ? unowned : RELIC_POOL;
    return [...pool]
        .sort(() => Math.random() - 0.5)
        .slice(0, 2)
        .map(r => ({
            ...r,
            finalPrice: Math.round(r.price * disc),
            sold: false
        }));
}

export function openMerchant(): void {
    const run = gameStore.runState;
    if (!run) return;
    const disc = getMerchantDiscount(run);
    const pickRelics = pickMerchantRelics(disc);
    const pickCards = [...CARD_DEFS]
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map(c => {
            markCardDiscovered(c.id);
            return { ...c, finalPrice: Math.round(c.price * disc), sold: false };
        });

    run.merchant = {
        quote: 'Moedas brilhantes, cartas raras, relíquias e meu amigo Ferreiro ali nos fundos!',
        rerollCost: Math.round(15 * disc),
        healCost: Math.round(25 * disc),
        healUsed: false,
        relicItems: pickRelics,
        cardItems: pickCards
    };
    gameStore.currentScreen = 'merchant';
    MusicEngine.setTheme('merchant');
    notifyStore();
}

export function buyMerchantRelic(index: number): void {
    const run = gameStore.runState;
    if (!run || !run.merchant) return;
    const item = run.merchant.relicItems[index];
    if (!item || item.sold || run.coins < item.finalPrice) {
        SoundFX.error();
        return;
    }
    run.coins -= item.finalPrice;
    run.bet = Math.min(run.bet, run.coins);
    item.sold = true;
    SoundFX.buy();
    showToast(`Relíquia comprada: ${item.icon} ${item.name}`, 'purple');
    notifyStore();
    addRelicToRun(item);
}

export function buyMerchantCard(index: number): void {
    const run = gameStore.runState;
    if (!run || !run.merchant) return;
    const item = run.merchant.cardItems[index];
    if (!item || item.sold || run.coins < item.finalPrice) {
        SoundFX.error();
        return;
    }
    run.coins -= item.finalPrice;
    run.bet = Math.min(run.bet, run.coins);
    item.sold = true;
    SoundFX.buy();
    showToast(`Carta comprada: ${item.icon} ${item.name}`, 'emerald');
    notifyStore();
    addCardsToRun([makeCardInstance(item, true)]);
}

export function buyMerchantHeal(): void {
    const run = gameStore.runState;
    if (!run || !run.merchant) return;
    const m = run.merchant;
    if (m.healUsed || run.coins < m.healCost || run.playerHp >= run.playerMaxHp) {
        SoundFX.error();
        return;
    }
    run.coins -= m.healCost;
    run.bet = Math.min(run.bet, run.coins);
    m.healUsed = true;
    const heal = Math.round(run.playerMaxHp * 0.35);
    run.playerHp = Math.min(run.playerMaxHp, run.playerHp + heal);
    SoundFX.cardMagic();
    showToast(`+${heal} HP restaurado!`, 'emerald');
    notifyStore();
}

export function rerollMerchant(): void {
    const run = gameStore.runState;
    if (!run || !run.merchant) return;
    const m = run.merchant;
    if (run.coins < m.rerollCost) {
        SoundFX.error();
        return;
    }
    run.coins -= m.rerollCost;
    run.bet = Math.min(run.bet, run.coins);
    const disc = getMerchantDiscount(run);
    m.rerollCost += 8;
    m.relicItems = pickMerchantRelics(disc);
    m.cardItems = [...CARD_DEFS]
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map(c => {
            markCardDiscovered(c.id);
            return { ...c, finalPrice: Math.round(c.price * disc), sold: false };
        });
    SoundFX.click();
    notifyStore();
}

export function advanceToNextFloor(): void {
    const run = gameStore.runState;
    if (!run) return;
    gameStore.blacksmithOpen = false;
    gameStore.merchantSellOpen = false;
    SoundFX.click();
    startBossBattle(run.floor + 1);
}

export function sellMerchantCard(uid: number): void {
    const run = gameStore.runState;
    if (!run || gameStore.currentScreen !== 'merchant') return;
    const idx = run.cards.findIndex(c => c.uid === uid);
    if (idx === -1) return;
    const [card] = run.cards.splice(idx, 1);
    const value = getCardSellPrice(card);
    awardPlayerCoins(value);
    SoundFX.coinGain();
    showToast(
        `💰 Vendeu ${card.icon} ${card.name}${card.upgraded ? ' +1' : ''} por +${value} 🪙!`,
        'amber'
    );
    notifyStore();
}

export function sellMerchantRelic(uid: number): void {
    const run = gameStore.runState;
    if (!run || gameStore.currentScreen !== 'merchant') return;
    const idx = run.relics.findIndex(r => r.uid === uid);
    if (idx === -1) return;
    const [relic] = run.relics.splice(idx, 1);
    const value = getRelicSellPrice(relic);
    awardPlayerCoins(value);
    SoundFX.coinGain();
    showToast(
        `💰 Vendeu ${relic.icon} ${relic.name}${relic.upgraded ? ' +1' : ''} por +${value} 🪙!`,
        'amber'
    );
    notifyStore();
}

export function forgeCard(uid: number): void {
    const run = gameStore.runState;
    if (!run) return;
    const card = run.cards.find(c => c.uid === uid);
    if (!card || card.upgraded) return;
    const cost = getCardForgeCost(run, card);
    if (run.coins < cost) {
        SoundFX.error();
        return;
    }
    run.coins -= cost;
    run.bet = Math.min(run.bet, run.coins);
    card.upgraded = true;
    SoundFX.forge();
    showToast(`🔨 ${card.name} +1 forjada com sucesso!`, 'amber');
    notifyStore();
}

export function forgeRelic(uid: number): void {
    const run = gameStore.runState;
    if (!run) return;
    const relic = run.relics.find(r => r.uid === uid);
    if (!relic || relic.upgraded) return;
    const cost = getRelicForgeCost(run);
    if (run.coins < cost) {
        SoundFX.error();
        return;
    }
    run.coins -= cost;
    run.bet = Math.min(run.bet, run.coins);
    relic.upgraded = true;
    SoundFX.forge();
    showToast(`🔨 ${relic.name} +1 forjada com sucesso!`, 'amber');
    notifyStore();
}

export function buyUpgrade(id: UpgradeId): void {
    const def = UPGRADE_DEFS.find(u => u.id === id);
    if (!def) return;
    const lvl = gameStore.saveData.upgrades[id];
    if (lvl >= def.maxLevel) return;
    const cost = getUpgradeCost(def, lvl);
    if (gameStore.saveData.fragments < cost) {
        SoundFX.error();
        showToast('Fragmentos insuficientes!', 'rose');
        return;
    }
    gameStore.saveData.fragments -= cost;
    gameStore.saveData.upgrades[id] += 1;
    persistSave();
    SoundFX.buy();
    showToast(`${def.name} Nv. ${lvl + 1}!`, 'emerald');
    notifyStore();
}

export function buyStarterCard(cardId: string): void {
    const def = CARD_DEFS.find(c => c.id === cardId);
    if (!def) return;
    if (!gameStore.saveData.discoveredCards.includes(cardId)) {
        SoundFX.error();
        return;
    }
    if (gameStore.saveData.starterCards.includes(cardId)) {
        SoundFX.error();
        return;
    }
    if (gameStore.saveData.starterCards.length >= 3) {
        SoundFX.error();
        showToast('Limite máximo de 3 cartas iniciais!', 'rose');
        return;
    }
    if (gameStore.saveData.fragments < def.fragPrice) {
        SoundFX.error();
        showToast('Fragmentos insuficientes!', 'rose');
        return;
    }
    gameStore.saveData.fragments -= def.fragPrice;
    gameStore.saveData.starterCards.push(cardId);
    persistSave();
    SoundFX.buy();
    showToast(`Carta inicial equipada: ${def.icon} ${def.name}`, 'emerald');
    notifyStore();
}

export function refundStarterCard(cardId: string): void {
    const idx = gameStore.saveData.starterCards.indexOf(cardId);
    if (idx === -1) return;
    const def = CARD_DEFS.find(c => c.id === cardId);
    gameStore.saveData.starterCards.splice(idx, 1);
    if (def) gameStore.saveData.fragments += def.fragPrice;
    persistSave();
    SoundFX.click();
    showToast(`Reembolsado: +${def ? def.fragPrice : 0} 💎`, 'purple');
    notifyStore();
}

export function setAuthTab(tab: 'login' | 'register'): void {
    if (gameStore.accountState.busy) return;
    SoundFX.click();
    gameStore.accountState.authTab = tab;
    gameStore.accountState.error = '';
    notifyStore();
}

export function applyAuthenticatedProfile(profile: UserProfileDoc): void {
    gameStore.accountState.ready = true;
    gameStore.accountState.loggedIn = true;
    gameStore.accountState.uid = profile.uid;
    gameStore.accountState.nickname = profile.nickname;
    gameStore.accountState.nickKey = profile.nickKey;
    gameStore.accountState.loginAlias = profile.loginAlias;
    gameStore.accountState.countryCode = profile.countryCode;
    gameStore.accountState.transferCode = profile.transferCode;
    gameStore.accountState.error = '';
    applySaveData(profile.saveData);
    writeLocalSave(profile.uid, gameStore.saveData);
    if (gameStore.currentScreen === 'auth') {
        gameStore.currentScreen = 'menu';
        MusicEngine.setTheme('menu');
    }
    notifyStore();
}

export function applySignedOutState(errorMsg = ''): void {
    gameStore.accountState.ready = true;
    gameStore.accountState.loggedIn = false;
    gameStore.accountState.uid = null;
    gameStore.accountState.nickname = '';
    gameStore.accountState.nickKey = '';
    gameStore.accountState.loginAlias = '';
    gameStore.accountState.countryCode = 'UN';
    gameStore.accountState.transferCode = '';
    gameStore.accountState.error = errorMsg;
    gameStore.runState = null;
    gameStore.drawerOpen = false;
    gameStore.rankingOpen = false;
    gameStore.battleHistoryOpen = false;
    gameStore.activeEffectsOpen = false;
    gameStore.merchantSellOpen = false;
    gameStore.leaderboardEntries = [];
    gameStore.leaderboardError = '';
    gameStore.accountModal = null;
    gameStore.transferCodeModalOpen = false;
    gameStore.transferCodeLoading = false;
    gameStore.transferCodeError = '';
    gameStore.resetAccountOpen = false;
    applySaveData(defaultSave);
    gameStore.currentScreen = 'auth';
    MusicEngine.setTheme('menu');
    notifyStore();
}

export async function openTransferCodeModal(): Promise<void> {
    if (!gameStore.accountState.loggedIn) return;
    SoundFX.click();
    gameStore.drawerOpen = false;
    gameStore.transferCodeModalOpen = true;
    gameStore.transferCodeError = '';
    if (gameStore.accountState.transferCode) {
        gameStore.transferCodeLoading = false;
        notifyStore();
        return;
    }
    gameStore.transferCodeLoading = true;
    notifyStore();
    const res = await ensureTransferCode();
    gameStore.transferCodeLoading = false;
    if (!res.ok || !res.transferCode) {
        gameStore.transferCodeError =
            res.error || 'Não foi possível carregar o protocolo de transferência.';
    } else {
        gameStore.accountState.transferCode = res.transferCode;
        gameStore.transferCodeError = '';
    }
    notifyStore();
}

export async function submitVerifyTransferProtocol(
    rawCode: string,
    mode: 'login' | 'change_password'
): Promise<{ ok: boolean; error?: string }> {
    const requireCurrentOwner = mode === 'change_password';
    const res = await verifyTransferProtocol(rawCode, requireCurrentOwner);
    if (!res.ok || !res.nickname || !res.transferCode) {
        SoundFX.error();
        return {
            ok: false,
            error: res.error || 'Protocolo de transferência inválido.'
        };
    }
    gameStore.transferRecoveryMode = null;
    gameStore.mandatoryPasswordReset = {
        transferCode: res.transferCode,
        nickname: res.nickname,
        requireCurrentOwner
    };
    SoundFX.buy();
    notifyStore();
    return { ok: true };
}

export async function submitMandatoryPasswordReset(
    newPassword: string,
    confirmPassword: string
): Promise<{ ok: boolean; error?: string }> {
    const active = gameStore.mandatoryPasswordReset;
    if (!active) {
        return { ok: false, error: 'Sessão de recuperação não encontrada.' };
    }
    const res = await completeTransferWithNewPassword(
        active.transferCode,
        newPassword,
        confirmPassword,
        active.requireCurrentOwner
    );
    if (!res.ok || !res.profile) {
        SoundFX.error();
        return {
            ok: false,
            error: res.error || 'Não foi possível definir a nova senha.'
        };
    }
    gameStore.mandatoryPasswordReset = null;
    gameStore.accountModal = null;
    gameStore.drawerOpen = false;
    applyAuthenticatedProfile(res.profile);
    SoundFX.buy();
    showToast(
        `Senha redefinida com sucesso! Bem-vindo(a), ${res.profile.nickname}!`,
        'emerald'
    );
    return { ok: true };
}

export async function refreshRanking(): Promise<void> {
    if (!gameStore.accountState.loggedIn) return;
    gameStore.leaderboardLoading = true;
    gameStore.leaderboardError = '';
    notifyStore();
    await flushCloudSave(true);
    const res = await fetchLeaderboard();
    gameStore.leaderboardLoading = false;
    if (!res.ok) {
        gameStore.leaderboardError =
            res.error || 'Erro ao carregar o ranque.';
    } else {
        gameStore.leaderboardEntries = res.entries;
        gameStore.leaderboardError = '';
    }
    notifyStore();
}

export async function openRankingModal(): Promise<void> {
    if (!gameStore.accountState.loggedIn) return;
    SoundFX.click();
    gameStore.rankingOpen = true;
    notifyStore();
    await refreshRanking();
}

export async function submitAuthForm(
    nickname: string,
    password: string,
    confirmPassword: string
): Promise<void> {
    if (gameStore.accountState.busy) return;
    MusicEngine.unlockAndStart();
    gameStore.accountState.busy = true;
    gameStore.accountState.error = '';
    notifyStore();

    if (gameStore.accountState.authTab === 'register') {
        const res = await registerWithNickname(nickname, password, confirmPassword);
        gameStore.accountState.busy = false;
        if (!res.ok) {
            SoundFX.error();
            gameStore.accountState.error = res.error || 'Erro ao criar conta.';
            notifyStore();
            return;
        }
        if (res.profile) {
            applyAuthenticatedProfile(res.profile);
        }
        SoundFX.buy();
        showToast(
            `Conta criada! Bem-vindo(a), ${res.nickname || nickname.trim()}!`,
            'emerald'
        );
    } else {
        const res = await loginWithNickname(nickname, password);
        gameStore.accountState.busy = false;
        if (!res.ok) {
            SoundFX.error();
            gameStore.accountState.error = res.error || 'Erro ao entrar.';
            notifyStore();
            return;
        }
        SoundFX.buy();
        notifyStore();
    }
}

export async function submitChangeNickname(
    newNickname: string
): Promise<{ ok: boolean; error?: string }> {
    const res = await changeAccountNickname(
        newNickname,
        gameStore.accountState.nickname,
        gameStore.accountState.countryCode,
        gameStore.accountState.loggedIn
    );
    if (!res.ok) {
        SoundFX.error();
        return res;
    }
    const updated = res.nickname || newNickname.trim();
    gameStore.accountState.nickname = updated;
    gameStore.accountState.nickKey = updated.toLowerCase();
    gameStore.accountModal = null;
    SoundFX.buy();
    showToast(`Nickname alterado para ${updated}!`, 'emerald');
    notifyStore();
    return { ok: true };
}

export async function submitChangePassword(
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
): Promise<{ ok: boolean; error?: string }> {
    const res = await changeAccountPassword(
        currentPassword,
        newPassword,
        confirmPassword,
        gameStore.accountState.loggedIn
    );
    if (!res.ok) {
        SoundFX.error();
        return res;
    }
    gameStore.accountModal = null;
    SoundFX.buy();
    showToast('Senha atualizada com sucesso!', 'emerald');
    notifyStore();
    return { ok: true };
}

export async function submitResetAccount(
    confirmWord: string
): Promise<{ ok: boolean; error?: string }> {
    if (confirmWord.trim() !== 'DELETAR') {
        SoundFX.error();
        return {
            ok: false,
            error: 'Digite exatamente DELETAR para confirmar.'
        };
    }
    const res = await resetCloudAccountProgress(
        gameStore.accountState.loggedIn,
        gameStore.accountState.nickname,
        gameStore.accountState.countryCode
    );
    if (!res.ok || !res.cleanSave) {
        SoundFX.error();
        return {
            ok: false,
            error: res.error || 'Erro ao resetar conta.'
        };
    }
    applySaveData(res.cleanSave);
    writeLocalSave(gameStore.accountState.uid, gameStore.saveData);
    gameStore.runState = null;
    gameStore.resetAccountOpen = false;
    gameStore.currentScreen = 'menu';
    SoundFX.click();
    showToast('Progresso da conta resetado do zero!', 'rose');
    notifyStore();
    return { ok: true };
}

export async function handleLogoutAccount(): Promise<void> {
    SoundFX.click();
    gameStore.drawerOpen = false;
    notifyStore();
    await logoutCloudAccount(gameStore.accountState.loggedIn);
    showToast('Você saiu da conta.', 'purple');
}

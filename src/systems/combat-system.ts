import { MusicEngine } from '@/audio/music-engine';
import { SoundFX } from '@/audio/sound-fx';
import { BOSSES, pickBossLine } from '@/data/bosses';
import { CARD_DEFS } from '@/data/cards';
import { CHARACTERS } from '@/data/characters';
import { MOVES, MOVE_LIST } from '@/data/moves';
import {
    getDrawPowerMult,
    getPlayerAtk,
    getPlayerCrit,
    getPlayerMaxPieces,
    getPlayerSkipRegen,
    getRelicVal,
    hasRelic,
    hasUpgradedRelic
} from '@/state/save-utils';
import { handleBossDefeated, handleDefeat } from '@/systems/progression-system';
import {
    addCardsToRun,
    gameStore,
    generateUid,
    makeCardInstance,
    notifyStore,
    openPieceChoiceModal,
    persistSave,
    playCardVfx,
    randomCardInstance,
    setDeckModalOpen,
    setTalkModalOpen,
    showToast,
    spawnFloatingText,
    triggerScreenShake
} from '@/systems/store';
import {
    ActionKey,
    BattleLogEntry,
    CardDef,
    CardInstance,
    CharacterDef,
    MoveKey,
    ScaledBoss
} from '@/types/game';

function getBossIcon(bossId: string): string {
    switch (bossId) {
        case 'goblin':
            return '👺';
        case 'golem':
            return '🗿';
        case 'shadow':
            return '👤';
        case 'queen':
            return '👑';
        case 'illusionist':
            return '🎩';
        case 'cronos':
            return '⏳';
        default:
            return '⚡';
    }
}

function pushBattleLog(entry: BattleLogEntry): void {
    const run = gameStore.runState;
    if (!run) return;
    run.battleLog.push(entry);
}

export function clampBetToCoins(): void {
    const run = gameStore.runState;
    if (!run) return;
    const maxBet = Math.min(50, run.coins);
    if (maxBet <= 0) {
        run.bet = 0;
    } else if (run.bet > maxBet) {
        run.bet = maxBet;
    } else if (run.bet < 1) {
        run.bet = Math.min(3, maxBet);
    }
}

export function adjustBet(delta: number): void {
    const run = gameStore.runState;
    if (!run || run.isAnimating) return;
    const maxBet = Math.min(50, run.coins);
    const minBet = maxBet > 0 ? 1 : 0;
    const next = Math.max(minBet, Math.min(maxBet, run.bet + delta));
    if (next === run.bet) return;
    run.bet = next;
    SoundFX.click();
    notifyStore();
}

export function awardPlayerCoins(amount: number): { netCoins: number } {
    const run = gameStore.runState;
    if (!run || amount <= 0) return { netCoins: 0 };
    const hadZero = run.coins <= 0;
    run.coins += amount;
    if (hadZero && run.bet === 0) {
        run.bet = Math.min(3, run.coins);
    }
    return { netCoins: amount };
}

export function chargePlayerCoins(amount: number): { lostCoins: number } {
    const run = gameStore.runState;
    if (!run || amount <= 0 || run.coins <= 0) return { lostCoins: 0 };
    const lossMult = getRelicVal(run, 'amnesty_contract', 0.5, 0.25, 1.0);
    const adjusted = lossMult < 1 ? Math.floor(amount * lossMult) : amount;
    const lostCoins = Math.min(run.coins, Math.max(0, adjusted));
    run.coins -= lostCoins;
    clampBetToCoins();
    return { lostCoins };
}

export function getBossForFloor(floor: number): ScaledBoss {
    const index = (floor - 1) % BOSSES.length;
    const base = BOSSES[index];
    const loop = Math.floor((floor - 1) / BOSSES.length);
    const hpScale = loop === 0 ? 1 : 1 + loop * 0.65 + index * 0.12;
    const atkScale = loop === 0 ? 1 : 1 + loop * 0.35;
    const coinScale = loop === 0 ? 1 : 1 + loop * 0.4;
    const bagBonus = getRelicVal(gameStore.runState, 'bottomless_bag', 20, 35, 0);
    const pMax = getPlayerMaxPieces(gameStore.saveData, gameStore.runState);
    const highestPlayerMax = Math.max(pMax.rock, pMax.paper, pMax.scissors);
    const scaledMaxPieces = highestPlayerMax + (base.bonusPieces || 1) + loop * 2;
    const scaledSkipRegen = (base.skipRegen || 1) + loop;

    return {
        ...base,
        displayFloor: floor,
        displayName: loop > 0 ? `${base.name} (+${loop})` : base.name,
        scaledHp: Math.round(base.baseHp * hpScale),
        scaledAtk: Math.round(base.baseAtk * atkScale),
        scaledCoins: Math.round(base.baseCoins * coinScale) + bagBonus,
        scaledMaxPieces,
        scaledSkipRegen
    };
}

export function chooseBossTurnMove(): ActionKey {
    const run = gameStore.runState;
    if (!run) return 'rock';
    if (run.bossForcedMove) return run.bossForcedMove;
    const bp = run.bossPieces;
    const available = MOVE_LIST.filter(k => bp[k] > 0);
    if (available.length === 0) return 'skip';

    if (!run.bossStunned) {
        const totalLeft = bp.rock + bp.paper + bp.scissors;
        let skipChance = 0;
        if (totalLeft <= 2) skipChance = 0.45;
        else if (available.length === 1 && totalLeft <= 3) skipChance = 0.35;
        else if (available.length === 2 && totalLeft <= 4) skipChance = 0.2;
        if (skipChance > 0 && Math.random() < skipChance) return 'skip';
    }

    const ctx = {
        playerHistory: run.playerHistory,
        turnNumber: run.turnNumber,
        bossFury: run.bossFury,
        randomForced: run.bossRandomTurns > 0,
        bluffActive: run.bluffTurns > 0
    };
    for (let attempt = 0; attempt < 4; attempt++) {
        const pick = run.boss.chooseMove(ctx);
        if (available.includes(pick)) return pick;
    }
    return available[Math.floor(Math.random() * available.length)];
}

export function applyBossMaxPressureReveal(): boolean {
    const run = gameStore.runState;
    if (!run) return false;
    if (run.bossPressure >= 100) {
        run.exactReveal = true;
        if (run.nextBossMove === 'skip') {
            run.foresightHint =
                '🔥 PRESSÃO 100%: O Boss vai PULAR RODADA para recarregar!';
        } else {
            const m = MOVES[run.nextBossMove];
            run.foresightHint = `🔥 PRESSÃO 100%: Boss jogará ${m.emoji} ${m.name.toUpperCase()}!`;
        }
        return true;
    }
    return false;
}

export function triggerBossActiveSkill(): void {
    const run = gameStore.runState;
    if (!run) return;
    const b = run.boss;
    run.currentTaunt = b.dialogues.active[0];
    SoundFX.curse();

    let detail = b.activeDesc;
    if (b.id === 'goblin') {
        const stolen = Math.min(run.coins, 6);
        run.coins = Math.max(0, run.coins - stolen);
        run.bossCoins += stolen;
        clampBetToCoins();
        detail = `Roubou ${stolen} 🪙 de você.`;
        showToast(`👺 Goblin usou Mão Leve! Roubou ${stolen} 🪙!`, 'rose');
    } else if (b.id === 'golem') {
        run.petrifiedHand = true;
        detail = 'Petrificou sua mão (todas as opções viraram Pedra).';
        showToast('🗿 Golem petrificou sua mão! Só Pedra neste turno!', 'rose');
    } else if (b.id === 'shadow') {
        run.cursedMove = MOVE_LIST[Math.floor(Math.random() * 3)];
        detail = `Selou ${MOVES[run.cursedMove].emoji} ${MOVES[run.cursedMove].name}.`;
        showToast(
            `👤 Sombra selou ${MOVES[run.cursedMove].name} neste turno!`,
            'purple'
        );
    } else if (b.id === 'queen') {
        const drain = 14;
        run.playerHp = Math.max(1, run.playerHp - drain);
        run.bossHp = Math.min(run.bossMaxHp, run.bossHp + drain);
        triggerScreenShake();
        detail = `Drenou ${drain} HP de você e se curou.`;
        showToast(`👑 Rainha usou Dreno Carmesim (-${drain} HP)!`, 'rose');
    } else if (b.id === 'illusionist') {
        run.rulesInverted = true;
        run.rulesInvertedByBoss = true;
        detail = 'Inverteu as regras do Jokenpô.';
        showToast('🎩 Mago inverteu as regras do Jokenpô neste turno!', 'purple');
    } else if (b.id === 'cronos') {
        run.bossShield50 = true;
        run.cursedMove = MOVE_LIST[Math.floor(Math.random() * 3)];
        detail = `Ativou escudo (-50% dano) e selou ${MOVES[run.cursedMove].emoji} ${MOVES[run.cursedMove].name}.`;
        showToast(
            '⏳ Cronos ativou Paradoxo Temporal (50% escudo + selo)!',
            'purple'
        );
    }

    pushBattleLog({
        id: generateUid(),
        turn: run.turnNumber,
        kind: 'boss_skill',
        icon: getBossIcon(b.id),
        title: `${b.displayName}: ${b.activeName}`,
        detail
    });
}

export function prepareNextTurn(tickBossSkill = true): void {
    const run = gameStore.runState;
    if (!run) return;
    run.exactReveal = false;
    run.foresightHint = null;
    run.theaterDebuffTurn = false;

    if (tickBossSkill && !run.bossStunned) {
        run.bossActiveCdLeft -= 1;
        if (run.bossActiveCdLeft <= 0) {
            triggerBossActiveSkill();
            run.bossActiveCdLeft = run.boss.activeCd;
        }
    }

    run.nextBossMove = chooseBossTurnMove();

    if (!applyBossMaxPressureReveal()) {
        const thirdEyeChance = getRelicVal(run, 'third_eye', 0.15, 0.28, 0);
        if (thirdEyeChance > 0 && Math.random() < thirdEyeChance) {
            const actual = run.nextBossMove;
            run.foresightHint =
                actual === 'skip'
                    ? '👁️ Intuição: Alta chance do Boss PULAR RODADA!'
                    : `👁️ Intuição: Alta chance do Boss jogar ${MOVES[actual].emoji} ${MOVES[actual].name}!`;
        }
    }
}

export function startBossBattle(floor: number): void {
    const run = gameStore.runState;
    if (!run) return;

    if (floor > 1 && hasRelic(run, 'endless_flask')) {
        const pct = getRelicVal(run, 'endless_flask', 0.15, 0.25, 0);
        const heal = Math.round(run.playerMaxHp * pct);
        run.playerHp = Math.min(run.playerMaxHp, run.playerHp + heal);
        showToast(`🧪 Frasco Infinito curou +${heal} HP!`, 'emerald');
    }

    const pMax = getPlayerMaxPieces(gameStore.saveData, run);
    const bossObj = getBossForFloor(floor);
    run.floor = floor;
    run.boss = bossObj;
    run.bossHp = bossObj.scaledHp;
    run.bossMaxHp = bossObj.scaledHp;
    run.bossAtk = bossObj.scaledAtk;
    run.bossCoins = bossObj.scaledCoins;
    run.bossFury = false;
    const monocleChance = getRelicVal(run, 'sage_monocle', 0.4, 0.8, 0);
    run.bossPassiveRevealed = monocleChance > 0 && Math.random() < monocleChance;
    run.bossActiveRevealed = false;
    run.bossActiveCdLeft = bossObj.activeCd + getRelicVal(run, 'astrolabe', 1, 2, 0);
    run.turnNumber = 1;
    run.combo = 0;
    run.drawsInFight = 0;
    run.firstWinDone = false;
    run.skillUsesLeft = getRelicVal(run, 'hero_medallion', 2, 3, 1);
    run.theaterUsed = false;
    run.theaterDebuffTurn = false;

    run.playerPieces = {
        rock: pMax.rock,
        paper: pMax.paper,
        scissors: pMax.scissors
    };
    run.bossMaxPieces = bossObj.scaledMaxPieces;
    run.bossSkipRegen = bossObj.scaledSkipRegen;
    run.bossPieces = {
        rock: bossObj.scaledMaxPieces,
        paper: bossObj.scaledMaxPieces,
        scissors: bossObj.scaledMaxPieces
    };
    run.bossHandRevealTurns = 0;
    run.drawStreak = 0;
    run.playerPressure = 0;
    run.bossPressure = 0;
    run.playerLossStreak = 0;
    run.bossLossStreak = 0;

    run.petrifiedHand = false;
    run.cursedMove = null;
    run.rulesInverted = false;
    run.rulesInvertedByBoss = false;
    run.bossShield50 = false;
    run.bossStunned = false;
    run.bossForcedMove = null;
    run.bossRandomTurns = 0;
    run.bluffTurns = 0;
    run.bossWeakTurns = 0;
    run.shadowThiefTurns = 0;
    run.tempAtkBonus = 0;
    run.tempCritBonusTurn = 0;
    run.loadedDiceCritDmgBonus = 0;
    run.nullifyActive = false;
    run.reflectActive = false;
    run.powerFlameMult = 0;
    run.loadedDiceActive = false;
    run.goldenDrawTurns = 0;
    run.vampireFangMult = 0;
    run.safeBetMult = 0;
    run.doubleBetActive = false;
    run.stunBellActive = false;
    run.stunBellBonusDmg = 0;
    run.wildJokerActive = false;
    run.wildJokerCrit = false;

    run.playerHistory = [];
    run.battleLog = [];
    run.lastClash = null;
    run.currentTaunt = pickBossLine(bossObj, 'intro');
    run.playerSpeech = null;
    run.prevRoundSnapshot = null;
    run.isAnimating = false;
    gameStore.battleHistoryOpen = false;
    gameStore.activeEffectsOpen = false;
    gameStore.merchantSellOpen = false;

    if (floor > gameStore.saveData.bestFloor) {
        gameStore.saveData.bestFloor = floor;
        persistSave();
    }

    if (run.bossPassiveRevealed) {
        showToast('🧐 Monóculo do Sábio revelou a passiva do Boss!', 'purple');
    }

    clampBetToCoins();
    prepareNextTurn(false);
    gameStore.currentScreen = 'combat';
    MusicEngine.setTheme(bossObj.id);
    notifyStore();

    const markedCount = getRelicVal(run, 'marked_deck', 1, 2, 0);
    if (markedCount > 0) {
        const gained: CardInstance[] = [];
        for (let i = 0; i < markedCount; i++) gained.push(randomCardInstance());
        showToast(`🃏 Baralho Marcado: +${markedCount} carta(s)!`, 'purple');
        addCardsToRun(gained);
    }
}

export function createNewRun(charId: CharacterDef['id']): void {
    SoundFX.click();
    const char = CHARACTERS.find(c => c.id === charId) || CHARACTERS[0];
    const maxHp = char.hp + gameStore.saveData.upgrades.vitality * 15;
    const startCoins = char.coins + gameStore.saveData.upgrades.wallet * 8;
    gameStore.saveData.totalRuns += 1;
    persistSave();

    const starterDeck = gameStore.saveData.starterCards
        .map(id => CARD_DEFS.find(c => c.id === id))
        .filter((def): def is CardDef => Boolean(def))
        .map(def => makeCardInstance(def, false));

    const placeholderBoss = getBossForFloor(1);

    gameStore.runState = {
        character: char,
        floor: 1,
        endlessMode: false,
        playerHp: maxHp,
        playerMaxHp: maxHp,
        baseAtk: char.atk + gameStore.saveData.upgrades.strength * 3,
        baseCrit: char.crit + gameStore.saveData.upgrades.crit * 5,
        coins: startCoins,
        bet: Math.min(3, startCoins),
        phoenixUsed: false,
        relics: [],
        cards: starterDeck,
        roundsWon: 0,
        totalDamageDealt: 0,
        bossesDefeated: 0,
        bonusFragments: 0,
        rewardedRoundsWon: 0,
        rewardedDamageDealt: 0,
        rewardedBossesDefeated: 0,
        rewardedBonusFragments: 0,
        boss: placeholderBoss,
        bossHp: placeholderBoss.scaledHp,
        bossMaxHp: placeholderBoss.scaledHp,
        bossAtk: placeholderBoss.scaledAtk,
        bossCoins: placeholderBoss.scaledCoins,
        bossFury: false,
        bossPassiveRevealed: false,
        bossActiveRevealed: false,
        bossActiveCdLeft: placeholderBoss.activeCd,
        turnNumber: 1,
        combo: 0,
        drawsInFight: 0,
        firstWinDone: false,
        skillUsesLeft: 1,
        theaterUsed: false,
        theaterDebuffTurn: false,
        playerPieces: { rock: 3, paper: 3, scissors: 3 },
        bossPieces: { rock: 4, paper: 4, scissors: 4 },
        bossMaxPieces: 4,
        bossSkipRegen: 1,
        bossHandRevealTurns: 0,
        drawStreak: 0,
        playerPressure: 0,
        bossPressure: 0,
        playerLossStreak: 0,
        bossLossStreak: 0,
        petrifiedHand: false,
        cursedMove: null,
        rulesInverted: false,
        rulesInvertedByBoss: false,
        bossShield50: false,
        bossStunned: false,
        bossForcedMove: null,
        bossRandomTurns: 0,
        bluffTurns: 0,
        bluffCritBonus: 20,
        bossWeakTurns: 0,
        shadowThiefTurns: 0,
        shadowThiefAtkBonus: 8,
        shadowThiefBossMult: 0.7,
        tempAtkBonus: 0,
        tempCritBonusTurn: 0,
        loadedDiceCritDmgBonus: 0,
        nullifyActive: false,
        reflectActive: false,
        powerFlameMult: 0,
        loadedDiceActive: false,
        goldenDrawTurns: 0,
        vampireFangMult: 0,
        safeBetMult: 0,
        doubleBetActive: false,
        stunBellActive: false,
        stunBellBonusDmg: 0,
        wildJokerActive: false,
        wildJokerCrit: false,
        playerHistory: [],
        battleLog: [],
        lastClash: null,
        currentTaunt: '',
        playerSpeech: null,
        foresightHint: null,
        exactReveal: false,
        nextBossMove: 'rock',
        prevRoundSnapshot: null,
        isAnimating: false,
        chest: null,
        merchant: null
    };

    startBossBattle(1);
}

export function checkBossFuryTrigger(): void {
    const run = gameStore.runState;
    if (!run) return;
    if (
        run.boss.id === 'cronos' &&
        !run.bossFury &&
        run.bossHp > 0 &&
        run.bossHp <= run.bossMaxHp * 0.45
    ) {
        run.bossFury = true;
        run.currentTaunt =
            'MODO FÚRIA ATIVADO! O RELÓGIO ACELERA PARA O SEU FIM!';
        SoundFX.curse();
        triggerScreenShake();
        MusicEngine.setTheme('cronos_fury');
        showToast('⏳ Cronos entrou em MODO FÚRIA (+35% ATK)!', 'rose');
        pushBattleLog({
            id: generateUid(),
            turn: run.turnNumber,
            kind: 'boss_skill',
            icon: '🔥',
            title: `${run.boss.displayName}: Modo Fúria`,
            detail: 'Entrou em Modo Fúria (+35% ATK e leitura mais agressiva).'
        });
    }
}

export function useCharacterSkill(): void {
    const run = gameStore.runState;
    if (!run || run.isAnimating || run.skillUsesLeft <= 0) return;
    const c = run.character;
    run.skillUsesLeft -= 1;
    SoundFX.cardMagic();

    let bossDied = false;
    let skillDetail = c.skillDesc;
    if (c.id === 'knight') {
        run.nullifyActive = true;
        run.reflectActive = true;
        skillDetail = 'Bloqueia e reflete o próximo ataque sofrido.';
        showToast(
            '🛡️ Bastião Inabalável: bloqueia e reflete o próximo ataque!',
            'emerald'
        );
    } else if (c.id === 'archer') {
        const dmg = Math.round(getPlayerAtk(run) * 1.8);
        run.bossHp = Math.max(0, run.bossHp - dmg);
        run.totalDamageDealt += dmg;
        run.exactReveal = true;
        if (run.nextBossMove === 'skip') {
            run.foresightHint = '🎯 TIRO CERTEIRO: Boss vai PULAR RODADA!';
            skillDetail = `Causou ${dmg} de dano e revelou: Boss vai Pular Rodada.`;
        } else {
            const m = MOVES[run.nextBossMove];
            run.foresightHint = `🎯 TIRO CERTEIRO: Boss jogará ${m.emoji} ${m.name.toUpperCase()}!`;
            skillDetail = `Causou ${dmg} de dano e revelou: ${m.emoji} ${m.name}.`;
        }
        SoundFX.crit();
        triggerScreenShake();
        spawnFloatingText('boss', `-${dmg} 🎯`, 'text-amber-300 text-xl');
        if (run.bossHp <= 0) bossDied = true;
    } else if (c.id === 'mage') {
        const c1 = randomCardInstance();
        const c2 = randomCardInstance();
        run.bossHp = Math.max(0, run.bossHp - 15);
        run.totalDamageDealt += 15;
        skillDetail = `Causou 15 de dano e gerou ${c1.name} e ${c2.name}.`;
        spawnFloatingText('boss', '-15 ✨', 'text-purple-300 text-xl');
        showToast(`🧙 Sifão Arcano: +${c1.name} e +${c2.name}!`, 'purple');
        addCardsToRun([c1, c2]);
        if (run.bossHp <= 0) bossDied = true;
    } else if (c.id === 'rogue') {
        const stolen = Math.min(run.bossCoins, 15);
        run.bossCoins -= stolen;
        awardPlayerCoins(stolen);
        run.doubleBetActive = true;
        skillDetail = `Roubou ${stolen} 🪙 e ativou 2x aposta neste turno.`;
        SoundFX.coinGain();
        showToast(
            `🗡️ Saque Sombrio: roubou ${stolen} 🪙 e 2x aposta no próximo turno!`,
            'emerald'
        );
    } else if (c.id === 'monk') {
        const heal = Math.round(run.playerMaxHp * 0.3);
        run.playerHp = Math.min(run.playerMaxHp, run.playerHp + heal);
        run.petrifiedHand = false;
        run.cursedMove = null;
        run.rulesInverted = false;
        run.rulesInvertedByBoss = false;
        run.goldenDrawTurns = Math.max(run.goldenDrawTurns, 2);
        skillDetail = `Curou +${heal} HP, purificou debuffs e vence empates (2 turnos).`;
        spawnFloatingText('player', `+${heal} HP ☯️`, 'text-emerald-300 text-lg');
        showToast(
            `☯️ Palma do Equilíbrio: +${heal} HP, purificado e vence empates (2 turnos)!`,
            'emerald'
        );
    }

    pushBattleLog({
        id: generateUid(),
        turn: run.turnNumber,
        kind: 'player_skill',
        icon: c.skillIcon,
        title: c.skillName,
        detail: skillDetail
    });

    if (c.id === 'archer' || c.id === 'mage') {
        checkBossFuryTrigger();
    }

    notifyStore();
    if (bossDied) setTimeout(() => handleBossDefeated(), 550);
}

export function sendPlayerPhrase(idx: number): void {
    const run = gameStore.runState;
    if (!run) return;
    setTalkModalOpen(false);
    const phrase = run.character.phrases[idx];
    if (!phrase) return;
    SoundFX.talk();
    run.playerSpeech = phrase.text;

    if (hasRelic(run, 'theater_mask')) {
        run.theaterDebuffTurn = true;
        const healAmt = getRelicVal(run, 'theater_mask', 5, 10, 0);
        const debuffPct = hasUpgradedRelic(run, 'theater_mask') ? 25 : 15;
        if (!run.theaterUsed) {
            run.theaterUsed = true;
            run.playerHp = Math.min(run.playerMaxHp, run.playerHp + healAmt);
            spawnFloatingText(
                'player',
                `+${healAmt} HP 🎭`,
                'text-emerald-300 text-sm'
            );
        }
        showToast(
            `🎭 Máscara Teatral: ATK do Boss -${debuffPct}% neste turno!`,
            'purple'
        );
    }

    notifyStore();

    setTimeout(() => {
        if (!gameStore.runState || gameStore.currentScreen !== 'combat') return;
        const reply =
            gameStore.runState.boss.dialogues.replies[phrase.cat] ||
            pickBossLine(gameStore.runState.boss, 'intro');
        gameStore.runState.currentTaunt = reply;
        notifyStore();
    }, 420);

    setTimeout(() => {
        if (gameStore.runState && gameStore.runState.playerSpeech === phrase.text) {
            gameStore.runState.playerSpeech = null;
            notifyStore();
        }
    }, 3200);
}

export function useMagicCard(uid: number): void {
    const run = gameStore.runState;
    if (!run || run.isAnimating || gameStore.currentScreen !== 'combat') return;
    const idx = run.cards.findIndex(c => c.uid === uid);
    if (idx === -1) return;
    const card = run.cards[idx];
    const up = Boolean(card.upgraded);

    if (card.id === 'piece_recharge_one') {
        setDeckModalOpen(false);
        const pMax = getPlayerMaxPieces(gameStore.saveData, run);
        openPieceChoiceModal({
            title: `${card.icon} ${card.name}${up ? ' +1' : ''}`,
            subtitle: `Escolha qual peça recarregar em +${up ? 2 : 1} (até o limite):`,
            allowCancel: true,
            getButtonNote: mKey => `Você: ${run.playerPieces[mKey]}/${pMax[mKey]}`,
            onPick: mKey => executeMagicCard(uid, mKey),
            onCancel: () => setDeckModalOpen(true)
        });
        return;
    }

    if (card.id === 'piece_steal') {
        setDeckModalOpen(false);
        const pMax = getPlayerMaxPieces(gameStore.saveData, run);
        openPieceChoiceModal({
            title: `${card.icon} ${card.name}${up ? ' +1' : ''}`,
            subtitle: `Escolha qual peça roubar do Boss (até +${up ? 2 : 1}, respeitando seu limite):`,
            allowCancel: true,
            getButtonNote: mKey => {
                const yours = `Você: ${run.playerPieces[mKey]}/${pMax[mKey]}`;
                const boss =
                    run.bossHandRevealTurns > 0
                        ? `Boss: ${run.bossPieces[mKey]}`
                        : 'Boss: ?';
                return `${yours} • ${boss}`;
            },
            onPick: mKey => executeMagicCard(uid, mKey),
            onCancel: () => setDeckModalOpen(true)
        });
        return;
    }

    executeMagicCard(uid, null);
}

export function executeMagicCard(
    uid: number,
    chosenMove: MoveKey | null = null
): void {
    const run = gameStore.runState;
    if (!run || run.isAnimating || gameStore.currentScreen !== 'combat') return;
    const idx = run.cards.findIndex(c => c.uid === uid);
    if (idx === -1) return;
    const card = run.cards[idx];
    const up = Boolean(card.upgraded);
    gameStore.deckOpen = false;

    const clockChance = getRelicVal(run, 'broken_clock', 0.2, 0.35, 0);
    const preserved = clockChance > 0 && Math.random() < clockChance;
    if (!preserved) run.cards.splice(idx, 1);
    else showToast('⏱️ Relógio Quebrado preservou sua carta!', 'purple');

    run.isAnimating = true;
    run.currentTaunt = pickBossLine(run.boss, 'playerCard');
    let bossDied = false;
    let pendingNewCards: CardInstance[] | null = null;
    let sub = 'Ativada!';

    switch (card.id) {
        case 'magnifier':
            run.bossPassiveRevealed = true;
            if (up) {
                run.bossHp = Math.max(0, run.bossHp - 12);
                run.totalDamageDealt += 12;
                sub = 'Passiva revelada + 12 Dano!';
                if (run.bossHp <= 0) bossDied = true;
            } else {
                sub = `Passiva revelada: ${run.boss.passiveName}!`;
            }
            SoundFX.cardMagic();
            break;
        case 'spyglass':
            run.bossActiveRevealed = true;
            if (up) {
                run.bossActiveCdLeft += 1;
                sub = 'Ativa revelada + CD Boss +1t!';
            } else {
                sub = `Ativa revelada: ${run.boss.activeName} (CD: ${run.bossActiveCdLeft})!`;
            }
            SoundFX.cardMagic();
            break;
        case 'regen': {
            const heal = Math.round(run.playerMaxHp * (up ? 0.55 : 0.35));
            run.playerHp = Math.min(run.playerMaxHp, run.playerHp + heal);
            sub = `+${heal} HP Restaurado!`;
            SoundFX.cardMagic();
            break;
        }
        case 'true_strike': {
            const dmg = Math.round(getPlayerAtk(run) * (up ? 1.8 : 1.2));
            run.bossHp = Math.max(0, run.bossHp - dmg);
            run.totalDamageDealt += dmg;
            sub = `-${dmg} Dano Garantido!`;
            SoundFX.cardStrike();
            triggerScreenShake();
            if (run.bossHp <= 0) bossDied = true;
            break;
        }
        case 'rewind': {
            const s = run.prevRoundSnapshot;
            if (s) {
                const wasFury = run.bossFury;
                run.playerHp = s.playerHp;
                run.bossHp = s.bossHp;
                run.coins = s.coins;
                clampBetToCoins();
                run.bossCoins = s.bossCoins;
                run.combo = s.combo;
                run.turnNumber = s.turnNumber;
                run.roundsWon = s.roundsWon;
                run.totalDamageDealt = s.totalDamageDealt;
                run.bossFury = s.bossFury;
                run.bossActiveCdLeft = s.bossActiveCdLeft;
                run.drawsInFight = s.drawsInFight;
                run.firstWinDone = s.firstWinDone;
                run.skillUsesLeft = s.skillUsesLeft;
                run.phoenixUsed = s.phoenixUsed;
                run.theaterUsed = s.theaterUsed;
                run.theaterDebuffTurn = s.theaterDebuffTurn;
                run.petrifiedHand = s.petrifiedHand;
                run.cursedMove = s.cursedMove;
                run.rulesInverted = s.rulesInverted;
                run.rulesInvertedByBoss = s.rulesInvertedByBoss;
                run.bossShield50 = s.bossShield50;
                run.bossStunned = s.bossStunned;
                run.bossForcedMove = s.bossForcedMove;
                run.bossRandomTurns = s.bossRandomTurns;
                run.bluffTurns = s.bluffTurns;
                run.bluffCritBonus = s.bluffCritBonus;
                run.bossWeakTurns = s.bossWeakTurns;
                run.shadowThiefTurns = s.shadowThiefTurns;
                run.shadowThiefAtkBonus = s.shadowThiefAtkBonus;
                run.shadowThiefBossMult = s.shadowThiefBossMult;
                run.tempAtkBonus = s.tempAtkBonus;
                run.tempCritBonusTurn = s.tempCritBonusTurn;
                run.loadedDiceCritDmgBonus = s.loadedDiceCritDmgBonus;
                run.nullifyActive = s.nullifyActive;
                run.reflectActive = s.reflectActive;
                run.powerFlameMult = s.powerFlameMult;
                run.loadedDiceActive = s.loadedDiceActive;
                run.goldenDrawTurns = s.goldenDrawTurns;
                run.vampireFangMult = s.vampireFangMult;
                run.safeBetMult = s.safeBetMult;
                run.doubleBetActive = s.doubleBetActive;
                run.stunBellActive = s.stunBellActive;
                run.stunBellBonusDmg = s.stunBellBonusDmg;
                run.wildJokerActive = s.wildJokerActive;
                run.wildJokerCrit = s.wildJokerCrit;
                run.playerPieces = { ...s.playerPieces };
                run.bossPieces = { ...s.bossPieces };
                run.bossMaxPieces = s.bossMaxPieces;
                run.bossSkipRegen = s.bossSkipRegen;
                run.bossHandRevealTurns = s.bossHandRevealTurns;
                run.drawStreak = s.drawStreak;
                run.playerPressure = s.playerPressure;
                run.bossPressure = s.bossPressure;
                run.playerLossStreak = s.playerLossStreak;
                run.bossLossStreak = s.bossLossStreak;
                run.nextBossMove = s.nextBossMove;
                run.exactReveal = s.exactReveal;
                run.foresightHint = s.foresightHint;
                run.playerHistory = [...s.playerHistory];
                run.battleLog = [...s.battleLog];
                run.lastClash = null;
                run.prevRoundSnapshot = null;
                if (wasFury && !run.bossFury) MusicEngine.setTheme(run.boss.id);
            }
            if (up) run.playerHp = Math.min(run.playerMaxHp, run.playerHp + 15);
            sub = up ? 'Round revertido +15 HP!' : 'Último round revertido!';
            SoundFX.cardMagic();
            break;
        }
        case 'nullify':
            run.nullifyActive = true;
            if (up) run.playerHp = Math.min(run.playerMaxHp, run.playerHp + 15);
            sub = up ? 'Próximo dano anulado +15 HP!' : 'Próximo dano anulado!';
            SoundFX.cardMagic();
            break;
        case 'oracle':
            run.exactReveal = true;
            if (up) run.tempCritBonusTurn += 25;
            if (run.nextBossMove === 'skip') {
                run.foresightHint = '🔮 ORÁCULO: Boss vai PULAR RODADA!';
                sub = up
                    ? 'Boss: Pular Rodada (+25% Crít)!'
                    : 'Boss vai Pular Rodada!';
            } else {
                const bm = MOVES[run.nextBossMove];
                run.foresightHint = `🔮 ORÁCULO: Boss vai jogar ${bm.emoji} ${bm.name.toUpperCase()}!`;
                sub = up
                    ? `Boss: ${bm.name} (+25% Crít)!`
                    : `Boss jogará ${bm.name}!`;
            }
            SoundFX.cardMagic();
            break;
        case 'power_flame':
            run.powerFlameMult = Math.max(run.powerFlameMult, up ? 2.75 : 2.0);
            sub = up
                ? 'Próximo golpe vencedor: 2.75x Dano!'
                : 'Próximo golpe vencedor: 2x Dano!';
            SoundFX.cardMagic();
            break;
        case 'purify': {
            const heal = up ? 30 : 15;
            run.petrifiedHand = false;
            run.cursedMove = null;
            run.rulesInverted = false;
            run.rulesInvertedByBoss = false;
            run.playerHp = Math.min(run.playerMaxHp, run.playerHp + heal);
            sub = `Debuffs removidos +${heal} HP!`;
            SoundFX.cardMagic();
            break;
        }
        case 'scissor_fingers':
            run.bossForcedMove = 'scissors';
            run.nextBossMove = 'scissors';
            run.exactReveal = true;
            run.foresightHint = `⛓️ FORÇADO: Boss jogará ${MOVES.scissors.emoji} TESOURA neste turno!`;
            if (up) {
                run.bossHp = Math.max(0, run.bossHp - 10);
                run.totalDamageDealt += 10;
                if (run.bossHp <= 0) bossDied = true;
            }
            sub = up
                ? 'Boss: TESOURA (-10 HP)!'
                : 'Boss forçado a jogar TESOURA!';
            SoundFX.cardMagic();
            break;
        case 'rock_curse':
            run.bossForcedMove = 'rock';
            run.nextBossMove = 'rock';
            run.exactReveal = true;
            run.foresightHint = `⛓️ FORÇADO: Boss jogará ${MOVES.rock.emoji} PEDRA neste turno!`;
            if (up) {
                run.bossHp = Math.max(0, run.bossHp - 10);
                run.totalDamageDealt += 10;
                if (run.bossHp <= 0) bossDied = true;
            }
            sub = up ? 'Boss: PEDRA (-10 HP)!' : 'Boss forçado a jogar PEDRA!';
            SoundFX.cardMagic();
            break;
        case 'paper_bind':
            run.bossForcedMove = 'paper';
            run.nextBossMove = 'paper';
            run.exactReveal = true;
            run.foresightHint = `⛓️ FORÇADO: Boss jogará ${MOVES.paper.emoji} PAPEL neste turno!`;
            if (up) {
                run.bossHp = Math.max(0, run.bossHp - 10);
                run.totalDamageDealt += 10;
                if (run.bossHp <= 0) bossDied = true;
            }
            sub = up ? 'Boss: PAPEL (-10 HP)!' : 'Boss forçado a jogar PAPEL!';
            SoundFX.cardMagic();
            break;
        case 'invert_mirror':
            run.rulesInverted = !run.rulesInverted;
            run.rulesInvertedByBoss = false;
            if (up) run.tempCritBonusTurn += 15;
            sub = up
                ? 'Regras invertidas (+15% Crít)!'
                : 'Regras do Jokenpô invertidas!';
            SoundFX.cardMagic();
            break;
        case 'gold_magnet': {
            const st = Math.min(run.bossCoins, up ? 20 : 12);
            run.bossCoins -= st;
            awardPlayerCoins(st);
            sub = `Roubou ${st} 🪙 do Boss!`;
            SoundFX.coinGain();
            break;
        }
        case 'loaded_dice':
            run.loadedDiceActive = true;
            if (up) run.loadedDiceCritDmgBonus = 0.25;
            sub = up
                ? '100% Crítico +25% dano crítico!'
                : '100% Crítico no próximo turno!';
            SoundFX.cardMagic();
            break;
        case 'eternal_ice':
            run.bossActiveCdLeft += up ? 3 : 2;
            sub = `Cooldown do Boss +${up ? 3 : 2} turnos!`;
            SoundFX.cardMagic();
            break;
        case 'shadow_thief':
            run.shadowThiefTurns = up ? 3 : 2;
            run.shadowThiefAtkBonus = up ? 12 : 8;
            run.shadowThiefBossMult = up ? 0.6 : 0.7;
            sub = up
                ? 'Boss -40% ATK e +12 ATK (3t)!'
                : 'Boss -30% ATK e +8 ATK (2t)!';
            SoundFX.cardMagic();
            break;
        case 'golden_draw':
            run.goldenDrawTurns = Math.max(run.goldenDrawTurns, up ? 2 : 1);
            sub = up
                ? 'Empate = vitória (2 turnos)!'
                : 'Empate conta como vitória!';
            SoundFX.cardMagic();
            break;
        case 'blood_pact': {
            const cost = Math.max(1, Math.round(run.playerHp * (up ? 0.1 : 0.15)));
            run.playerHp = Math.max(1, run.playerHp - cost);
            const dmg = Math.round(getPlayerAtk(run) * (up ? 2.8 : 2.2));
            run.bossHp = Math.max(0, run.bossHp - dmg);
            run.totalDamageDealt += dmg;
            sub = `-${cost} HP → -${dmg} Dano no Boss!`;
            SoundFX.cardStrike();
            triggerScreenShake();
            if (run.bossHp <= 0) bossDied = true;
            break;
        }
        case 'tax_pardon': {
            const gain = up ? 26 : 15;
            awardPlayerCoins(gain);
            sub = `+${gain} 🪙 adicionadas!`;
            SoundFX.coinGain();
            break;
        }
        case 'chaos_gale': {
            const dmg = up ? 16 : 8;
            run.bossRandomTurns = up ? 3 : 2;
            run.bossHp = Math.max(0, run.bossHp - dmg);
            run.totalDamageDealt += dmg;
            sub = `IA aleatória (${up ? 3 : 2}t) + ${dmg} Dano!`;
            SoundFX.cardMagic();
            if (run.bossHp <= 0) bossDied = true;
            break;
        }
        case 'vampire_fang':
            run.vampireFangMult = Math.max(run.vampireFangMult, up ? 1.3 : 1.0);
            sub = up
                ? 'Próximo golpe cura 130% do dano!'
                : 'Próximo golpe cura 100% do dano!';
            SoundFX.cardMagic();
            break;
        case 'safe_bet':
            run.safeBetMult = Math.max(run.safeBetMult, up ? 4 : 3);
            sub = up
                ? 'Ganho da aposta 4x neste turno!'
                : 'Ganho da aposta 3x neste turno!';
            SoundFX.coinGain();
            break;
        case 'bluff_mask':
            run.bluffTurns = up ? 4 : 3;
            run.bluffCritBonus = up ? 30 : 20;
            sub = up ? 'IA confusa (4t) e +30% Crít!' : 'IA confusa (3t) e +20% Crít!';
            SoundFX.cardMagic();
            break;
        case 'transmute_gold': {
            const cost = up ? 8 : 10;
            const gain = up ? 16 : 10;
            if (run.coins >= cost) {
                run.coins -= cost;
                clampBetToCoins();
                run.tempAtkBonus += gain;
                sub = `-${cost} 🪙 → +${gain} ATK nesta luta!`;
                SoundFX.buy();
            } else {
                sub = `Moedas insuficientes (<${cost} 🪙)!`;
                SoundFX.error();
            }
            break;
        }
        case 'stun_bell':
            run.stunBellActive = true;
            run.stunBellBonusDmg = up ? 12 : 0;
            sub = up ? 'Ao vencer: Atordoa +12 dano!' : 'Se vencer, atordoa o Boss!';
            SoundFX.cardMagic();
            break;
        case 'sticky_web':
            run.bossWeakTurns = up ? 3 : 2;
            sub = `ATK do Boss -50% (${up ? 3 : 2} turnos)!`;
            SoundFX.cardMagic();
            break;
        case 'shooting_star': {
            const dmg = up
                ? 30 + Math.floor(Math.random() * 46)
                : 15 + Math.floor(Math.random() * 41);
            const coins = up ? 14 : 8;
            run.bossHp = Math.max(0, run.bossHp - dmg);
            run.totalDamageDealt += dmg;
            awardPlayerCoins(coins);
            sub = `-${dmg} Dano + ${coins} 🪙!`;
            SoundFX.cardStrike();
            triggerScreenShake();
            if (run.bossHp <= 0) bossDied = true;
            break;
        }
        case 'wild_joker':
            run.wildJokerActive = true;
            run.wildJokerCrit = up;
            sub = up
                ? 'Vitória + Crítico garantidos!'
                : 'Vitória garantida na próxima jogada!';
            SoundFX.cardMagic();
            break;
        case 'magic_pouch': {
            const count = up ? 3 : 2;
            const drawn: CardInstance[] = [];
            for (let i = 0; i < count; i++) drawn.push(randomCardInstance());
            sub = `+${count} Cartas Mágicas no baralho!`;
            SoundFX.cardMagic();
            pendingNewCards = drawn;
            break;
        }
        case 'piece_recharge_one': {
            const pMax = getPlayerMaxPieces(gameStore.saveData, run);
            const mKey = chosenMove || 'rock';
            const amt = up ? 2 : 1;
            const before = run.playerPieces[mKey];
            run.playerPieces[mKey] = Math.min(pMax[mKey], before + amt);
            const gained = run.playerPieces[mKey] - before;
            sub = `+${gained} ${MOVES[mKey].emoji} ${MOVES[mKey].name} (${run.playerPieces[mKey]}/${pMax[mKey]})!`;
            SoundFX.cardMagic();
            break;
        }
        case 'piece_recharge_all': {
            const pMax = getPlayerMaxPieces(gameStore.saveData, run);
            const amt = up ? 2 : 1;
            MOVE_LIST.forEach(k => {
                run.playerPieces[k] = Math.min(pMax[k], run.playerPieces[k] + amt);
            });
            sub = `+${amt} em Pedra, Papel e Tesoura!`;
            SoundFX.cardMagic();
            break;
        }
        case 'piece_steal': {
            const pMax = getPlayerMaxPieces(gameStore.saveData, run);
            const mKey = chosenMove || 'rock';
            const amt = up ? 2 : 1;
            const taken = Math.min(run.bossPieces[mKey], amt);
            run.bossPieces[mKey] -= taken;
            const before = run.playerPieces[mKey];
            run.playerPieces[mKey] = Math.min(pMax[mKey], before + taken);
            const gained = run.playerPieces[mKey] - before;
            if (
                taken > 0 &&
                !run.bossForcedMove &&
                run.nextBossMove === mKey &&
                run.bossPieces[mKey] <= 0
            ) {
                run.nextBossMove = chooseBossTurnMove();
                if (run.exactReveal) {
                    if (run.nextBossMove === 'skip') {
                        run.foresightHint =
                            '🔮 REVELADO: Sem peças desse tipo, o Boss vai PULAR RODADA!';
                    } else {
                        const nm = MOVES[run.nextBossMove];
                        run.foresightHint = `🔮 REVELADO: Boss mudou para ${nm.emoji} ${nm.name.toUpperCase()}!`;
                    }
                }
            }
            if (taken === 0) {
                sub = `Boss não tinha ${MOVES[mKey].name} para roubar!`;
            } else {
                sub = `Roubou ${taken} ${MOVES[mKey].emoji} (+${gained} p/ você)!`;
            }
            SoundFX.cardMagic();
            break;
        }
        case 'boss_hand_spy': {
            const turns = up ? 3 : 1;
            run.bossHandRevealTurns = Math.max(run.bossHandRevealTurns, turns);
            const bp = run.bossPieces;
            sub = `Boss: 🪨${bp.rock} • 📜${bp.paper} • ✂️${bp.scissors}!`;
            SoundFX.cardMagic();
            break;
        }
        case 'insult': {
            const add = up ? 55 : 35;
            run.bossPressure = Math.min(100, run.bossPressure + add);
            if (run.bossPressure >= 100) applyBossMaxPressureReveal();
            sub = `+${add}% Pressão no Boss (${run.bossPressure}%)!`;
            SoundFX.cardMagic();
            break;
        }
        case 'calmante': {
            const red = up ? 70 : 40;
            run.playerPressure = Math.max(0, run.playerPressure - red);
            sub = `-${red}% na sua Pressão (${run.playerPressure}%)!`;
            SoundFX.cardMagic();
            break;
        }
    }

    pushBattleLog({
        id: generateUid(),
        turn: run.turnNumber,
        kind: 'card',
        icon: card.icon,
        title: `${card.name}${up ? ' +1' : ''}`,
        detail: sub
    });

    checkBossFuryTrigger();
    playCardVfx(card, sub);
    notifyStore();

    setTimeout(() => {
        if (!gameStore.runState) return;
        if (pendingNewCards) addCardsToRun(pendingNewCards);
        gameStore.runState.isAnimating = false;
        if (bossDied) handleBossDefeated();
        else notifyStore();
    }, 720);
}

export function handlePlayerMove(rawMove: MoveKey): void {
    resolveCombatTurn(rawMove);
}

export function handlePlayerSkip(): void {
    resolveCombatTurn('skip');
}

export function resolveCombatTurn(rawAction: ActionKey): void {
    const run = gameStore.runState;
    if (!run || run.isAnimating || gameStore.currentScreen !== 'combat') return;

    let playerAction: ActionKey = 'skip';
    if (rawAction !== 'skip') {
        const playerMove: MoveKey = run.petrifiedHand ? 'rock' : rawAction;
        if (!run.petrifiedHand && run.cursedMove === playerMove) {
            SoundFX.error();
            showToast('Opção selada neste turno!', 'purple');
            return;
        }
        if (run.playerPieces[playerMove] <= 0) {
            SoundFX.error();
            showToast(
                `Sem ${MOVES[playerMove].name}! Pule a rodada ou use uma carta de recarga.`,
                'rose'
            );
            return;
        }
        playerAction = playerMove;
    }

    run.prevRoundSnapshot = {
        playerHp: run.playerHp,
        bossHp: run.bossHp,
        coins: run.coins,
        bossCoins: run.bossCoins,
        combo: run.combo,
        turnNumber: run.turnNumber,
        roundsWon: run.roundsWon,
        totalDamageDealt: run.totalDamageDealt,
        bossFury: run.bossFury,
        bossActiveCdLeft: run.bossActiveCdLeft,
        drawsInFight: run.drawsInFight,
        firstWinDone: run.firstWinDone,
        skillUsesLeft: run.skillUsesLeft,
        phoenixUsed: run.phoenixUsed,
        theaterUsed: run.theaterUsed,
        theaterDebuffTurn: run.theaterDebuffTurn,
        petrifiedHand: run.petrifiedHand,
        cursedMove: run.cursedMove,
        rulesInverted: run.rulesInverted,
        rulesInvertedByBoss: run.rulesInvertedByBoss,
        bossShield50: run.bossShield50,
        bossStunned: run.bossStunned,
        bossForcedMove: run.bossForcedMove,
        bossRandomTurns: run.bossRandomTurns,
        bluffTurns: run.bluffTurns,
        bluffCritBonus: run.bluffCritBonus,
        bossWeakTurns: run.bossWeakTurns,
        shadowThiefTurns: run.shadowThiefTurns,
        shadowThiefAtkBonus: run.shadowThiefAtkBonus,
        shadowThiefBossMult: run.shadowThiefBossMult,
        tempAtkBonus: run.tempAtkBonus,
        tempCritBonusTurn: run.tempCritBonusTurn,
        loadedDiceCritDmgBonus: run.loadedDiceCritDmgBonus,
        nullifyActive: run.nullifyActive,
        reflectActive: run.reflectActive,
        powerFlameMult: run.powerFlameMult,
        loadedDiceActive: run.loadedDiceActive,
        goldenDrawTurns: run.goldenDrawTurns,
        vampireFangMult: run.vampireFangMult,
        safeBetMult: run.safeBetMult,
        doubleBetActive: run.doubleBetActive,
        stunBellActive: run.stunBellActive,
        stunBellBonusDmg: run.stunBellBonusDmg,
        wildJokerActive: run.wildJokerActive,
        wildJokerCrit: run.wildJokerCrit,
        playerPieces: { ...run.playerPieces },
        bossPieces: { ...run.bossPieces },
        bossMaxPieces: run.bossMaxPieces,
        bossSkipRegen: run.bossSkipRegen,
        bossHandRevealTurns: run.bossHandRevealTurns,
        drawStreak: run.drawStreak,
        playerPressure: run.playerPressure,
        bossPressure: run.bossPressure,
        playerLossStreak: run.playerLossStreak,
        bossLossStreak: run.bossLossStreak,
        nextBossMove: run.nextBossMove,
        exactReveal: run.exactReveal,
        foresightHint: run.foresightHint,
        playerHistory: [...run.playerHistory],
        battleLog: [...run.battleLog]
    };

    const playerWasAtMaxPressure = run.playerPressure >= 100;
    const bossWasAtMaxPressure = run.bossPressure >= 100;

    run.isAnimating = true;
    let bossMove: ActionKey = run.nextBossMove;

    if (playerWasAtMaxPressure && !run.bossStunned && !run.bossForcedMove) {
        if (playerAction !== 'skip') {
            const counterMove = run.rulesInverted
                ? MOVES[playerAction].beats
                : MOVES[playerAction].losesTo;
            if (run.bossPieces[counterMove] > 0) {
                bossMove = counterMove;
            } else if (run.bossPieces[playerAction] > 0) {
                bossMove = playerAction;
            } else {
                const avail = MOVE_LIST.filter(k => run.bossPieces[k] > 0);
                bossMove = avail.length > 0 ? avail[0] : 'skip';
            }
        } else if (bossMove === 'skip') {
            const avail = MOVE_LIST.filter(k => run.bossPieces[k] > 0);
            if (avail.length > 0) {
                bossMove = avail[Math.floor(Math.random() * avail.length)];
            }
        }
    }

    const playerRegenAmt = getPlayerSkipRegen(run);
    if (playerAction === 'skip') {
        const pMax = getPlayerMaxPieces(gameStore.saveData, run);
        MOVE_LIST.forEach(k => {
            run.playerPieces[k] = Math.min(
                pMax[k],
                run.playerPieces[k] + playerRegenAmt
            );
        });
    } else {
        run.playerPieces[playerAction] = Math.max(
            0,
            run.playerPieces[playerAction] - 1
        );
        run.playerHistory.push(playerAction);
    }

    if (bossMove === 'skip') {
        if (!run.bossStunned) {
            const bMax = run.bossMaxPieces;
            const bRegen = run.bossSkipRegen;
            MOVE_LIST.forEach(k => {
                run.bossPieces[k] = Math.min(bMax, run.bossPieces[k] + bRegen);
            });
        }
    } else {
        run.bossPieces[bossMove] = Math.max(0, run.bossPieces[bossMove] - 1);
    }

    const bothSkipped = playerAction === 'skip' && bossMove === 'skip';
    let result: 'win' | 'lose' | 'draw' = 'draw';
    if (bothSkipped) {
        result = 'draw';
    } else if (playerAction === 'skip') {
        result = 'lose';
    } else if (bossMove === 'skip') {
        result = 'win';
    } else if (run.bossStunned || run.wildJokerActive) {
        result = 'win';
    } else if (MOVES[playerAction].beats === bossMove) {
        result = run.rulesInverted ? 'lose' : 'win';
    } else if (MOVES[bossMove].beats === playerAction) {
        result = run.rulesInverted ? 'win' : 'lose';
    } else {
        result = run.goldenDrawTurns > 0 ? 'win' : 'draw';
    }

    clampBetToCoins();
    const activeBet = run.bet;

    let dmgToBoss = 0;
    let dmgToPlayer = 0;
    let reflectedDmg = 0;
    let coinsWon = 0;
    let coinsLost = 0;
    let healPlayer = 0;
    let healBoss = 0;
    let isCrit = false;
    let nullified = false;
    let msg = '';

    if (result === 'draw') {
        SoundFX.clashRepel();
    } else if (playerAction === 'skip' || bossMove === 'skip') {
        const activeMove = result === 'win' ? playerAction : bossMove;
        if (activeMove === 'scissors') SoundFX.clashCut();
        else if (activeMove === 'paper') SoundFX.clashWrap();
        else SoundFX.clashCrush();
    } else {
        const winMove = result === 'win' ? playerAction : bossMove;
        const loseMove = result === 'win' ? bossMove : playerAction;
        if (winMove === 'scissors' && loseMove === 'paper') SoundFX.clashCut();
        else if (winMove === 'paper' && loseMove === 'rock') SoundFX.clashWrap();
        else if (winMove === 'rock' && loseMove === 'scissors') SoundFX.clashCrush();
        else SoundFX.clashRepel();
    }

    const activeDrawMult = getDrawPowerMult(run);

    if (result === 'win') {
        run.roundsWon += 1;
        run.combo += 1;
        run.playerLossStreak = 0;
        run.bossLossStreak += 1;
        run.drawStreak = 0;

        if (run.bossLossStreak >= 2) {
            let pGain = 25 + (gameStore.saveData.upgrades.pressure || 0) * 4;
            if (hasRelic(run, 'oppressor_drum') && run.bossLossStreak % 3 === 0) {
                const drumBonus = getRelicVal(run, 'oppressor_drum', 25, 40, 0);
                pGain += drumBonus;
                showToast(
                    `🥁 Tambor Opressor: +${drumBonus}% Pressão no Boss (seq. ${run.bossLossStreak})!`,
                    'amber'
                );
            }
            run.bossPressure = Math.min(100, run.bossPressure + pGain);
        }

        let dmg = getPlayerAtk(run);
        if (hasRelic(run, 'fury_brazier')) {
            const hpThresh = hasUpgradedRelic(run, 'fury_brazier') ? 0.5 : 0.4;
            if (run.playerHp < run.playerMaxHp * hpThresh) {
                dmg *= hasUpgradedRelic(run, 'fury_brazier') ? 1.55 : 1.35;
            }
        }
        if (hasRelic(run, 'combo_amulet') && run.combo > 1) {
            const perStep = hasUpgradedRelic(run, 'combo_amulet') ? 0.18 : 0.12;
            const cap = hasUpgradedRelic(run, 'combo_amulet') ? 0.9 : 0.6;
            dmg *= 1 + Math.min(cap, (run.combo - 1) * perStep);
        }
        if (hasRelic(run, 'hidden_dagger') && !run.firstWinDone) {
            dmg *= getRelicVal(run, 'hidden_dagger', 1.5, 1.8, 1.0);
            run.firstWinDone = true;
        }
        if (run.powerFlameMult > 0) {
            dmg *= run.powerFlameMult;
            run.powerFlameMult = 0;
        }
        if (activeDrawMult > 1) {
            dmg *= activeDrawMult;
        }
        if (run.bossShield50) dmg *= 0.5;

        const critChance = getPlayerCrit(run) / 100;
        if (Math.random() < critChance) {
            isCrit = true;
            const critMult =
                getRelicVal(run, 'precision_quiver', 2.2, 2.6, 1.75) +
                run.loadedDiceCritDmgBonus;
            dmg *= critMult;
        }
        if (run.stunBellActive && run.stunBellBonusDmg > 0) {
            dmg += run.stunBellBonusDmg;
        }
        dmgToBoss = Math.max(1, Math.round(dmg));

        let betWin = activeBet;
        if (run.safeBetMult > 0) betWin *= run.safeBetMult;
        if (run.doubleBetActive) betWin *= 2;
        betWin += getRelicVal(run, 'gambler_crown', 3, 6, 0);
        coinsWon = Math.min(run.bossCoins, betWin);

        if (run.vampireFangMult > 0) {
            healPlayer += Math.round(dmgToBoss * run.vampireFangMult);
            run.vampireFangMult = 0;
        }
        const vampPct = getRelicVal(run, 'vampire_tooth', 0.15, 0.25, 0);
        if (vampPct > 0) healPlayer += Math.max(1, Math.round(dmgToBoss * vampPct));
        if (gameStore.saveData.upgrades.vampirism > 0) {
            healPlayer += Math.max(
                1,
                Math.round(
                    run.playerMaxHp * (gameStore.saveData.upgrades.vampirism * 0.03)
                )
            );
        }

        if (run.stunBellActive) {
            run.bossStunned = true;
            run.stunBellActive = false;
            run.stunBellBonusDmg = 0;
        } else {
            run.bossStunned = false;
        }

        const drawTag = activeDrawMult > 1 ? ` (${activeDrawMult.toFixed(1)}x)` : '';
        const skipTag = bossMove === 'skip' ? ' (Boss pulou!)' : '';
        msg = isCrit
            ? `CRÍTICO! -${dmgToBoss} HP${drawTag}${skipTag}`
            : `VITÓRIA! -${dmgToBoss} HP${drawTag}${skipTag}`;
    } else if (result === 'lose') {
        run.combo = 0;
        run.bossLossStreak = 0;
        run.playerLossStreak += 1;
        run.drawStreak = 0;
        run.bossStunned = false;
        run.stunBellActive = false;
        run.stunBellBonusDmg = 0;

        if (run.playerLossStreak >= 2) {
            const incMult = getRelicVal(run, 'serenity_incense', 0.6, 0.35, 1.0);
            const pGain = Math.max(1, Math.round(25 * incMult));
            run.playerPressure = Math.min(100, run.playerPressure + pGain);
        }

        if (run.nullifyActive) {
            run.nullifyActive = false;
            nullified = true;
            if (run.reflectActive) {
                run.reflectActive = false;
                reflectedDmg = run.bossAtk;
                msg =
                    playerAction === 'skip'
                        ? `🛡️ PULOU (+${playerRegenAmt} peças) & REFLETIU -${reflectedDmg}!`
                        : `🛡️ REFLETIDO! -${reflectedDmg} no Boss`;
            } else {
                msg =
                    playerAction === 'skip'
                        ? `🛡️ PULOU (+${playerRegenAmt} peças) • DANO ANULADO!`
                        : '🛡️ DANO ANULADO!';
            }
        } else {
            let dmg = run.bossAtk;
            if (run.boss.id === 'golem' && bossMove === 'rock') dmg *= 1.35;
            if (run.boss.id === 'cronos' && run.bossFury) dmg *= 1.35;
            if (run.bossWeakTurns > 0) dmg *= 0.5;
            if (run.shadowThiefTurns > 0) dmg *= run.shadowThiefBossMult;
            if (run.theaterDebuffTurn) {
                dmg *= hasUpgradedRelic(run, 'theater_mask') ? 0.75 : 0.85;
            }
            if (activeDrawMult > 1) dmg *= activeDrawMult;
            dmg *= getRelicVal(run, 'steel_buckler', 0.8, 0.68, 1.0);

            dmgToPlayer = Math.max(1, Math.round(dmg));
            const mirrorPct = getRelicVal(run, 'cracked_mirror', 0.2, 0.35, 0);
            if (mirrorPct > 0) {
                reflectedDmg = Math.max(1, Math.round(dmgToPlayer * mirrorPct));
            }
            if (run.boss.id === 'queen') healBoss = 8;

            const dieChance = getRelicVal(run, 'fortune_die', 0.25, 0.45, 0);
            const avoidedCoinLoss = dieChance > 0 && Math.random() < dieChance;
            if (!avoidedCoinLoss) {
                const charge = chargePlayerCoins(activeBet);
                coinsLost = charge.lostCoins;
            }
            const drawTag =
                activeDrawMult > 1 ? ` (${activeDrawMult.toFixed(1)}x)` : '';
            msg =
                playerAction === 'skip'
                    ? `PULOU (+${playerRegenAmt} de cada) • -${dmgToPlayer} DANO${drawTag}`
                    : `SOFREU -${dmgToPlayer} DANO${drawTag}`;
        }
    } else {
        run.combo = 0;
        run.playerLossStreak = 0;
        run.bossLossStreak = 0;
        run.bossStunned = false;

        if (bothSkipped) {
            run.drawStreak = 0;
            msg = `AMBOS PULARAM (+${playerRegenAmt} peças p/ você)!`;
        } else {
            run.drawsInFight += 1;
            run.drawStreak += 1;
            if (run.drawStreak >= 2) {
                const incMult = getRelicVal(run, 'serenity_incense', 0.6, 0.35, 1.0);
                const pHalfGain = Math.max(1, Math.round((25 * incMult) / 2));
                const bHalfGain = Math.max(
                    1,
                    Math.round((25 + (gameStore.saveData.upgrades.pressure || 0) * 4) / 2)
                );
                run.playerPressure = Math.min(100, run.playerPressure + pHalfGain);
                run.bossPressure = Math.min(100, run.bossPressure + bHalfGain);
            }
            const nextPower = getDrawPowerMult(run).toFixed(1);
            msg = `EMPATE! Poder Acumulado: ${nextPower}x`;
            const drawDmg =
                gameStore.saveData.upgrades.drawMastery * 3 +
                getRelicVal(run, 'destiny_scale', 10, 18, 0);
            const drawHeal = gameStore.saveData.upgrades.drawMastery * 2;
            if (drawDmg > 0) {
                dmgToBoss = drawDmg;
                msg = `EMPATE! (-${dmgToBoss} Boss • Poder ${nextPower}x)`;
            }
            if (drawHeal > 0) healPlayer = drawHeal;
            run.bossActiveCdLeft += getRelicVal(run, 'frost_crystal', 1, 2, 0);
            if (
                hasRelic(run, 'inversion_orb') &&
                (hasUpgradedRelic(run, 'inversion_orb') ||
                    run.drawsInFight % 2 === 0)
            ) {
                const c = randomCardInstance();
                showToast(`🔮 Orbe da Inversão: +${c.icon} ${c.name}!`, 'purple');
                setTimeout(() => addCardsToRun([c]), 920);
            }
        }
    }

    if (bossWasAtMaxPressure) run.bossPressure = 70;
    if (playerWasAtMaxPressure) run.playerPressure = 70;

    const turnPlayed = run.turnNumber;

    run.petrifiedHand = false;
    run.cursedMove = null;
    run.rulesInverted = false;
    run.rulesInvertedByBoss = false;
    run.bossShield50 = false;
    run.bossForcedMove = null;
    run.loadedDiceActive = false;
    run.loadedDiceCritDmgBonus = 0;
    run.tempCritBonusTurn = 0;
    run.safeBetMult = 0;
    run.doubleBetActive = false;
    run.wildJokerActive = false;
    run.wildJokerCrit = false;
    if (run.goldenDrawTurns > 0) run.goldenDrawTurns -= 1;
    if (run.bossRandomTurns > 0) run.bossRandomTurns -= 1;
    if (run.bluffTurns > 0) run.bluffTurns -= 1;
    if (run.bossWeakTurns > 0) run.bossWeakTurns -= 1;
    if (run.shadowThiefTurns > 0) run.shadowThiefTurns -= 1;
    if (run.bossHandRevealTurns > 0) run.bossHandRevealTurns -= 1;

    run.lastClash = {
        p: playerAction,
        b: bossMove,
        res: result,
        isCrit,
        nullified,
        msg,
        clashId: Date.now()
    };
    notifyStore();

    setTimeout(() => {
        const cur = gameStore.runState;
        if (!cur) return;
        const totalBossDmg = dmgToBoss + reflectedDmg;
        if (totalBossDmg > 0) {
            cur.bossHp = Math.max(0, cur.bossHp - totalBossDmg);
            cur.totalDamageDealt += totalBossDmg;
        }
        if (coinsWon > 0) {
            cur.bossCoins = Math.max(0, cur.bossCoins - coinsWon);
            awardPlayerCoins(coinsWon);
        }
        if (healPlayer > 0) {
            cur.playerHp = Math.min(cur.playerMaxHp, cur.playerHp + healPlayer);
        }
        if (healBoss > 0 && cur.bossHp > 0) {
            cur.bossHp = Math.min(cur.bossMaxHp, cur.bossHp + healBoss);
        }
        if (dmgToPlayer > 0) {
            cur.playerHp = Math.max(0, cur.playerHp - dmgToPlayer);
            if (
                cur.playerHp <= 0 &&
                hasRelic(cur, 'phoenix_heart') &&
                !cur.phoenixUsed
            ) {
                cur.phoenixUsed = true;
                const revivePct = getRelicVal(cur, 'phoenix_heart', 0.4, 0.65, 0.4);
                cur.playerHp = Math.round(cur.playerMaxHp * revivePct);
                showToast(
                    `🐦‍🔥 Coração de Fênix reviveu você com ${Math.round(revivePct * 100)}% HP!`,
                    'emerald'
                );
            }
        }

        if (result === 'win') {
            if (isCrit || playerAction === 'rock') triggerScreenShake();
            if (isCrit) SoundFX.crit();
            else SoundFX.win();
            if (coinsWon > 0) setTimeout(() => SoundFX.coinGain(), 80);
        } else if (result === 'lose') {
            if (nullified) SoundFX.cardMagic();
            else {
                SoundFX.lose();
                triggerScreenShake();
                if (coinsLost > 0) {
                    setTimeout(() => SoundFX.coinLose(), 80);
                }
            }
        } else {
            SoundFX.draw();
        }

        if (cur.bossHp <= 0) {
            cur.currentTaunt = pickBossLine(cur.boss, 'defeat');
        } else if (bossMove === 'skip') {
            cur.currentTaunt = pickBossLine(cur.boss, 'skip');
        } else if (cur.bossHp <= cur.bossMaxHp * 0.35 && result === 'win') {
            cur.currentTaunt = pickBossLine(cur.boss, 'lowHp');
        } else if (result === 'win') {
            cur.currentTaunt = pickBossLine(cur.boss, 'bossLose');
        } else if (result === 'lose') {
            cur.currentTaunt = pickBossLine(cur.boss, 'bossWin');
        } else {
            cur.currentTaunt = pickBossLine(cur.boss, 'draw');
        }

        pushBattleLog({
            id: generateUid(),
            turn: turnPlayed,
            kind: 'move',
            p: playerAction,
            b: bossMove,
            res: result,
            summary: msg
        });
        checkBossFuryTrigger();

        notifyStore();

        if (totalBossDmg > 0) {
            spawnFloatingText(
                'boss',
                `-${totalBossDmg}${isCrit ? '!' : ''}`,
                isCrit ? 'text-amber-300 text-xl' : 'text-cyan-300 text-lg'
            );
        }
        if (dmgToPlayer > 0) {
            spawnFloatingText('player', `-${dmgToPlayer}`, 'text-rose-400 text-lg');
        }
        if (healPlayer > 0) {
            spawnFloatingText(
                'player',
                `+${healPlayer}`,
                'text-emerald-400 text-base'
            );
        }
        if (coinsWon > 0) {
            spawnFloatingText('coins', `+${coinsWon}🪙`, 'text-amber-300 text-xs');
        }
        if (coinsLost > 0) {
            spawnFloatingText('coins', `-${coinsLost}🪙`, 'text-rose-400 text-xs');
        }
    }, 360);

    setTimeout(() => {
        const cur = gameStore.runState;
        if (!cur) return;
        if (cur.playerHp <= 0) handleDefeat();
        else if (cur.bossHp <= 0) handleBossDefeated();
        else {
            cur.turnNumber += 1;
            cur.isAnimating = false;
            prepareNextTurn(true);
            notifyStore();
        }
    }, 900);
}

function createNewRun(charId) {
    const char = CHARACTERS.find(c => c.id === charId) || CHARACTERS[0];
    const maxHp = char.hp + saveData.upgrades.vitality * 15;
    const startCoins = char.coins + saveData.upgrades.wallet * 8;
    saveData.totalRuns++;
    persistSave();

    const starterDeck = saveData.starterCards
        .map(id => CARD_DEFS.find(c => c.id === id))
        .filter(Boolean)
        .map(def => makeCardInstance(def, false));

    runState = {
        character: char,
        floor: 1,
        endlessMode: false,
        playerHp: maxHp,
        playerMaxHp: maxHp,
        baseAtk: char.atk + saveData.upgrades.strength * 3,
        baseCrit: char.crit + saveData.upgrades.crit * 5,
        coins: startCoins,
        debt: 0,
        bet: 5,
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

        boss: null,
        bossHp: 0,
        bossMaxHp: 0,
        bossAtk: 0,
        bossCoins: 0,
        bossFury: false,
        bossPassiveRevealed: false,
        bossActiveRevealed: false,
        bossActiveCdLeft: 0,
        turnNumber: 1,
        combo: 0,
        drawsInFight: 0,
        firstWinDone: false,
        skillUsesLeft: 1,
        theaterUsed: false,
        theaterDebuffTurn: false,

        petrifiedHand: false,
        cursedMove: null,
        rulesInverted: false,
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

        playerHistory: [],
        battleLog: [],
        lastClash: null,
        currentTaunt: '',
        playerSpeech: null,
        foresightHint: null,
        exactReveal: false,
        nextBossMove: null,
        prevRoundSnapshot: null,
        isAnimating: false,
        chest: null,
        merchant: null
    };

    startBossBattle(1);
}

function getBossForFloor(floor) {
    const index = (floor - 1) % BOSSES.length;
    const base = BOSSES[index];
    const loop = Math.floor((floor - 1) / BOSSES.length);
    const hpScale = loop === 0 ? 1 : 1 + loop * 0.65 + index * 0.12;
    const atkScale = loop === 0 ? 1 : 1 + loop * 0.35;
    const coinScale = loop === 0 ? 1 : 1 + loop * 0.4;
    const bagBonus = getRelicVal('bottomless_bag', 20, 35, 0);
    const pMax = getPlayerMaxPieces();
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

function startBossBattle(floor) {
    if (floor > 1 && hasRelic('endless_flask')) {
        const pct = getRelicVal('endless_flask', 0.15, 0.25, 0);
        const heal = Math.round(runState.playerMaxHp * pct);
        runState.playerHp = Math.min(runState.playerMaxHp, runState.playerHp + heal);
        showToast(`🧪 Frasco Infinito curou +${heal} HP!`, 'emerald');
    }

    const pMax = getPlayerMaxPieces();
    const bossObj = getBossForFloor(floor);
    runState.floor = floor;
    runState.boss = bossObj;
    runState.bossHp = bossObj.scaledHp;
    runState.bossMaxHp = bossObj.scaledHp;
    runState.bossAtk = bossObj.scaledAtk;
    runState.bossCoins = bossObj.scaledCoins;
    runState.bossFury = false;
    const monocleChance = getRelicVal('sage_monocle', 0.4, 0.8, 0);
    runState.bossPassiveRevealed = monocleChance > 0 && Math.random() < monocleChance;
    runState.bossActiveRevealed = false;
    runState.bossActiveCdLeft = bossObj.activeCd + getRelicVal('astrolabe', 1, 2, 0);
    runState.turnNumber = 1;
    runState.combo = 0;
    runState.drawsInFight = 0;
    runState.firstWinDone = false;
    runState.skillUsesLeft = getRelicVal('hero_medallion', 2, 3, 1);
    runState.theaterUsed = false;
    runState.theaterDebuffTurn = false;

    runState.playerPieces = {
        rock: pMax.rock,
        paper: pMax.paper,
        scissors: pMax.scissors
    };
    runState.bossMaxPieces = bossObj.scaledMaxPieces;
    runState.bossSkipRegen = bossObj.scaledSkipRegen;
    runState.bossPieces = {
        rock: bossObj.scaledMaxPieces,
        paper: bossObj.scaledMaxPieces,
        scissors: bossObj.scaledMaxPieces
    };
    runState.bossHandRevealTurns = 0;
    runState.drawStreak = 0;
    runState.playerPressure = 0;
    runState.bossPressure = 0;
    runState.playerLossStreak = 0;
    runState.bossLossStreak = 0;

    runState.petrifiedHand = false;
    runState.cursedMove = null;
    runState.rulesInverted = false;
    runState.bossShield50 = false;
    runState.bossStunned = false;
    runState.bossForcedMove = null;
    runState.bossRandomTurns = 0;
    runState.bluffTurns = 0;
    runState.bossWeakTurns = 0;
    runState.shadowThiefTurns = 0;
    runState.tempAtkBonus = 0;
    runState.tempCritBonusTurn = 0;
    runState.loadedDiceCritDmgBonus = 0;
    runState.nullifyActive = false;
    runState.reflectActive = false;
    runState.powerFlameMult = 0;
    runState.loadedDiceActive = false;
    runState.goldenDrawTurns = 0;
    runState.vampireFangMult = 0;
    runState.safeBetMult = 0;
    runState.doubleBetActive = false;
    runState.stunBellActive = false;
    runState.stunBellBonusDmg = 0;
    runState.wildJokerActive = false;
    runState.wildJokerCrit = false;

    runState.playerHistory = [];
    runState.battleLog = [];
    runState.lastClash = null;
    runState.currentTaunt = pickBossLine(bossObj, 'intro');
    runState.playerSpeech = null;
    runState.prevRoundSnapshot = null;
    runState.isAnimating = false;

    if (floor > saveData.bestFloor) {
        saveData.bestFloor = floor;
        persistSave();
    }

    if (runState.bossPassiveRevealed) {
        showToast(`🧐 Monóculo do Sábio revelou a passiva do Boss!`, 'purple');
    }

    prepareNextTurn(false);
    currentScreen = 'combat';
    lastRenderedScreen = null;
    MusicEngine.setTheme(bossObj.id);
    render();

    const markedCount = getRelicVal('marked_deck', 1, 2, 0);
    if (markedCount > 0) {
        const gained = [];
        for (let i = 0; i < markedCount; i++) gained.push(randomCardInstance());
        showToast(`🃏 Baralho Marcado: +${markedCount} carta(s)!`, 'purple');
        addCardsToRun(gained);
        updateCombatDOM(false);
    }
}

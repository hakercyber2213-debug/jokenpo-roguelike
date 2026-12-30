function buyStarterCard(cardId) {
    const def = CARD_DEFS.find(c => c.id === cardId);
    if (!def) return;
    if (!saveData.discoveredCards.includes(cardId)) {
        SoundFX.error();
        return;
    }
    if (saveData.starterCards.includes(cardId)) {
        SoundFX.error();
        return;
    }
    if (saveData.starterCards.length >= 3) {
        SoundFX.error();
        showToast('Limite máximo de 3 cartas iniciais!', 'rose');
        return;
    }
    if (saveData.fragments < def.fragPrice) {
        SoundFX.error();
        showToast('Fragmentos insuficientes!', 'rose');
        return;
    }
    saveData.fragments -= def.fragPrice;
    saveData.starterCards.push(cardId);
    persistSave();
    SoundFX.buy();
    showToast(`Carta inicial equipada: ${def.icon} ${def.name}`, 'emerald');
    render(true);
}

function refundStarterCard(cardId) {
    const idx = saveData.starterCards.indexOf(cardId);
    if (idx === -1) return;
    const def = CARD_DEFS.find(c => c.id === cardId);
    saveData.starterCards.splice(idx, 1);
    if (def) saveData.fragments += def.fragPrice;
    persistSave();
    SoundFX.click();
    showToast(`Reembolsado: +${def ? def.fragPrice : 0} 💎`, 'purple');
    render(true);
}

function calculateRewards(isVictory = false) {
    const baseBonus = isVictory ? 120 : 18;
    const roundsCount = Math.max(0, runState.roundsWon - (runState.rewardedRoundsWon || 0));
    const damageCount = Math.max(
        0,
        runState.totalDamageDealt - (runState.rewardedDamageDealt || 0)
    );
    const bossesCount = Math.max(
        0,
        runState.bossesDefeated - (runState.rewardedBossesDefeated || 0)
    );
    const chestsCount = Math.max(
        0,
        (runState.bonusFragments || 0) - (runState.rewardedBonusFragments || 0)
    );
    const fromRounds = roundsCount * 4;
    const fromDamage = Math.floor(damageCount / 25);
    const fromBosses = bossesCount * 28;
    const fromChests = chestsCount;
    const subtotal = baseBonus + fromRounds + fromDamage + fromBosses + fromChests;
    const greedPct = saveData.upgrades.greed * 15 + getRelicVal('fragment_blade', 25, 40, 0);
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

function handleDefeat() {
    SoundFX.gameOver();
    MusicEngine.setTheme('menu');
    const reward = calculateRewards(false);
    saveData.fragments += reward.total;
    persistSave();
    runState.defeatReward = reward;
    currentScreen = 'defeat';
    render();
}

function continueEndlessMode() {
    SoundFX.click();
    runState.endlessMode = true;
    runState.playerHp = Math.min(
        runState.playerMaxHp,
        runState.playerHp + Math.round(runState.playerMaxHp * 0.5)
    );
    openMerchant();
}

function buyUpgrade(id) {
    const def = UPGRADE_DEFS.find(u => u.id === id);
    if (!def) return;
    const lvl = saveData.upgrades[id];
    if (lvl >= def.maxLevel) return;
    const cost = getUpgradeCost(def, lvl);
    if (saveData.fragments < cost) {
        SoundFX.error();
        showToast('Fragmentos insuficientes!', 'rose');
        return;
    }
    saveData.fragments -= cost;
    saveData.upgrades[id]++;
    persistSave();
    SoundFX.buy();
    showToast(`${def.name} Nv. ${lvl + 1}!`, 'emerald');
    render(true);
}

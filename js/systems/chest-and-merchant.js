function handleBossDefeated() {
    runState.bossesDefeated++;
    SoundFX.bossDefeat();

    if (runState.floor === 6 && !runState.endlessMode) {
        saveData.victories++;
        const reward = calculateRewards(true);
        saveData.fragments += reward.total;
        runState.rewardedRoundsWon = runState.roundsWon;
        runState.rewardedDamageDealt = runState.totalDamageDealt;
        runState.rewardedBossesDefeated = runState.bossesDefeated;
        runState.rewardedBonusFragments = runState.bonusFragments || 0;
        persistSave();
        runState.victoryReward = reward;
        SoundFX.victory();
        MusicEngine.setTheme('menu');
        currentScreen = 'victory';
        render();
        return;
    }

    const shoeCoins = getRelicVal('magnetic_horseshoe', 15, 25, 0);
    const shoeFrags = getRelicVal('magnetic_horseshoe', 10, 18, 0);
    const baseChestCoins = 15 + runState.floor * 5 + shoeCoins;
    const extraFrag = 25 + runState.floor * 6 + shoeFrags;
    const extraCoins = 25 + runState.floor * 5;
    runState.chest = {
        opened: false,
        guaranteedCoins: baseChestCoins,
        extraFrag,
        extraCoins,
        pickedReward: null
    };
    currentScreen = 'chest';
    MusicEngine.setTheme('merchant');
    render();
}

function openBossChest() {
    if (!runState.chest || runState.chest.opened) return;
    runState.chest.opened = true;
    awardPlayerCoins(runState.chest.guaranteedCoins);
    SoundFX.chestOpen();
    render(true);
}

function chooseChestReward(type) {
    if (!runState.chest || !runState.chest.opened || runState.chest.pickedReward) return;
    SoundFX.buy();
    if (type === 'fragments') {
        runState.bonusFragments += runState.chest.extraFrag;
        runState.chest.pickedReward = {
            icon: '💎',
            title: `+${runState.chest.extraFrag} Fragmentos`,
            desc: 'Guardados para o final da sua run!'
        };
    } else if (type === 'coins') {
        awardPlayerCoins(runState.chest.extraCoins);
        runState.chest.pickedReward = {
            icon: '🪙',
            title: `+${runState.chest.extraCoins} Moedas`,
            desc: 'Adicionadas à sua carteira!'
        };
    } else if (type === 'relic') {
        const rel = randomRelicInstance(true);
        runState.chest.pickedReward = {
            icon: rel.icon,
            title: `Relíquia: ${rel.name}`,
            desc: rel.desc
        };
        render(true);
        addRelicToRun(rel);
        return;
    } else if (type === 'card') {
        const card = randomCardInstance([], true);
        runState.chest.pickedReward = {
            icon: card.icon,
            title: `Carta: ${card.name}`,
            desc: card.desc
        };
        render(true);
        addCardsToRun([card]);
        return;
    }
    render(true);
}

function pickMerchantRelics(disc) {
    const ownedIds = runState ? runState.relics.map(r => r.id) : [];
    const unowned = RELIC_POOL.filter(r => !ownedIds.includes(r.id));
    const pool = unowned.length > 0 ? unowned : RELIC_POOL;
    return [...pool]
        .sort(() => Math.random() - 0.5)
        .slice(0, 2)
        .map(r => ({ ...r, finalPrice: Math.round(r.price * disc), sold: false }));
}

function openMerchant() {
    const disc = getMerchantDiscount();
    const pickRelics = pickMerchantRelics(disc);
    const pickCards = [...CARD_DEFS]
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map(c => {
            markCardDiscovered(c.id);
            return { ...c, finalPrice: Math.round(c.price * disc), sold: false };
        });
    runState.merchant = {
        quote: 'Moedas brilhantes, cartas raras, relíquias e meu amigo Ferreiro ali nos fundos!',
        rerollCost: Math.round(15 * disc),
        healCost: Math.round(25 * disc),
        healUsed: false,
        relicItems: pickRelics,
        cardItems: pickCards
    };
    currentScreen = 'merchant';
    MusicEngine.setTheme('merchant');
    render();
}

function buyMerchantRelic(i) {
    const item = runState.merchant.relicItems[i];
    if (!item || item.sold || runState.coins < item.finalPrice) {
        SoundFX.error();
        return;
    }
    runState.coins -= item.finalPrice;
    item.sold = true;
    SoundFX.buy();
    showToast(`Relíquia comprada: ${item.icon} ${item.name}`, 'purple');
    render(true);
    addRelicToRun(item);
}

function buyMerchantCard(i) {
    const item = runState.merchant.cardItems[i];
    if (!item || item.sold || runState.coins < item.finalPrice) {
        SoundFX.error();
        return;
    }
    runState.coins -= item.finalPrice;
    item.sold = true;
    SoundFX.buy();
    showToast(`Carta comprada: ${item.icon} ${item.name}`, 'emerald');
    render(true);
    addCardsToRun([makeCardInstance(item, true)]);
}

function buyMerchantHeal() {
    const m = runState.merchant;
    if (
        m.healUsed ||
        runState.coins < m.healCost ||
        runState.playerHp >= runState.playerMaxHp
    ) {
        SoundFX.error();
        return;
    }
    runState.coins -= m.healCost;
    m.healUsed = true;
    const heal = Math.round(runState.playerMaxHp * 0.35);
    runState.playerHp = Math.min(runState.playerMaxHp, runState.playerHp + heal);
    SoundFX.cardMagic();
    showToast(`+${heal} HP restaurado!`, 'emerald');
    render(true);
}

function payDebtAtMerchant() {
    if (runState.debt <= 0 || runState.coins <= 0) return;
    const pay = Math.min(runState.coins, runState.debt);
    runState.coins -= pay;
    runState.debt -= pay;
    SoundFX.buy();
    showToast(`Quitou ${pay} de Dívida!`, 'emerald');
    render(true);
}

function rerollMerchant() {
    const m = runState.merchant;
    if (runState.coins < m.rerollCost) {
        SoundFX.error();
        return;
    }
    runState.coins -= m.rerollCost;
    const disc = getMerchantDiscount();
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
    render(true);
}

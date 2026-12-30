function adjustBet(delta) {
    if (!runState || runState.isAnimating) return;
    const next = Math.max(1, Math.min(50, runState.bet + delta));
    if (next === runState.bet) return;
    runState.bet = next;
    SoundFX.click();
    updateCombatDOM(false);
}

function awardPlayerCoins(amount) {
    if (amount <= 0) return { paidDebt: 0, netCoins: 0 };
    let paidDebt = 0;
    let rem = amount;
    if (runState.debt > 0) {
        paidDebt = Math.min(runState.debt, rem);
        runState.debt -= paidDebt;
        rem -= paidDebt;
    }
    runState.coins += rem;
    return { paidDebt, netCoins: rem };
}

function chargePlayerCoins(amount, allowDebt = true) {
    if (amount <= 0) return { lostCoins: 0, addedDebt: 0 };
    if (runState.coins >= amount) {
        runState.coins -= amount;
        return { lostCoins: amount, addedDebt: 0 };
    }
    const lostCoins = runState.coins;
    let missing = amount - runState.coins;
    runState.coins = 0;
    let addedDebt = 0;
    if (allowDebt) {
        const debtKeepMult = getRelicVal('amnesty_contract', 0.5, 0.25, 1.0);
        missing = Math.ceil(missing * debtKeepMult);
        runState.debt += missing;
        addedDebt = missing;
    }
    return { lostCoins, addedDebt };
}

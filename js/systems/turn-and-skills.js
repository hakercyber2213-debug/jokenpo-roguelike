function prepareNextTurn(tickBossSkill = true) {
    runState.exactReveal = false;
    runState.foresightHint = null;
    runState.theaterDebuffTurn = false;

    if (tickBossSkill && !runState.bossStunned) {
        runState.bossActiveCdLeft--;
        if (runState.bossActiveCdLeft <= 0) {
            triggerBossActiveSkill();
            runState.bossActiveCdLeft = runState.boss.activeCd;
        }
    }

    if (runState.bossForcedMove) {
        runState.nextBossMove = runState.bossForcedMove;
    } else {
        runState.nextBossMove = runState.boss.chooseMove({
            playerHistory: runState.playerHistory,
            turnNumber: runState.turnNumber,
            bossFury: runState.bossFury,
            randomForced: runState.bossRandomTurns > 0,
            bluffActive: runState.bluffTurns > 0
        });
    }

    const foresightChance =
        saveData.upgrades.foresight * 0.08 + getRelicVal('third_eye', 0.15, 0.28, 0);
    if (foresightChance > 0 && Math.random() < foresightChance) {
        const actual = runState.nextBossMove;
        runState.foresightHint = `👁️ Intuição: Alta chance do Boss jogar ${MOVES[actual].emoji} ${MOVES[actual].name}!`;
    }
}

function triggerBossActiveSkill() {
    const b = runState.boss;
    runState.currentTaunt = b.dialogues.active[0];
    SoundFX.curse();

    if (b.id === 'goblin') {
        const stolen = Math.min(runState.coins, 6);
        runState.coins = Math.max(0, runState.coins - stolen);
        runState.bossCoins += stolen;
        showToast(`👺 Goblin usou Mão Leve! Roubou ${stolen} 🪙!`, 'rose');
    } else if (b.id === 'golem') {
        runState.petrifiedHand = true;
        showToast(`🗿 Golem petrificou sua mão! Só Pedra neste turno!`, 'rose');
    } else if (b.id === 'shadow') {
        runState.cursedMove = MOVE_LIST[Math.floor(Math.random() * 3)];
        showToast(`👤 Sombra selou ${MOVES[runState.cursedMove].name} neste turno!`, 'purple');
    } else if (b.id === 'queen') {
        const drain = 14;
        runState.playerHp = Math.max(1, runState.playerHp - drain);
        runState.bossHp = Math.min(runState.bossMaxHp, runState.bossHp + drain);
        triggerScreenShake();
        showToast(`👑 Rainha usou Dreno Carmesim (-${drain} HP)!`, 'rose');
    } else if (b.id === 'illusionist') {
        runState.rulesInverted = true;
        showToast(`🎩 Mago inverteu as regras do Jokenpô neste turno!`, 'purple');
    } else if (b.id === 'cronos') {
        runState.bossShield50 = true;
        runState.cursedMove = MOVE_LIST[Math.floor(Math.random() * 3)];
        showToast(`⏳ Cronos ativou Paradoxo Temporal (50% escudo + selo)!`, 'purple');
    }
}

function useCharacterSkill() {
    if (!runState || runState.isAnimating || runState.skillUsesLeft <= 0) return;
    const c = runState.character;
    runState.skillUsesLeft--;
    SoundFX.cardMagic();

    let bossDied = false;
    if (c.id === 'knight') {
        runState.nullifyActive = true;
        runState.reflectActive = true;
        showToast(`🛡️ Bastião Inabalável: bloqueia e reflete o próximo ataque!`, 'emerald');
    } else if (c.id === 'archer') {
        const dmg = Math.round(getPlayerAtk() * 1.8);
        runState.bossHp = Math.max(0, runState.bossHp - dmg);
        runState.totalDamageDealt += dmg;
        runState.exactReveal = true;
        const m = MOVES[runState.nextBossMove];
        runState.foresightHint = `🎯 TIRO CERTEIRO: Boss jogará ${m.emoji} ${m.name.toUpperCase()}!`;
        SoundFX.crit();
        triggerScreenShake();
        spawnFloatingText('boss-avatar-box', `-${dmg} 🎯`, 'text-amber-300 text-xl');
        checkBossFuryTrigger();
        if (runState.bossHp <= 0) bossDied = true;
    } else if (c.id === 'mage') {
        const c1 = randomCardInstance();
        const c2 = randomCardInstance();
        runState.bossHp = Math.max(0, runState.bossHp - 15);
        runState.totalDamageDealt += 15;
        spawnFloatingText('boss-avatar-box', `-15 ✨`, 'text-purple-300 text-xl');
        showToast(`🧙 Sifão Arcano: +${c1.name} e +${c2.name}!`, 'purple');
        addCardsToRun([c1, c2]);
        checkBossFuryTrigger();
        if (runState.bossHp <= 0) bossDied = true;
    } else if (c.id === 'rogue') {
        const stolen = Math.min(runState.bossCoins, 15);
        runState.bossCoins -= stolen;
        awardPlayerCoins(stolen);
        runState.doubleBetActive = true;
        SoundFX.coinGain();
        showToast(
            `🗡️ Saque Sombrio: roubou ${stolen} 🪙 e 2x aposta no próximo turno!`,
            'emerald'
        );
    } else if (c.id === 'monk') {
        const heal = Math.round(runState.playerMaxHp * 0.3);
        runState.playerHp = Math.min(runState.playerMaxHp, runState.playerHp + heal);
        runState.petrifiedHand = false;
        runState.cursedMove = null;
        runState.rulesInverted = false;
        runState.goldenDrawTurns = Math.max(runState.goldenDrawTurns, 2);
        spawnFloatingText('player-status-box', `+${heal} HP ☯️`, 'text-emerald-300 text-lg');
        showToast(
            `☯️ Palma do Equilíbrio: +${heal} HP, purificado e vence empates (2 turnos)!`,
            'emerald'
        );
    }

    updateCombatDOM(false);
    if (bossDied) setTimeout(() => handleBossDefeated(), 550);
}

function openTalkModal() {
    if (!runState || runState.isAnimating) return;
    SoundFX.click();
    const c = runState.character;
    document.getElementById('talk-modal-title').textContent = `💬 Falas de ${c.name}`;
    document.getElementById('talk-modal-body').innerHTML = c.phrases
        .map(
            (p, idx) => `
                <button
                    onclick="sendPlayerPhrase(${idx})"
                    class="w-full text-left p-3 rounded-2xl bg-slate-900/90 hover:bg-cyan-950/60 border border-slate-700 hover:border-cyan-400/60 transition flex items-center justify-between gap-2"
                >
                    <span class="text-xs sm:text-sm text-slate-100">"${p.text}"</span>
                    <span
                        class="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300 shrink-0"
                    >
                        ${p.cat}
                    </span>
                </button>
            `
        )
        .join('');
    const m = document.getElementById('talk-modal');
    m.classList.remove('hidden');
    m.classList.add('flex');
}

function closeTalkModal() {
    const m = document.getElementById('talk-modal');
    m.classList.add('hidden');
    m.classList.remove('flex');
}

function sendPlayerPhrase(idx) {
    closeTalkModal();
    const phrase = runState.character.phrases[idx];
    if (!phrase) return;
    SoundFX.talk();
    runState.playerSpeech = phrase.text;

    if (hasRelic('theater_mask')) {
        runState.theaterDebuffTurn = true;
        const healAmt = getRelicVal('theater_mask', 5, 10, 0);
        const debuffPct = hasUpgradedRelic('theater_mask') ? 25 : 15;
        if (!runState.theaterUsed) {
            runState.theaterUsed = true;
            runState.playerHp = Math.min(runState.playerMaxHp, runState.playerHp + healAmt);
            spawnFloatingText(
                'player-status-box',
                `+${healAmt} HP 🎭`,
                'text-emerald-300 text-sm'
            );
        }
        showToast(`🎭 Máscara Teatral: ATK do Boss -${debuffPct}% neste turno!`, 'purple');
    }

    updateCombatDOM(false);

    setTimeout(() => {
        if (!runState || currentScreen !== 'combat') return;
        const reply =
            (runState.boss.dialogues.replies && runState.boss.dialogues.replies[phrase.cat]) ||
            pickBossLine(runState.boss, 'intro');
        runState.currentTaunt = reply;
        updateCombatDOM(false);
        const bubble = document.getElementById('cmb-boss-bubble');
        if (bubble) {
            bubble.classList.remove('animate-pop-in');
            void bubble.offsetWidth;
            bubble.classList.add('animate-pop-in');
        }
    }, 420);

    setTimeout(() => {
        if (runState) {
            runState.playerSpeech = null;
            updateCombatDOM(false);
        }
    }, 3200);
}

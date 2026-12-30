function getPlayerAtk() {
    return (
        runState.baseAtk +
        runState.tempAtkBonus +
        (runState.shadowThiefTurns > 0 ? runState.shadowThiefAtkBonus : 0)
    );
}

function getPlayerCrit() {
    const leafBonus = getRelicVal('four_leaf', 15, 25, 0);
    const bluffBonus = runState.bluffTurns > 0 ? runState.bluffCritBonus : 0;
    return Math.min(
        100,
        runState.baseCrit +
            leafBonus +
            bluffBonus +
            runState.tempCritBonusTurn +
            (runState.loadedDiceActive || runState.wildJokerCrit ? 100 : 0)
    );
}

function checkBossFuryTrigger() {
    if (
        runState.boss.id === 'cronos' &&
        !runState.bossFury &&
        runState.bossHp > 0 &&
        runState.bossHp <= runState.bossMaxHp * 0.45
    ) {
        runState.bossFury = true;
        runState.currentTaunt = 'MODO FÚRIA ATIVADO! O RELÓGIO ACELERA PARA O SEU FIM!';
        SoundFX.curse();
        triggerScreenShake();
        MusicEngine.setTheme('cronos_fury');
        showToast('⏳ Cronos entrou em MODO FÚRIA (+35% ATK)!', 'rose');
    }
}

function getDrawPowerMult() {
    if (!runState || runState.drawStreak <= 0) return 1;
    return Math.round((1.1 + runState.drawStreak * 0.1) * 10) / 10;
}

function handlePlayerMove(rawMove) {
    resolveCombatTurn(rawMove);
}

function handlePlayerSkip() {
    resolveCombatTurn('skip');
}

function resolveCombatTurn(rawAction) {
    if (!runState || runState.isAnimating || currentScreen !== 'combat') return;

    let playerAction = 'skip';
    if (rawAction !== 'skip') {
        const playerMove = runState.petrifiedHand ? 'rock' : rawAction;
        if (!runState.petrifiedHand && runState.cursedMove === playerMove) {
            SoundFX.error();
            showToast('Opção selada neste turno!', 'purple');
            return;
        }
        if (runState.playerPieces[playerMove] <= 0) {
            SoundFX.error();
            showToast(
                `Sem ${MOVES[playerMove].name}! Pule a rodada ou use uma carta de recarga.`,
                'rose'
            );
            return;
        }
        playerAction = playerMove;
    }

    runState.prevRoundSnapshot = {
        playerHp: runState.playerHp,
        bossHp: runState.bossHp,
        coins: runState.coins,
        debt: runState.debt,
        bossCoins: runState.bossCoins,
        combo: runState.combo,
        turnNumber: runState.turnNumber,
        roundsWon: runState.roundsWon,
        totalDamageDealt: runState.totalDamageDealt,
        bossFury: runState.bossFury,
        bossActiveCdLeft: runState.bossActiveCdLeft,
        drawsInFight: runState.drawsInFight,
        firstWinDone: runState.firstWinDone,
        skillUsesLeft: runState.skillUsesLeft,
        phoenixUsed: runState.phoenixUsed,
        theaterUsed: runState.theaterUsed,
        theaterDebuffTurn: runState.theaterDebuffTurn,
        petrifiedHand: runState.petrifiedHand,
        cursedMove: runState.cursedMove,
        rulesInverted: runState.rulesInverted,
        bossShield50: runState.bossShield50,
        bossStunned: runState.bossStunned,
        bossForcedMove: runState.bossForcedMove,
        bossRandomTurns: runState.bossRandomTurns,
        bluffTurns: runState.bluffTurns,
        bluffCritBonus: runState.bluffCritBonus,
        bossWeakTurns: runState.bossWeakTurns,
        shadowThiefTurns: runState.shadowThiefTurns,
        shadowThiefAtkBonus: runState.shadowThiefAtkBonus,
        shadowThiefBossMult: runState.shadowThiefBossMult,
        tempAtkBonus: runState.tempAtkBonus,
        tempCritBonusTurn: runState.tempCritBonusTurn,
        loadedDiceCritDmgBonus: runState.loadedDiceCritDmgBonus,
        nullifyActive: runState.nullifyActive,
        reflectActive: runState.reflectActive,
        powerFlameMult: runState.powerFlameMult,
        loadedDiceActive: runState.loadedDiceActive,
        goldenDrawTurns: runState.goldenDrawTurns,
        vampireFangMult: runState.vampireFangMult,
        safeBetMult: runState.safeBetMult,
        doubleBetActive: runState.doubleBetActive,
        stunBellActive: runState.stunBellActive,
        stunBellBonusDmg: runState.stunBellBonusDmg,
        wildJokerActive: runState.wildJokerActive,
        wildJokerCrit: runState.wildJokerCrit,
        playerPieces: { ...runState.playerPieces },
        bossPieces: { ...runState.bossPieces },
        bossMaxPieces: runState.bossMaxPieces,
        bossSkipRegen: runState.bossSkipRegen,
        bossHandRevealTurns: runState.bossHandRevealTurns,
        drawStreak: runState.drawStreak,
        playerPressure: runState.playerPressure,
        bossPressure: runState.bossPressure,
        playerLossStreak: runState.playerLossStreak,
        bossLossStreak: runState.bossLossStreak,
        nextBossMove: runState.nextBossMove,
        exactReveal: runState.exactReveal,
        foresightHint: runState.foresightHint,
        playerHistory: [...runState.playerHistory],
        battleLog: [...runState.battleLog]
    };

    const playerWasAtMaxPressure = runState.playerPressure >= 100;
    const bossWasAtMaxPressure = runState.bossPressure >= 100;

    runState.isAnimating = true;
    let bossMove = runState.nextBossMove;

    if (playerWasAtMaxPressure && !runState.bossStunned && !runState.bossForcedMove) {
        if (playerAction !== 'skip') {
            const counterMove = runState.rulesInverted
                ? MOVES[playerAction].beats
                : MOVES[playerAction].losesTo;
            if (runState.bossPieces[counterMove] > 0) {
                bossMove = counterMove;
            } else if (runState.bossPieces[playerAction] > 0) {
                bossMove = playerAction;
            } else {
                const avail = MOVE_LIST.filter(k => runState.bossPieces[k] > 0);
                bossMove = avail.length > 0 ? avail[0] : 'skip';
            }
        } else if (bossMove === 'skip') {
            const avail = MOVE_LIST.filter(k => runState.bossPieces[k] > 0);
            if (avail.length > 0) {
                bossMove = avail[Math.floor(Math.random() * avail.length)];
            }
        }
    }

    const playerRegenAmt = getPlayerSkipRegen();
    if (playerAction === 'skip') {
        const pMax = getPlayerMaxPieces();
        MOVE_LIST.forEach(k => {
            runState.playerPieces[k] = Math.min(
                pMax[k],
                runState.playerPieces[k] + playerRegenAmt
            );
        });
    } else {
        runState.playerPieces[playerAction] = Math.max(
            0,
            runState.playerPieces[playerAction] - 1
        );
        runState.playerHistory.push(playerAction);
    }

    if (bossMove === 'skip') {
        if (!runState.bossStunned) {
            const bMax = runState.bossMaxPieces;
            const bRegen = runState.bossSkipRegen;
            MOVE_LIST.forEach(k => {
                runState.bossPieces[k] = Math.min(bMax, runState.bossPieces[k] + bRegen);
            });
        }
    } else {
        runState.bossPieces[bossMove] = Math.max(0, runState.bossPieces[bossMove] - 1);
    }

    const bothSkipped = playerAction === 'skip' && bossMove === 'skip';
    let result = 'draw';
    if (bothSkipped) {
        result = 'draw';
    } else if (playerAction === 'skip') {
        result = 'lose';
    } else if (bossMove === 'skip') {
        result = 'win';
    } else if (runState.bossStunned || runState.wildJokerActive) {
        result = 'win';
    } else if (MOVES[playerAction].beats === bossMove) {
        result = runState.rulesInverted ? 'lose' : 'win';
    } else if (MOVES[bossMove].beats === playerAction) {
        result = runState.rulesInverted ? 'win' : 'lose';
    } else {
        result = runState.goldenDrawTurns > 0 ? 'win' : 'draw';
    }

    let dmgToBoss = 0,
        dmgToPlayer = 0,
        reflectedDmg = 0;
    let coinsWon = 0,
        coinsLost = 0,
        debtAdded = 0;
    let healPlayer = 0,
        healBoss = 0,
        isCrit = false,
        nullified = false,
        msg = '';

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

    const activeDrawMult = getDrawPowerMult();

    if (result === 'win') {
        runState.roundsWon++;
        runState.combo++;
        runState.playerLossStreak = 0;
        runState.bossLossStreak++;
        runState.drawStreak = 0;

        if (runState.bossLossStreak >= 2) {
            let pGain = 25 + (saveData.upgrades.pressure || 0) * 4;
            if (hasRelic('oppressor_drum') && runState.bossLossStreak % 3 === 0) {
                const drumBonus = getRelicVal('oppressor_drum', 25, 40, 0);
                pGain += drumBonus;
                showToast(
                    `🥁 Tambor Opressor: +${drumBonus}% Pressão no Boss (seq. ${runState.bossLossStreak})!`,
                    'amber'
                );
            }
            runState.bossPressure = Math.min(100, runState.bossPressure + pGain);
        }

        let dmg = getPlayerAtk();
        if (playerAction === 'rock') dmg *= getRelicVal('granite_gauntlet', 1.3, 1.5, 1.0);
        if (playerAction === 'paper') dmg *= getRelicVal('ancient_scroll', 1.3, 1.5, 1.0);
        if (playerAction === 'scissors') dmg *= getRelicVal('runic_scissors', 1.3, 1.5, 1.0);
        if (hasRelic('fury_brazier')) {
            const hpThresh = hasUpgradedRelic('fury_brazier') ? 0.5 : 0.4;
            if (runState.playerHp < runState.playerMaxHp * hpThresh)
                dmg *= hasUpgradedRelic('fury_brazier') ? 1.55 : 1.35;
        }
        if (hasRelic('combo_amulet') && runState.combo > 1) {
            const perStep = hasUpgradedRelic('combo_amulet') ? 0.18 : 0.12;
            const cap = hasUpgradedRelic('combo_amulet') ? 0.9 : 0.6;
            dmg *= 1 + Math.min(cap, (runState.combo - 1) * perStep);
        }
        if (hasRelic('hidden_dagger') && !runState.firstWinDone) {
            dmg *= getRelicVal('hidden_dagger', 1.5, 1.8, 1.0);
            runState.firstWinDone = true;
        }
        if (runState.powerFlameMult > 0) {
            dmg *= runState.powerFlameMult;
            runState.powerFlameMult = 0;
        }
        if (activeDrawMult > 1) {
            dmg *= activeDrawMult;
        }
        if (runState.bossShield50) dmg *= 0.5;

        const critChance = getPlayerCrit() / 100;
        if (Math.random() < critChance) {
            isCrit = true;
            const critMult =
                getRelicVal('precision_quiver', 2.2, 2.6, 1.75) +
                runState.loadedDiceCritDmgBonus;
            dmg *= critMult;
        }
        if (runState.stunBellActive && runState.stunBellBonusDmg > 0)
            dmg += runState.stunBellBonusDmg;
        dmgToBoss = Math.max(1, Math.round(dmg));

        let betWin = runState.bet;
        if (runState.safeBetMult > 0) betWin *= runState.safeBetMult;
        if (runState.doubleBetActive) betWin *= 2;
        betWin += getRelicVal('gambler_crown', 3, 6, 0);
        coinsWon = Math.min(runState.bossCoins, betWin);

        if (runState.vampireFangMult > 0) {
            healPlayer += Math.round(dmgToBoss * runState.vampireFangMult);
            runState.vampireFangMult = 0;
        }
        const vampPct = getRelicVal('vampire_tooth', 0.15, 0.25, 0);
        if (vampPct > 0) healPlayer += Math.max(1, Math.round(dmgToBoss * vampPct));
        if (saveData.upgrades.vampirism > 0)
            healPlayer += Math.max(
                1,
                Math.round(runState.playerMaxHp * (saveData.upgrades.vampirism * 0.03))
            );

        if (runState.stunBellActive) {
            runState.bossStunned = true;
            runState.stunBellActive = false;
            runState.stunBellBonusDmg = 0;
        } else runState.bossStunned = false;

        const drawTag = activeDrawMult > 1 ? ` (${activeDrawMult.toFixed(1)}x)` : '';
        const skipTag = bossMove === 'skip' ? ' (Boss pulou!)' : '';
        msg = isCrit
            ? `CRÍTICO! -${dmgToBoss} HP${drawTag}${skipTag}`
            : `VITÓRIA! -${dmgToBoss} HP${drawTag}${skipTag}`;
    } else if (result === 'lose') {
        runState.combo = 0;
        runState.bossLossStreak = 0;
        runState.playerLossStreak++;
        runState.drawStreak = 0;
        runState.bossStunned = false;
        runState.stunBellActive = false;
        runState.stunBellBonusDmg = 0;

        if (runState.playerLossStreak >= 2) {
            const incMult = getRelicVal('serenity_incense', 0.6, 0.35, 1.0);
            const pGain = Math.max(1, Math.round(25 * incMult));
            runState.playerPressure = Math.min(100, runState.playerPressure + pGain);
        }

        if (runState.nullifyActive) {
            runState.nullifyActive = false;
            nullified = true;
            if (runState.reflectActive) {
                runState.reflectActive = false;
                reflectedDmg = runState.bossAtk;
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
            let dmg = runState.bossAtk;
            if (runState.boss.id === 'golem' && bossMove === 'rock') dmg *= 1.35;
            if (runState.boss.id === 'cronos' && runState.bossFury) dmg *= 1.35;
            if (runState.bossWeakTurns > 0) dmg *= 0.5;
            if (runState.shadowThiefTurns > 0) dmg *= runState.shadowThiefBossMult;
            if (runState.theaterDebuffTurn)
                dmg *= hasUpgradedRelic('theater_mask') ? 0.75 : 0.85;
            if (activeDrawMult > 1) dmg *= activeDrawMult;
            dmg *= getRelicVal('steel_buckler', 0.8, 0.68, 1.0);

            dmgToPlayer = Math.max(1, Math.round(dmg));
            const mirrorPct = getRelicVal('cracked_mirror', 0.2, 0.35, 0);
            if (mirrorPct > 0) reflectedDmg = Math.max(1, Math.round(dmgToPlayer * mirrorPct));
            if (runState.boss.id === 'queen') healBoss = 8;

            const dieChance = getRelicVal('fortune_die', 0.25, 0.45, 0);
            const avoidedCoinLoss = dieChance > 0 && Math.random() < dieChance;
            if (!avoidedCoinLoss) {
                const charge = chargePlayerCoins(runState.bet, true);
                coinsLost = charge.lostCoins;
                debtAdded = charge.addedDebt;
            }
            const drawTag = activeDrawMult > 1 ? ` (${activeDrawMult.toFixed(1)}x)` : '';
            msg =
                playerAction === 'skip'
                    ? `PULOU (+${playerRegenAmt} de cada) • -${dmgToPlayer} DANO${drawTag}`
                    : `SOFREU -${dmgToPlayer} DANO${drawTag}`;
        }
    } else {
        runState.combo = 0;
        runState.playerLossStreak = 0;
        runState.bossLossStreak = 0;
        runState.bossStunned = false;

        if (bothSkipped) {
            runState.drawStreak = 0;
            msg = `AMBOS PULARAM (+${playerRegenAmt} peças p/ você)!`;
        } else {
            runState.drawsInFight++;
            runState.drawStreak++;
            const nextPower = getDrawPowerMult().toFixed(1);
            msg = `EMPATE! Poder Acumulado: ${nextPower}x`;
            const drawDmg =
                saveData.upgrades.drawMastery * 3 + getRelicVal('destiny_scale', 10, 18, 0);
            const drawHeal = saveData.upgrades.drawMastery * 2;
            if (drawDmg > 0) {
                dmgToBoss = drawDmg;
                msg = `EMPATE! (-${dmgToBoss} Boss • Poder ${nextPower}x)`;
            }
            if (drawHeal > 0) healPlayer = drawHeal;
            runState.bossActiveCdLeft += getRelicVal('frost_crystal', 1, 2, 0);
            if (
                hasRelic('inversion_orb') &&
                (hasUpgradedRelic('inversion_orb') || runState.drawsInFight % 2 === 0)
            ) {
                const c = randomCardInstance();
                showToast(`🔮 Orbe da Inversão: +${c.icon} ${c.name}!`, 'purple');
                setTimeout(() => addCardsToRun([c]), 920);
            }
        }
    }

    if (bossWasAtMaxPressure) runState.bossPressure = 70;
    if (playerWasAtMaxPressure) runState.playerPressure = 70;

    runState.petrifiedHand = false;
    runState.cursedMove = null;
    runState.rulesInverted = false;
    runState.bossShield50 = false;
    runState.bossForcedMove = null;
    runState.loadedDiceActive = false;
    runState.loadedDiceCritDmgBonus = 0;
    runState.tempCritBonusTurn = 0;
    runState.safeBetMult = 0;
    runState.doubleBetActive = false;
    runState.wildJokerActive = false;
    runState.wildJokerCrit = false;
    if (runState.goldenDrawTurns > 0) runState.goldenDrawTurns--;
    if (runState.bossRandomTurns > 0) runState.bossRandomTurns--;
    if (runState.bluffTurns > 0) runState.bluffTurns--;
    if (runState.bossWeakTurns > 0) runState.bossWeakTurns--;
    if (runState.shadowThiefTurns > 0) runState.shadowThiefTurns--;
    if (runState.bossHandRevealTurns > 0) runState.bossHandRevealTurns--;

    runState.lastClash = {
        p: playerAction,
        b: bossMove,
        res: result,
        isCrit,
        nullified,
        msg,
        clashId: Date.now()
    };
    updateCombatDOM(true);

    setTimeout(() => {
        const totalBossDmg = dmgToBoss + reflectedDmg;
        if (totalBossDmg > 0) {
            runState.bossHp = Math.max(0, runState.bossHp - totalBossDmg);
            runState.totalDamageDealt += totalBossDmg;
        }
        if (coinsWon > 0) {
            runState.bossCoins = Math.max(0, runState.bossCoins - coinsWon);
            awardPlayerCoins(coinsWon);
        }
        if (healPlayer > 0)
            runState.playerHp = Math.min(runState.playerMaxHp, runState.playerHp + healPlayer);
        if (healBoss > 0 && runState.bossHp > 0)
            runState.bossHp = Math.min(runState.bossMaxHp, runState.bossHp + healBoss);
        if (dmgToPlayer > 0) {
            runState.playerHp = Math.max(0, runState.playerHp - dmgToPlayer);
            if (runState.playerHp <= 0 && hasRelic('phoenix_heart') && !runState.phoenixUsed) {
                runState.phoenixUsed = true;
                const revivePct = getRelicVal('phoenix_heart', 0.4, 0.65, 0.4);
                runState.playerHp = Math.round(runState.playerMaxHp * revivePct);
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
                if (coinsLost > 0 || debtAdded > 0) SoundFX.coinLose();
            }
        } else {
            SoundFX.draw();
        }

        if (runState.bossHp <= 0)
            runState.currentTaunt = pickBossLine(runState.boss, 'defeat');
        else if (bossMove === 'skip')
            runState.currentTaunt = pickBossLine(runState.boss, 'skip');
        else if (runState.bossHp <= runState.bossMaxHp * 0.35 && result === 'win')
            runState.currentTaunt = pickBossLine(runState.boss, 'lowHp');
        else if (result === 'win')
            runState.currentTaunt = pickBossLine(runState.boss, 'bossLose');
        else if (result === 'lose')
            runState.currentTaunt = pickBossLine(runState.boss, 'bossWin');
        else runState.currentTaunt = pickBossLine(runState.boss, 'draw');

        checkBossFuryTrigger();
        runState.battleLog.unshift({ p: playerAction, b: bossMove, res: result });
        if (runState.battleLog.length > 5) runState.battleLog.pop();

        updateCombatDOM(false);

        if (totalBossDmg > 0)
            spawnFloatingText(
                'boss-avatar-box',
                `-${totalBossDmg}${isCrit ? '!' : ''}`,
                isCrit ? 'text-amber-300 text-xl' : 'text-cyan-300 text-lg'
            );
        if (dmgToPlayer > 0)
            spawnFloatingText('player-status-box', `-${dmgToPlayer}`, 'text-rose-400 text-lg');
        if (healPlayer > 0)
            spawnFloatingText(
                'player-status-box',
                `+${healPlayer}`,
                'text-emerald-400 text-base'
            );
        if (coinsWon > 0)
            spawnFloatingText(
                'player-coins-badge',
                `+${coinsWon}🪙`,
                'text-amber-300 text-xs'
            );
        if (coinsLost > 0 || debtAdded > 0)
            spawnFloatingText(
                'player-coins-badge',
                `-${coinsLost + debtAdded}🪙`,
                'text-rose-400 text-xs'
            );
    }, 360);

    setTimeout(() => {
        if (runState.playerHp <= 0) handleDefeat();
        else if (runState.bossHp <= 0) handleBossDefeated();
        else {
            runState.turnNumber++;
            runState.isAnimating = false;
            prepareNextTurn(true);
            updateCombatDOM(false);
        }
    }, 900);
}

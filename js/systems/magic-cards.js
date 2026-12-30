function openDeckModal() {
    if (!runState || runState.isAnimating) return;
    SoundFX.click();
    const inCombat = currentScreen === 'combat';
    document.getElementById('deck-modal-title').textContent =
        `🃏 Baralho Mágico (${runState.cards.length}/${getMaxDeckSize()})`;
    const body = document.getElementById('deck-modal-body');
    if (runState.cards.length === 0) {
        body.innerHTML = `
            <div class="col-span-full text-center py-8 text-slate-400 text-sm">
                Seu baralho está vazio. Compre cartas no Comerciante, ganhe em Baús ou equipe
                na Loja de Cartas Iniciais!
            </div>
        `;
    } else {
        body.innerHTML = runState.cards
            .map(c => {
                const noSnapshot = c.id === 'rewind' && !runState.prevRoundSnapshot;
                const disabled = !inCombat || noSnapshot;
                const btnLabel = !inCombat
                    ? '⚔️ Somente em combate'
                    : noSnapshot
                      ? 'Sem round anterior'
                      : '✨ Usar Carta';
                const rStyle = (RARITY_STYLES[c.rarity] || RARITY_STYLES['Comum']).badge;
                return `
                    <div
                        class="rounded-2xl border ${c.color} ${c.upgraded ? 'upgraded-card' : ''} p-3 flex flex-col justify-between gap-2"
                    >
                        <div>
                            <div class="flex items-center justify-between gap-2 mb-1">
                                <span class="text-2xl">${c.icon}</span>
                                <div class="flex items-center gap-1">
                                    ${c.upgraded ? '<span class="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950">+1</span>' : ''}
                                    <span
                                        class="text-[10px] font-bold px-2 py-0.5 rounded-full ${rStyle}"
                                    >
                                        ${c.rarity}
                                    </span>
                                </div>
                            </div>
                            <div class="font-bold text-sm text-white">
                                ${c.name}${c.upgraded ? ' <span class="text-amber-300">+1</span>' : ''}
                            </div>
                            <p class="text-[11px] text-slate-300 mt-0.5 leading-snug">
                                ${getCardDesc(c)}
                            </p>
                        </div>
                        <button
                            onclick="useMagicCard(${c.uid})"
                            ${disabled ? 'disabled' : ''}
                            class="btn-arcade w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-extrabold"
                        >
                            ${btnLabel}
                        </button>
                    </div>
                `;
            })
            .join('');
    }
    const m = document.getElementById('deck-modal');
    m.classList.remove('hidden');
    m.classList.add('flex');
}

function closeDeckModal() {
    const m = document.getElementById('deck-modal');
    m.classList.add('hidden');
    m.classList.remove('flex');
}

function playCardVfx(card, subtitle) {
    const overlay = document.getElementById('card-vfx-overlay');
    if (!overlay) return;
    overlay.innerHTML = `
        <div class="relative flex flex-col items-center justify-center">
            <div class="absolute inset-0 flex items-center justify-center">
                <div
                    class="w-36 h-36 rounded-full border-4 ${card.upgraded ? 'border-amber-400/80' : 'border-purple-400/70'} animate-ring-big"
                ></div>
            </div>
            <div
                class="animate-card-vfx px-6 py-4 rounded-3xl bg-slate-900/95 border-2 ${card.upgraded ? 'border-amber-400' : 'border-purple-400'} backdrop-blur-md shadow-2xl text-center"
            >
                <div class="text-5xl mb-1.5">${card.icon}</div>
                <div class="font-display font-black text-lg text-white">
                    ${card.name}${card.upgraded ? ' +1' : ''}
                </div>
                <div class="text-xs font-bold mt-1 text-cyan-300">${subtitle}</div>
            </div>
        </div>
    `;
    overlay.classList.remove('hidden');
    overlay.classList.add('flex');
    setTimeout(() => {
        overlay.classList.add('hidden');
        overlay.classList.remove('flex');
        overlay.innerHTML = '';
    }, 900);
}

function useMagicCard(uid) {
    if (!runState || runState.isAnimating || currentScreen !== 'combat') return;
    const idx = runState.cards.findIndex(c => c.uid === uid);
    if (idx === -1) return;
    const card = runState.cards[idx];
    const up = !!card.upgraded;
    closeDeckModal();

    const clockChance = getRelicVal('broken_clock', 0.2, 0.35, 0);
    const preserved = clockChance > 0 && Math.random() < clockChance;
    if (!preserved) runState.cards.splice(idx, 1);
    else showToast('⏱️ Relógio Quebrado preservou sua carta!', 'purple');

    runState.isAnimating = true;
    runState.currentTaunt = pickBossLine(runState.boss, 'playerCard');
    let bossDied = false;
    let pendingNewCards = null;
    let sub = 'Ativada!';

    switch (card.id) {
        case 'magnifier':
            runState.bossPassiveRevealed = true;
            if (up) {
                runState.bossHp = Math.max(0, runState.bossHp - 12);
                runState.totalDamageDealt += 12;
                sub = `Passiva revelada + 12 Dano!`;
                if (runState.bossHp <= 0) bossDied = true;
            } else {
                sub = `Passiva revelada: ${runState.boss.passiveName}!`;
            }
            SoundFX.cardMagic();
            break;
        case 'spyglass':
            runState.bossActiveRevealed = true;
            if (up) {
                runState.bossActiveCdLeft += 1;
                sub = `Ativa revelada + CD Boss +1t!`;
            } else {
                sub = `Ativa revelada: ${runState.boss.activeName} (CD: ${runState.bossActiveCdLeft})!`;
            }
            SoundFX.cardMagic();
            break;
        case 'regen': {
            const heal = Math.round(runState.playerMaxHp * (up ? 0.55 : 0.35));
            runState.playerHp = Math.min(runState.playerMaxHp, runState.playerHp + heal);
            sub = `+${heal} HP Restaurado!`;
            SoundFX.cardMagic();
            break;
        }
        case 'true_strike': {
            const dmg = Math.round(getPlayerAtk() * (up ? 1.8 : 1.2));
            runState.bossHp = Math.max(0, runState.bossHp - dmg);
            runState.totalDamageDealt += dmg;
            sub = `-${dmg} Dano Garantido!`;
            SoundFX.cardStrike();
            triggerScreenShake();
            if (runState.bossHp <= 0) bossDied = true;
            break;
        }
        case 'rewind': {
            const s = runState.prevRoundSnapshot;
            if (s) {
                const wasFury = runState.bossFury;
                runState.playerHp = s.playerHp;
                runState.bossHp = s.bossHp;
                runState.coins = s.coins;
                runState.debt = s.debt;
                runState.bossCoins = s.bossCoins;
                runState.combo = s.combo;
                runState.turnNumber = s.turnNumber;
                runState.roundsWon = s.roundsWon;
                runState.totalDamageDealt = s.totalDamageDealt;
                runState.bossFury = s.bossFury;
                runState.bossActiveCdLeft = s.bossActiveCdLeft;
                runState.drawsInFight = s.drawsInFight;
                runState.firstWinDone = s.firstWinDone;
                runState.skillUsesLeft = s.skillUsesLeft;
                runState.phoenixUsed = s.phoenixUsed;
                runState.theaterUsed = s.theaterUsed;
                runState.theaterDebuffTurn = s.theaterDebuffTurn;
                runState.petrifiedHand = s.petrifiedHand;
                runState.cursedMove = s.cursedMove;
                runState.rulesInverted = s.rulesInverted;
                runState.bossShield50 = s.bossShield50;
                runState.bossStunned = s.bossStunned;
                runState.bossForcedMove = s.bossForcedMove;
                runState.bossRandomTurns = s.bossRandomTurns;
                runState.bluffTurns = s.bluffTurns;
                runState.bluffCritBonus = s.bluffCritBonus;
                runState.bossWeakTurns = s.bossWeakTurns;
                runState.shadowThiefTurns = s.shadowThiefTurns;
                runState.shadowThiefAtkBonus = s.shadowThiefAtkBonus;
                runState.shadowThiefBossMult = s.shadowThiefBossMult;
                runState.tempAtkBonus = s.tempAtkBonus;
                runState.tempCritBonusTurn = s.tempCritBonusTurn;
                runState.loadedDiceCritDmgBonus = s.loadedDiceCritDmgBonus;
                runState.nullifyActive = s.nullifyActive;
                runState.reflectActive = s.reflectActive;
                runState.powerFlameMult = s.powerFlameMult;
                runState.loadedDiceActive = s.loadedDiceActive;
                runState.goldenDrawTurns = s.goldenDrawTurns;
                runState.vampireFangMult = s.vampireFangMult;
                runState.safeBetMult = s.safeBetMult;
                runState.doubleBetActive = s.doubleBetActive;
                runState.stunBellActive = s.stunBellActive;
                runState.stunBellBonusDmg = s.stunBellBonusDmg;
                runState.wildJokerActive = s.wildJokerActive;
                runState.wildJokerCrit = s.wildJokerCrit;
                runState.nextBossMove = s.nextBossMove;
                runState.exactReveal = s.exactReveal;
                runState.foresightHint = s.foresightHint;
                runState.playerHistory = [...s.playerHistory];
                runState.battleLog = [...s.battleLog];
                runState.lastClash = null;
                runState.prevRoundSnapshot = null;
                if (wasFury && !runState.bossFury) MusicEngine.setTheme(runState.boss.id);
            }
            if (up) runState.playerHp = Math.min(runState.playerMaxHp, runState.playerHp + 15);
            sub = up ? 'Round revertido +15 HP!' : 'Último round revertido!';
            SoundFX.cardMagic();
            break;
        }
        case 'nullify':
            runState.nullifyActive = true;
            if (up) runState.playerHp = Math.min(runState.playerMaxHp, runState.playerHp + 15);
            sub = up ? 'Próximo dano anulado +15 HP!' : 'Próximo dano anulado!';
            SoundFX.cardMagic();
            break;
        case 'oracle':
            runState.exactReveal = true;
            if (up) runState.tempCritBonusTurn += 25;
            runState.foresightHint = `🔮 ORÁCULO: Boss vai jogar ${MOVES[runState.nextBossMove].emoji} ${MOVES[runState.nextBossMove].name.toUpperCase()}!`;
            sub = up
                ? `Boss: ${MOVES[runState.nextBossMove].name} (+25% Crít)!`
                : `Boss jogará ${MOVES[runState.nextBossMove].name}!`;
            SoundFX.cardMagic();
            break;
        case 'power_flame':
            runState.powerFlameMult = Math.max(runState.powerFlameMult, up ? 2.75 : 2.0);
            sub = up
                ? 'Próximo golpe vencedor: 2.75x Dano!'
                : 'Próximo golpe vencedor: 2x Dano!';
            SoundFX.cardMagic();
            break;
        case 'purify': {
            const heal = up ? 30 : 15;
            runState.petrifiedHand = false;
            runState.cursedMove = null;
            runState.rulesInverted = false;
            runState.playerHp = Math.min(runState.playerMaxHp, runState.playerHp + heal);
            sub = `Debuffs removidos +${heal} HP!`;
            SoundFX.cardMagic();
            break;
        }
        case 'scissor_fingers':
            runState.bossForcedMove = 'scissors';
            runState.nextBossMove = 'scissors';
            runState.exactReveal = true;
            runState.foresightHint = `⛓️ FORÇADO: Boss jogará ${MOVES.scissors.emoji} TESOURA neste turno!`;
            if (up) {
                runState.bossHp = Math.max(0, runState.bossHp - 10);
                runState.totalDamageDealt += 10;
                if (runState.bossHp <= 0) bossDied = true;
            }
            sub = up ? 'Boss: TESOURA (-10 HP)!' : 'Boss forçado a jogar TESOURA!';
            SoundFX.cardMagic();
            break;
        case 'rock_curse':
            runState.bossForcedMove = 'rock';
            runState.nextBossMove = 'rock';
            runState.exactReveal = true;
            runState.foresightHint = `⛓️ FORÇADO: Boss jogará ${MOVES.rock.emoji} PEDRA neste turno!`;
            if (up) {
                runState.bossHp = Math.max(0, runState.bossHp - 10);
                runState.totalDamageDealt += 10;
                if (runState.bossHp <= 0) bossDied = true;
            }
            sub = up ? 'Boss: PEDRA (-10 HP)!' : 'Boss forçado a jogar PEDRA!';
            SoundFX.cardMagic();
            break;
        case 'paper_bind':
            runState.bossForcedMove = 'paper';
            runState.nextBossMove = 'paper';
            runState.exactReveal = true;
            runState.foresightHint = `⛓️ FORÇADO: Boss jogará ${MOVES.paper.emoji} PAPEL neste turno!`;
            if (up) {
                runState.bossHp = Math.max(0, runState.bossHp - 10);
                runState.totalDamageDealt += 10;
                if (runState.bossHp <= 0) bossDied = true;
            }
            sub = up ? 'Boss: PAPEL (-10 HP)!' : 'Boss forçado a jogar PAPEL!';
            SoundFX.cardMagic();
            break;
        case 'invert_mirror':
            runState.rulesInverted = !runState.rulesInverted;
            if (up) runState.tempCritBonusTurn += 15;
            sub = up ? 'Regras invertidas (+15% Crít)!' : 'Regras do Jokenpô invertidas!';
            SoundFX.cardMagic();
            break;
        case 'gold_magnet': {
            const st = Math.min(runState.bossCoins, up ? 20 : 12);
            runState.bossCoins -= st;
            awardPlayerCoins(st);
            sub = `Roubou ${st} 🪙 do Boss!`;
            SoundFX.coinGain();
            break;
        }
        case 'loaded_dice':
            runState.loadedDiceActive = true;
            if (up) runState.loadedDiceCritDmgBonus = 0.25;
            sub = up ? '100% Crítico +25% dano crítico!' : '100% Crítico no próximo turno!';
            SoundFX.cardMagic();
            break;
        case 'eternal_ice':
            runState.bossActiveCdLeft += up ? 3 : 2;
            sub = `Cooldown do Boss +${up ? 3 : 2} turnos!`;
            SoundFX.cardMagic();
            break;
        case 'shadow_thief':
            runState.shadowThiefTurns = up ? 3 : 2;
            runState.shadowThiefAtkBonus = up ? 12 : 8;
            runState.shadowThiefBossMult = up ? 0.6 : 0.7;
            sub = up ? 'Boss -40% ATK e +12 ATK (3t)!' : 'Boss -30% ATK e +8 ATK (2t)!';
            SoundFX.cardMagic();
            break;
        case 'golden_draw':
            runState.goldenDrawTurns = Math.max(runState.goldenDrawTurns, up ? 2 : 1);
            sub = up ? 'Empate = vitória (2 turnos)!' : 'Empate conta como vitória!';
            SoundFX.cardMagic();
            break;
        case 'blood_pact': {
            const cost = Math.max(1, Math.round(runState.playerHp * (up ? 0.1 : 0.15)));
            runState.playerHp = Math.max(1, runState.playerHp - cost);
            const dmg = Math.round(getPlayerAtk() * (up ? 2.8 : 2.2));
            runState.bossHp = Math.max(0, runState.bossHp - dmg);
            runState.totalDamageDealt += dmg;
            sub = `-${cost} HP → -${dmg} Dano no Boss!`;
            SoundFX.cardStrike();
            triggerScreenShake();
            if (runState.bossHp <= 0) bossDied = true;
            break;
        }
        case 'tax_pardon':
            runState.debt = 0;
            runState.coins += up ? 18 : 10;
            sub = `Dívida zerada +${up ? 18 : 10} 🪙!`;
            SoundFX.coinGain();
            break;
        case 'chaos_gale': {
            const dmg = up ? 16 : 8;
            runState.bossRandomTurns = up ? 3 : 2;
            runState.bossHp = Math.max(0, runState.bossHp - dmg);
            runState.totalDamageDealt += dmg;
            sub = `IA aleatória (${up ? 3 : 2}t) + ${dmg} Dano!`;
            SoundFX.cardMagic();
            if (runState.bossHp <= 0) bossDied = true;
            break;
        }
        case 'vampire_fang':
            runState.vampireFangMult = Math.max(runState.vampireFangMult, up ? 1.3 : 1.0);
            sub = up ? 'Próximo golpe cura 130% do dano!' : 'Próximo golpe cura 100% do dano!';
            SoundFX.cardMagic();
            break;
        case 'safe_bet':
            runState.safeBetMult = Math.max(runState.safeBetMult, up ? 4 : 3);
            sub = up ? 'Ganho da aposta 4x neste turno!' : 'Ganho da aposta 3x neste turno!';
            SoundFX.coinGain();
            break;
        case 'bluff_mask':
            runState.bluffTurns = up ? 4 : 3;
            runState.bluffCritBonus = up ? 30 : 20;
            sub = up ? 'IA confusa (4t) e +30% Crít!' : 'IA confusa (3t) e +20% Crít!';
            SoundFX.cardMagic();
            break;
        case 'transmute_gold': {
            const cost = up ? 8 : 10;
            const gain = up ? 16 : 10;
            if (runState.coins >= cost) {
                runState.coins -= cost;
                runState.tempAtkBonus += gain;
                sub = `-${cost} 🪙 → +${gain} ATK nesta luta!`;
                SoundFX.buy();
            } else {
                sub = `Moedas insuficientes (<${cost} 🪙)!`;
                SoundFX.error();
            }
            break;
        }
        case 'stun_bell':
            runState.stunBellActive = true;
            runState.stunBellBonusDmg = up ? 12 : 0;
            sub = up ? 'Ao vencer: Atordoa +12 dano!' : 'Se vencer, atordoa o Boss!';
            SoundFX.cardMagic();
            break;
        case 'sticky_web':
            runState.bossWeakTurns = up ? 3 : 2;
            sub = `ATK do Boss -50% (${up ? 3 : 2} turnos)!`;
            SoundFX.cardMagic();
            break;
        case 'shooting_star': {
            const dmg = up
                ? 30 + Math.floor(Math.random() * 46)
                : 15 + Math.floor(Math.random() * 41);
            const coins = up ? 14 : 8;
            runState.bossHp = Math.max(0, runState.bossHp - dmg);
            runState.totalDamageDealt += dmg;
            awardPlayerCoins(coins);
            sub = `-${dmg} Dano + ${coins} 🪙!`;
            SoundFX.cardStrike();
            triggerScreenShake();
            if (runState.bossHp <= 0) bossDied = true;
            break;
        }
        case 'wild_joker':
            runState.wildJokerActive = true;
            runState.wildJokerCrit = up;
            sub = up
                ? 'Vitória + Crítico garantidos!'
                : 'Vitória garantida na próxima jogada!';
            SoundFX.cardMagic();
            break;
        case 'magic_pouch': {
            const count = up ? 3 : 2;
            const drawn = [];
            for (let i = 0; i < count; i++) drawn.push(randomCardInstance());
            sub = `+${count} Cartas Mágicas no baralho!`;
            SoundFX.cardMagic();
            pendingNewCards = drawn;
            break;
        }
    }

    checkBossFuryTrigger();
    playCardVfx(card, sub);
    updateCombatDOM(false);

    setTimeout(() => {
        if (pendingNewCards) addCardsToRun(pendingNewCards);
        runState.isAnimating = false;
        if (bossDied) handleBossDefeated();
        else updateCombatDOM(false);
    }, 720);
}

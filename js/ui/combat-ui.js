function renderCombatShell(anim = '') {
    const b = runState.boss;
    const c = runState.character;
    return `
        <div
            id="combat-view"
            class="w-full max-w-3xl mx-auto flex flex-col gap-2 py-1 ${anim}"
        >
            <div
                class="flex items-center justify-between gap-1.5 bg-panel/95 border border-slate-800 rounded-2xl px-2.5 sm:px-3 py-2"
            >
                <span
                    id="cmb-floor-label"
                    class="text-xs font-extrabold text-purple-300 whitespace-nowrap"
                ></span>
                <div class="flex items-center gap-1.5">
                    <button
                        onclick="openRelicsModal()"
                        class="px-2 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-amber-500/40 text-[11px] font-bold text-amber-300 whitespace-nowrap"
                    >
                        ✨
                        <span id="cmb-relics-count">0/5</span>
                    </button>
                    ${renderAudioBtn()}
                    <button
                        onclick="confirmAbandonRun()"
                        class="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-900/60 border border-slate-700 text-xs font-bold text-slate-300"
                    >
                        Sair
                    </button>
                </div>
            </div>

            <div
                class="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-1.5 sm:gap-3 items-stretch w-full"
            >
                <div
                    id="cmb-boss-card"
                    class="min-w-0 overflow-hidden bg-panel/95 border border-slate-700/80 rounded-2xl p-2 sm:p-3 flex flex-col justify-between gap-1.5 relative"
                >
                    <div class="flex items-center gap-1.5 min-w-0">
                        <div
                            id="boss-avatar-box"
                            class="relative w-9 h-9 sm:w-13 sm:h-13 shrink-0 bg-slate-900 rounded-xl p-0.5 border border-slate-700"
                        >
                            ${b.svg}
                            <span
                                id="cmb-fury-badge"
                                class="hidden absolute -top-1.5 -right-1.5 px-1 py-0.5 rounded-full bg-rose-600 text-[8px] font-black text-white"
                            >
                                FÚRIA
                            </span>
                        </div>
                        <div class="min-w-0 flex-1">
                            <div
                                class="font-display font-bold text-[11px] sm:text-sm text-white truncate"
                            >
                                ${b.displayName}
                            </div>
                            <div class="flex flex-wrap items-center gap-1 mt-0.5">
                                <span
                                    class="text-[8px] sm:text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${b.diffColor}"
                                >
                                    ${b.difficulty}
                                </span>
                                <span
                                    id="cmb-boss-atk"
                                    class="text-[10px] font-bold text-rose-300"
                                ></span>
                            </div>
                        </div>
                    </div>

                    <div
                        class="w-full h-4 bg-slate-900 rounded-full overflow-hidden border border-slate-700 relative"
                    >
                        <div
                            id="boss-hp-trail"
                            class="hp-trail absolute inset-y-0 left-0 bg-amber-300/80"
                            style="width:100%"
                        ></div>
                        <div
                            id="boss-hp-fill"
                            class="hp-fill absolute inset-y-0 left-0 bg-gradient-to-r from-rose-600 to-orange-500"
                            style="width:100%"
                        ></div>
                        <div
                            id="boss-hp-text"
                            class="absolute inset-0 flex items-center justify-center text-[9px] sm:text-[10px] font-extrabold text-white drop-shadow"
                        ></div>
                    </div>

                    <div
                        class="w-full h-3.5 bg-slate-950 rounded-full overflow-hidden border border-slate-700/90 relative"
                        title="Pressão do Boss: em 100%, você vê a próxima jogada dele com 100% de certeza!"
                    >
                        <div
                            id="boss-pressure-fill"
                            class="hp-fill absolute inset-y-0 left-0 bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-300"
                            style="width:0%"
                        ></div>
                        <div
                            id="boss-pressure-text"
                            class="absolute inset-0 flex items-center justify-center text-[8px] sm:text-[9px] font-extrabold text-white drop-shadow"
                        ></div>
                    </div>

                    <div
                        class="flex flex-wrap items-center gap-1 text-[9px] sm:text-[10px] min-w-0"
                    >
                        <span
                            id="cmb-boss-coins"
                            class="px-1.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/30 text-amber-300 font-bold shrink-0"
                        ></span>
                        <span
                            id="cmb-boss-pieces"
                            class="px-1.5 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-400 font-bold shrink-0"
                        ></span>
                        <span
                            id="cmb-boss-passive"
                            class="px-1.5 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-400 truncate max-w-full"
                        ></span>
                        <span
                            id="cmb-boss-active"
                            class="px-1.5 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-400 truncate max-w-full"
                        ></span>
                    </div>

                    <div id="cmb-boss-bubble" class="speech-bubble-boss px-2 py-1 mt-0.5">
                        <p
                            id="cmb-boss-taunt"
                            class="text-[10px] sm:text-[11px] italic text-amber-100 leading-snug break-words"
                        ></p>
                    </div>
                </div>

                <div class="flex flex-col items-center justify-center px-0.5 shrink-0">
                    <div
                        class="w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-purple-600 to-rose-600 border-2 border-amber-300/70 flex items-center justify-center font-display font-black text-[10px] sm:text-sm text-white shadow-lg glow-purple"
                    >
                        VS
                    </div>
                    <span
                        id="cmb-turn-badge"
                        class="text-[9px] sm:text-[10px] font-bold text-slate-400 mt-1 whitespace-nowrap"
                    >
                        T1
                    </span>
                    <div
                        id="cmb-field-badges"
                        class="flex flex-col items-center gap-1 mt-1"
                    ></div>
                </div>

                <div
                    id="player-status-box"
                    class="min-w-0 overflow-hidden bg-panel/95 border border-slate-700/80 rounded-2xl p-2 sm:p-3 flex flex-col justify-between gap-1.5 relative"
                >
                    <div class="flex items-center justify-end gap-1.5 min-w-0">
                        <div class="min-w-0 flex-1 text-right">
                            <div
                                class="font-display font-bold text-[11px] sm:text-sm text-white truncate"
                            >
                                ${c.name}
                            </div>
                            <div
                                id="cmb-player-stats"
                                class="text-[9px] sm:text-[10px] text-slate-300 truncate"
                            ></div>
                        </div>
                        <div
                            class="w-9 h-9 sm:w-13 sm:h-13 shrink-0 bg-slate-900 rounded-xl border border-cyan-500/40 flex items-center justify-center text-xl sm:text-2xl"
                        >
                            ${c.emoji}
                        </div>
                    </div>

                    <div
                        class="w-full h-4 bg-slate-900 rounded-full overflow-hidden border border-slate-700 relative"
                    >
                        <div
                            id="player-hp-trail"
                            class="hp-trail absolute inset-y-0 left-0 bg-rose-400/80"
                            style="width:100%"
                        ></div>
                        <div
                            id="player-hp-fill"
                            class="hp-fill absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-600 to-teal-400"
                            style="width:100%"
                        ></div>
                        <div
                            id="player-hp-text"
                            class="absolute inset-0 flex items-center justify-center text-[9px] sm:text-[10px] font-extrabold text-white drop-shadow"
                        ></div>
                    </div>

                    <div
                        class="w-full h-3.5 bg-slate-950 rounded-full overflow-hidden border border-slate-700/90 relative"
                        title="Sua Pressão: em 100%, o Boss lê sua próxima jogada com 100% de certeza!"
                    >
                        <div
                            id="player-pressure-fill"
                            class="hp-fill absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-rose-500"
                            style="width:0%"
                        ></div>
                        <div
                            id="player-pressure-text"
                            class="absolute inset-0 flex items-center justify-center text-[8px] sm:text-[9px] font-extrabold text-white drop-shadow"
                        ></div>
                    </div>

                    <div
                        class="flex flex-wrap items-center justify-end gap-1 text-[9px] sm:text-[10px] min-w-0"
                    >
                        <span
                            id="player-coins-badge"
                            class="relative px-1.5 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-300 font-extrabold"
                        >
                            🪙 0
                        </span>
                        <span
                            id="cmb-debt-badge"
                            class="hidden px-1.5 py-0.5 rounded-md bg-rose-600/25 border border-rose-500/50 text-rose-300 font-bold"
                        ></span>
                        <span
                            id="cmb-buff-badges"
                            class="flex flex-wrap justify-end gap-1"
                        ></span>
                    </div>

                    <div id="cmb-player-bubble" class="hidden speech-bubble-player px-2 py-1">
                        <p
                            id="cmb-player-speech"
                            class="text-[10px] italic text-cyan-100 leading-snug text-right break-words"
                        ></p>
                    </div>

                    <div class="grid grid-cols-2 gap-1 mt-0.5">
                        <button
                            id="cmb-skill-btn"
                            onclick="useCharacterSkill()"
                            title="${c.skillName}: ${c.skillDesc}"
                            class="btn-arcade py-1.5 px-1 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[9px] sm:text-[10px] font-extrabold truncate shadow"
                        >
                            ${c.skillIcon} Esp.
                        </button>
                        <button
                            onclick="openTalkModal()"
                            class="btn-arcade py-1.5 px-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-cyan-200 text-[9px] sm:text-[10px] font-bold truncate"
                        >
                            💬 Falar
                        </button>
                    </div>
                </div>
            </div>

            <div
                class="bg-slate-900/80 border border-slate-800 rounded-2xl p-2.5 sm:p-3.5 flex flex-col items-center gap-1.5 overflow-hidden"
            >
                <div
                    id="cmb-draw-power"
                    class="hidden w-full text-center px-2.5 py-1 rounded-xl bg-amber-950/80 border border-amber-400/60 text-amber-200 text-[11px] sm:text-xs font-extrabold"
                ></div>
                <div
                    id="cmb-player-pressure-alert"
                    class="hidden w-full text-center px-2.5 py-1.5 rounded-xl bg-rose-950/90 border-2 border-rose-500/80 text-rose-200 text-xs font-extrabold glow-crimson"
                ></div>
                <div
                    id="cmb-foresight"
                    class="hidden w-full text-center px-2.5 py-1.5 rounded-xl bg-cyan-950/85 border border-cyan-400/50 text-cyan-200 text-xs font-bold"
                ></div>
                <div
                    id="clash-stage"
                    class="w-full min-h-[112px] flex flex-col items-center justify-center relative"
                ></div>
                <div
                    class="w-full flex items-center justify-center gap-1.5 pt-1.5 border-t border-slate-800/80"
                >
                    <span class="text-[10px] text-slate-500">Histórico:</span>
                    <div id="cmb-history" class="flex items-center gap-1"></div>
                </div>
            </div>

            <div
                class="bg-panel/95 border border-slate-800 rounded-2xl p-2.5 sm:p-3.5 flex flex-col gap-2"
            >
                <div
                    class="flex items-center justify-between gap-2 bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-1.5"
                >
                    <div class="flex items-center gap-2">
                        <span class="text-xs font-bold text-amber-300">🎰 Aposta:</span>
                        <button
                            onclick="adjustBet(-1)"
                            class="btn-arcade w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-black text-sm"
                        >
                            −
                        </button>
                        <span
                            id="cmb-bet-val"
                            class="text-sm font-extrabold text-amber-200 min-w-[44px] text-center"
                        >
                            🪙 5
                        </span>
                        <button
                            onclick="adjustBet(1)"
                            class="btn-arcade w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-black text-sm"
                        >
                            +
                        </button>
                    </div>
                    <span
                        id="cmb-bet-note"
                        class="text-[10px] text-rose-300 font-semibold text-right truncate"
                    ></span>
                </div>

                <div id="cmb-action-row" class="flex flex-col gap-2"></div>
            </div>
        </div>
    `;
}

function getActionEmoji(act) {
    return act === 'skip' ? '⏭️' : MOVES[act].emoji;
}

function updateCombatDOM(playClashAnim = false) {
    if (!runState || !document.getElementById('combat-view')) return;
    const b = runState.boss;

    document.getElementById('cmb-floor-label').textContent = runState.endlessMode
        ? `♾️ Andar ${runState.floor}`
        : `🏰 Andar ${runState.floor} / 6`;
    document.getElementById('cmb-relics-count').textContent =
        `${runState.relics.length}/${getMaxRelicSize()}`;
    document.getElementById('cmb-turn-badge').textContent = `T${runState.turnNumber}`;

    const bossCard = document.getElementById('cmb-boss-card');
    bossCard.className = `min-w-0 overflow-hidden bg-panel/95 border ${runState.bossFury ? 'border-rose-500 fury-aura' : 'border-slate-700/80'} rounded-2xl p-2 sm:p-3 flex flex-col justify-between gap-1.5 relative`;
    document.getElementById('cmb-fury-badge').classList.toggle('hidden', !runState.bossFury);
    const theaterMult = runState.theaterDebuffTurn
        ? hasUpgradedRelic('theater_mask')
            ? 0.75
            : 0.85
        : 1;
    const effBossAtk = Math.round(
        runState.bossAtk *
            (runState.bossFury ? 1.35 : 1) *
            (runState.bossWeakTurns > 0 ? 0.5 : 1) *
            (runState.shadowThiefTurns > 0 ? runState.shadowThiefBossMult : 1) *
            theaterMult
    );
    document.getElementById('cmb-boss-atk').textContent = `⚔️${effBossAtk}`;

    const bPct = Math.max(0, Math.min(100, (runState.bossHp / runState.bossMaxHp) * 100));
    document.getElementById('boss-hp-fill').style.width = `${bPct}%`;
    document.getElementById('boss-hp-trail').style.width = `${bPct}%`;
    document.getElementById('boss-hp-text').textContent =
        `${runState.bossHp}/${runState.bossMaxHp}`;

    const bpPct = Math.max(0, Math.min(100, runState.bossPressure));
    document.getElementById('boss-pressure-fill').style.width = `${bpPct}%`;
    document.getElementById('boss-pressure-text').textContent =
        bpPct >= 100 ? '🔥 PRESSÃO 100%!' : `🔥 Pressão ${bpPct}%`;

    document.getElementById('cmb-boss-coins').textContent = `🪙 ${runState.bossCoins}`;
    const piecesEl = document.getElementById('cmb-boss-pieces');
    if (runState.bossHandRevealTurns > 0) {
        const bp = runState.bossPieces;
        piecesEl.textContent = `🖐️ 🪨${bp.rock} 📜${bp.paper} ✂️${bp.scissors}`;
        piecesEl.className =
            'px-1.5 py-0.5 rounded-md bg-emerald-950/80 border border-emerald-400/60 text-emerald-200 font-extrabold shrink-0';
    } else {
        piecesEl.textContent = '🖐️ 🪨? 📜? ✂️?';
        piecesEl.className =
            'px-1.5 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-400 font-bold shrink-0';
    }

    const passEl = document.getElementById('cmb-boss-passive');
    if (runState.bossPassiveRevealed) {
        passEl.textContent = `🔍 ${b.passiveName}: ${b.passiveDesc}`;
        passEl.className =
            'px-1.5 py-0.5 rounded-md bg-cyan-950/70 border border-cyan-500/40 text-cyan-200 leading-tight';
    } else {
        passEl.textContent = '🔍 Passiva: ???';
        passEl.className =
            'px-1.5 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-400';
    }

    const actEl = document.getElementById('cmb-boss-active');
    if (runState.bossActiveRevealed) {
        actEl.textContent = `🔭 ${b.activeName} (CD: ${runState.bossActiveCdLeft}t)`;
        actEl.className =
            'px-1.5 py-0.5 rounded-md bg-indigo-950/70 border border-indigo-500/40 text-indigo-200 leading-tight';
    } else {
        actEl.textContent = '🔭 Habilidade: ???';
        actEl.className =
            'px-1.5 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-400';
    }

    document.getElementById('cmb-boss-taunt').textContent = `"${runState.currentTaunt}"`;

    const field = [];
    if (runState.drawStreak > 0) {
        field.push(`
            <span
                title="Poder Acumulado por Empates Seguidos"
                class="px-1.5 py-0.5 rounded bg-amber-500/25 border border-amber-400 text-[8px] sm:text-[9px] font-black text-amber-200 whitespace-nowrap"
            >
                ⚡ ${getDrawPowerMult().toFixed(1)}x
            </span>
        `);
    }
    if (runState.rulesInverted)
        field.push(
            '<span title="Regras Invertidas" class="px-1 py-0.5 rounded bg-violet-600/30 border border-violet-400 text-[8px] font-bold text-violet-200">🪞 INV</span>'
        );
    if (runState.bossStunned)
        field.push(
            '<span title="Boss Atordoado" class="px-1 py-0.5 rounded bg-amber-600/30 border border-amber-400 text-[8px] font-bold text-amber-200">🔔 STUN</span>'
        );
    if (runState.bossShield50)
        field.push(
            '<span title="Escudo do Boss (-50% dano)" class="px-1 py-0.5 rounded bg-purple-600/30 border border-purple-400 text-[8px] font-bold text-purple-200">🛡️ -50%</span>'
        );
    if (runState.bossWeakTurns > 0)
        field.push(`
            <span
                title="Teia Pegajosa (-50% ATK Boss)"
                class="px-1 py-0.5 rounded bg-slate-700/70 border border-slate-400 text-[8px] font-bold text-slate-200"
            >
                🕸️ ${runState.bossWeakTurns}t
            </span>
        `);
    if (runState.shadowThiefTurns > 0)
        field.push(`
            <span
                title="Sombra Ladrã"
                class="px-1 py-0.5 rounded bg-slate-800/90 border border-indigo-400 text-[8px] font-bold text-indigo-200"
            >
                👤 ${runState.shadowThiefTurns}t
            </span>
        `);
    if (runState.bluffTurns > 0)
        field.push(`
            <span
                title="Máscara do Blefe"
                class="px-1 py-0.5 rounded bg-purple-700/40 border border-purple-400 text-[8px] font-bold text-purple-200"
            >
                🎭 ${runState.bluffTurns}t
            </span>
        `);
    if (runState.bossRandomTurns > 0)
        field.push(`
            <span
                title="Vendaval Caótico (IA Aleatória)"
                class="px-1 py-0.5 rounded bg-teal-700/40 border border-teal-400 text-[8px] font-bold text-teal-200"
            >
                🌪️ ${runState.bossRandomTurns}t
            </span>
        `);
    if (runState.theaterDebuffTurn)
        field.push(
            '<span title="Máscara Teatral (-ATK Boss)" class="px-1 py-0.5 rounded bg-rose-700/40 border border-rose-400 text-[8px] font-bold text-rose-200">🎭 -ATK</span>'
        );
    if (runState.bossForcedMove)
        field.push(`
            <span
                title="Jogada do Boss Forçada"
                class="px-1 py-0.5 rounded bg-amber-700/40 border border-amber-400 text-[8px] font-bold text-amber-200"
            >
                ⛓️ ${MOVES[runState.bossForcedMove].emoji}
            </span>
        `);
    document.getElementById('cmb-field-badges').innerHTML = field.join('');

    document.getElementById('cmb-player-stats').innerHTML =
        `⚔️${getPlayerAtk()} • 💥${getPlayerCrit()}%`;
    const pPct = Math.max(0, Math.min(100, (runState.playerHp / runState.playerMaxHp) * 100));
    document.getElementById('player-hp-fill').style.width = `${pPct}%`;
    document.getElementById('player-hp-trail').style.width = `${pPct}%`;
    document.getElementById('player-hp-text').textContent =
        `${runState.playerHp}/${runState.playerMaxHp}`;

    const ppPct = Math.max(0, Math.min(100, runState.playerPressure));
    document.getElementById('player-pressure-fill').style.width = `${ppPct}%`;
    document.getElementById('player-pressure-text').textContent =
        ppPct >= 100 ? '⚠️ PRESSÃO 100%!' : `😰 Pressão ${ppPct}%`;

    document.getElementById('player-coins-badge').textContent = `🪙 ${runState.coins}`;
    const debtEl = document.getElementById('cmb-debt-badge');
    if (runState.debt > 0) {
        debtEl.textContent = `Dív: ${runState.debt}`;
        debtEl.classList.remove('hidden');
    } else debtEl.classList.add('hidden');

    const buffs = [];
    if (runState.nullifyActive)
        buffs.push(`
            <span
                title="${runState.reflectActive ? 'Bloqueia e reflete próximo dano' : 'Anula próximo dano'}"
                class="px-1 py-0.5 rounded bg-sky-500/25 text-sky-200 font-bold"
            >
                ${runState.reflectActive ? '🛡️↩️' : '🛡️'}
            </span>
        `);
    if (runState.powerFlameMult > 0)
        buffs.push(`
            <span
                title="Chama do Poder"
                class="px-1 py-0.5 rounded bg-rose-500/25 text-rose-200 font-bold"
            >
                🔥${runState.powerFlameMult}x
            </span>
        `);
    if (runState.loadedDiceActive)
        buffs.push(
            '<span title="Dado Viciado (100% Crít)" class="px-1 py-0.5 rounded bg-orange-500/25 text-orange-200 font-bold">🎲100%</span>'
        );
    if (runState.vampireFangMult > 0)
        buffs.push(`
            <span
                title="Presa Vampírica"
                class="px-1 py-0.5 rounded bg-rose-600/30 text-rose-200 font-bold"
            >
                🦇${Math.round(runState.vampireFangMult * 100)}%
            </span>
        `);
    if (runState.goldenDrawTurns > 0)
        buffs.push(`
            <span
                title="Empate = Vitória"
                class="px-1 py-0.5 rounded bg-yellow-500/25 text-yellow-200 font-bold"
            >
                ⚖️${runState.goldenDrawTurns}t
            </span>
        `);
    if (runState.safeBetMult > 0)
        buffs.push(`
            <span
                title="Aposta Segura"
                class="px-1 py-0.5 rounded bg-amber-500/25 text-amber-200 font-bold"
            >
                🎰${runState.safeBetMult}x
            </span>
        `);
    if (runState.doubleBetActive)
        buffs.push(
            '<span title="Saque Sombrio (2x aposta)" class="px-1 py-0.5 rounded bg-amber-600/30 text-amber-200 font-bold">💰2x</span>'
        );
    if (runState.stunBellActive)
        buffs.push(
            '<span title="Sino Atordoante ativo" class="px-1 py-0.5 rounded bg-amber-500/25 text-amber-200 font-bold">🔔</span>'
        );
    if (runState.wildJokerActive)
        buffs.push(`
            <span
                title="Coringa Supremo"
                class="px-1 py-0.5 rounded bg-fuchsia-500/25 text-fuchsia-200 font-bold"
            >
                🃏${runState.wildJokerCrit ? '💥' : ''}
            </span>
        `);
    if (runState.tempAtkBonus > 0)
        buffs.push(`
            <span
                title="ATK extra nesta luta"
                class="px-1 py-0.5 rounded bg-emerald-500/25 text-emerald-200 font-bold"
            >
                ⚔️+${runState.tempAtkBonus}
            </span>
        `);
    if (runState.combo >= 2)
        buffs.push(`
            <span
                title="Sequência de vitórias"
                class="px-1 py-0.5 rounded bg-purple-500/25 text-purple-200 font-bold"
            >
                ⚡×${runState.combo}
            </span>
        `);
    document.getElementById('cmb-buff-badges').innerHTML = buffs.join('');

    const pBubble = document.getElementById('cmb-player-bubble');
    if (runState.playerSpeech) {
        document.getElementById('cmb-player-speech').textContent =
            `"${runState.playerSpeech}"`;
        pBubble.classList.remove('hidden');
    } else {
        pBubble.classList.add('hidden');
    }

    const skillBtn = document.getElementById('cmb-skill-btn');
    skillBtn.disabled = runState.skillUsesLeft <= 0 || runState.isAnimating;
    skillBtn.textContent =
        runState.skillUsesLeft > 0
            ? `${runState.character.skillIcon} Esp.(${runState.skillUsesLeft})`
            : '✓ Usada';

    const dpEl = document.getElementById('cmb-draw-power');
    if (runState.drawStreak > 0) {
        dpEl.textContent = `⚡ Poder Acumulado de Empate: ${getDrawPowerMult().toFixed(1)}x de dano para o próximo vencedor!`;
        dpEl.classList.remove('hidden');
    } else {
        dpEl.classList.add('hidden');
    }

    const alertEl = document.getElementById('cmb-player-pressure-alert');
    if (runState.playerPressure >= 100) {
        alertEl.textContent =
            '⚠️ SUA PRESSÃO ESTÁ EM 100%: O Boss lerá e counterará sua jogada neste turno!';
        alertEl.classList.remove('hidden');
    } else {
        alertEl.classList.add('hidden');
    }

    const fEl = document.getElementById('cmb-foresight');
    if (runState.foresightHint) {
        fEl.textContent = runState.foresightHint;
        fEl.className = runState.exactReveal
            ? 'w-full text-center px-2.5 py-1.5 rounded-xl bg-amber-950/90 border-2 border-amber-400/80 text-amber-200 text-xs font-extrabold glow-gold'
            : 'w-full text-center px-2.5 py-1.5 rounded-xl bg-cyan-950/85 border border-cyan-400/50 text-cyan-200 text-xs font-bold';
    } else {
        fEl.className = 'hidden';
    }

    const stage = document.getElementById('clash-stage');
    if (!runState.lastClash) {
        stage.innerHTML = `
            <div class="text-center py-3">
                <div class="text-xs sm:text-sm font-display font-bold text-slate-200">
                    Escolha uma peça, Pule a rodada para recarregar ou abra o Baralho!
                </div>
            </div>
        `;
    } else if (playClashAnim || stage.dataset.clashId !== String(runState.lastClash.clashId)) {
        stage.dataset.clashId = String(runState.lastClash.clashId);
        stage.innerHTML = buildClashStageHTML(runState.lastClash);
    } else {
        const mEl = document.getElementById('clash-result-msg');
        if (mEl) mEl.textContent = runState.lastClash.msg;
    }

    const hist = document.getElementById('cmb-history');
    hist.innerHTML =
        runState.battleLog.length === 0
            ? '<span class="text-[10px] text-slate-500">—</span>'
            : runState.battleLog
                  .map(i => {
                      const bc =
                          i.res === 'win'
                              ? 'border-emerald-500/50 bg-emerald-950/50'
                              : i.res === 'lose'
                                ? 'border-rose-500/50 bg-rose-950/50'
                                : 'border-slate-600 bg-slate-800/60';
                      return `
                          <span
                              class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border text-[11px] ${bc}"
                          >
                              ${getActionEmoji(i.p)}${getActionEmoji(i.b)}
                          </span>
                      `;
                  })
                  .join('');

    document.getElementById('cmb-bet-val').textContent = `🪙 ${runState.bet}`;
    const noteEl = document.getElementById('cmb-bet-note');
    if (runState.debt > 0) noteEl.textContent = `Dívida: ${runState.debt} 🪙`;
    else if (runState.bossCoins <= 0) noteEl.textContent = 'Boss sem moedas!';
    else noteEl.textContent = '';

    const pMax = getPlayerMaxPieces();
    const moveBtns = MOVE_LIST.map(mKey => {
        const effKey = runState.petrifiedHand ? 'rock' : mKey;
        const m = MOVES[effKey];
        const left = runState.playerPieces[effKey];
        const maxCap = pMax[effKey];
        const isCursed = !runState.petrifiedHand && runState.cursedMove === mKey;
        const isEmpty = left <= 0;
        const style =
            effKey === 'rock'
                ? 'from-amber-600/30 to-amber-900/40 border-amber-500/50'
                : effKey === 'paper'
                  ? 'from-cyan-600/30 to-cyan-900/40 border-cyan-500/50'
                  : 'from-rose-600/30 to-rose-900/40 border-rose-500/50';
        const pillColor =
            left <= 0
                ? 'bg-rose-600 text-white'
                : left === 1
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-900/95 text-emerald-300 border border-slate-600';
        return `
            <button
                onclick="handlePlayerMove('${mKey}')"
                ${isCursed || isEmpty || runState.isAnimating ? 'disabled' : ''}
                class="btn-arcade relative py-2.5 px-1 rounded-2xl bg-gradient-to-b border-2 flex flex-col items-center justify-center gap-0.5 shadow ${isCursed ? 'cursed-btn' : style}"
            >
                <span
                    class="hidden sm:inline absolute top-1 left-1.5 text-[9px] font-bold text-slate-400/80"
                >
                    [${MOVES[mKey].key}]
                </span>
                <span
                    class="absolute -top-1.5 -right-1.5 min-w-[28px] h-5 px-1.5 rounded-full ${pillColor} text-[10px] font-black flex items-center justify-center shadow"
                >
                    ${left}/${maxCap}
                </span>
                <span class="text-2xl sm:text-3xl">${isCursed ? '🔒' : m.emoji}</span>
                <span class="font-extrabold text-[11px] sm:text-xs text-white">
                    ${runState.petrifiedHand ? 'Pedra' : m.name}
                </span>
            </button>
        `;
    }).join('');

    const skipRegen = getPlayerSkipRegen();
    const skipBtn = `
        <button
            onclick="handlePlayerSkip()"
            ${runState.isAnimating ? 'disabled' : ''}
            class="btn-arcade relative py-2.5 px-2 rounded-2xl bg-gradient-to-b from-slate-700/60 to-slate-900/80 border-2 border-teal-400/60 flex items-center justify-center gap-2 shadow"
        >
            <span class="text-xl sm:text-2xl">⏭️</span>
            <div class="text-left leading-tight">
                <div class="font-extrabold text-[11px] sm:text-xs text-teal-200">
                    Pular Rodada
                </div>
                <div class="text-[9px] sm:text-[10px] text-slate-300 font-semibold">
                    +${skipRegen} de cada peça
                </div>
            </div>
        </button>
    `;

    const deckBtn = `
        <button
            onclick="openDeckModal()"
            ${runState.isAnimating ? 'disabled' : ''}
            class="btn-arcade relative py-2.5 px-2 rounded-2xl bg-gradient-to-b from-purple-600/35 to-indigo-900/50 border-2 border-purple-400/70 flex items-center justify-center gap-2 shadow glow-purple"
        >
            <span
                class="absolute -top-1.5 -right-1.5 min-w-[28px] h-5 px-1.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black flex items-center justify-center shadow"
            >
                ${runState.cards.length}/${getMaxDeckSize()}
            </span>
            <span class="text-xl sm:text-2xl">🃏</span>
            <div class="text-left leading-tight">
                <div class="font-extrabold text-[11px] sm:text-xs text-purple-200">
                    Baralho Mágico
                </div>
                <div class="text-[9px] sm:text-[10px] text-purple-300/80 font-semibold">
                    Usar carta
                </div>
            </div>
        </button>
    `;

    document.getElementById('cmb-action-row').innerHTML = `
        <div class="grid grid-cols-3 gap-2">${moveBtns}</div>
        <div class="grid grid-cols-2 gap-2">${skipBtn}${deckBtn}</div>
    `;
}

function buildClashStageHTML(c) {
    const resColor =
        c.res === 'win'
            ? c.isCrit
                ? 'text-amber-300 text-glow-gold'
                : 'text-emerald-400'
            : c.res === 'lose'
              ? c.nullified
                  ? 'text-sky-300'
                  : 'text-rose-400 text-glow-crimson'
              : 'text-slate-200';
    let pAnim = '',
        bAnim = '',
        centerFx = '';
    let pInner = `
        <span class="text-3xl sm:text-4xl block">${getActionEmoji(c.p)}</span>
    `;
    let bInner = `
        <span class="text-3xl sm:text-4xl block">${getActionEmoji(c.b)}</span>
    `;
    const splitPaper = `
        <div class="relative w-10 h-10 flex items-center justify-center text-3xl sm:text-4xl">
            <span class="absolute inset-0 flex items-center justify-center paper-half-top">
                📜
            </span>
            <span class="absolute inset-0 flex items-center justify-center paper-half-bot">
                📜
            </span>
        </div>
    `;

    if (c.res === 'draw') {
        pAnim = 'anim-repel-p';
        bAnim = 'anim-repel-b';
        centerFx = `
            <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div
                    class="w-14 h-14 rounded-full border-4 border-cyan-300/90 shockwave-fx"
                ></div>
            </div>
        `;
    } else if (c.res === 'win') {
        if (c.b === 'skip') {
            pAnim =
                c.p === 'scissors'
                    ? 'anim-scissors-win-p'
                    : c.p === 'paper'
                      ? 'anim-paper-win-p'
                      : 'anim-rock-win-p';
            bAnim = 'anim-rock-lose';
            centerFx = `
                <div
                    class="absolute inset-0 flex items-center justify-center pointer-events-none"
                >
                    <div
                        class="w-14 h-14 rounded-full border-4 border-amber-300/90 shockwave-fx"
                    ></div>
                </div>
            `;
        } else if (c.p === 'scissors' && c.b === 'paper') {
            pAnim = 'anim-scissors-win-p';
            bInner = splitPaper;
            centerFx = `
                <svg
                    viewBox="0 0 120 120"
                    class="absolute right-6 w-20 h-20 pointer-events-none z-30"
                >
                    <line
                        x1="15"
                        y1="100"
                        x2="105"
                        y2="20"
                        stroke="#f43f5e"
                        stroke-width="6"
                        stroke-linecap="round"
                        class="slash-line"
                    />
                </svg>
            `;
        } else if (c.p === 'paper' && c.b === 'rock') {
            pAnim = 'anim-paper-win-p';
            bAnim = 'anim-rock-lose';
        } else if (c.p === 'rock' && c.b === 'scissors') {
            pAnim = 'anim-rock-win-p';
            bAnim = 'anim-scissors-lose';
        } else {
            pAnim =
                c.p === 'scissors'
                    ? 'anim-scissors-win-p'
                    : c.p === 'paper'
                      ? 'anim-paper-win-p'
                      : 'anim-rock-win-p';
            bAnim = 'anim-rock-lose';
            centerFx = `
                <div
                    class="absolute inset-0 flex items-center justify-center pointer-events-none"
                >
                    <div
                        class="w-14 h-14 rounded-full border-4 border-amber-300/90 shockwave-fx"
                    ></div>
                </div>
            `;
        }
    } else {
        if (c.p === 'skip') {
            bAnim =
                c.b === 'scissors'
                    ? 'anim-scissors-win-b'
                    : c.b === 'paper'
                      ? 'anim-paper-win-b'
                      : 'anim-rock-win-b';
            pAnim = 'anim-rock-lose';
            centerFx = `
                <div
                    class="absolute inset-0 flex items-center justify-center pointer-events-none"
                >
                    <div
                        class="w-14 h-14 rounded-full border-4 border-rose-400/90 shockwave-fx"
                    ></div>
                </div>
            `;
        } else if (c.b === 'scissors' && c.p === 'paper') {
            bAnim = 'anim-scissors-win-b';
            pInner = splitPaper;
            centerFx = `
                <svg
                    viewBox="0 0 120 120"
                    class="absolute left-6 w-20 h-20 pointer-events-none z-30"
                >
                    <line
                        x1="105"
                        y1="100"
                        x2="15"
                        y2="20"
                        stroke="#f43f5e"
                        stroke-width="6"
                        stroke-linecap="round"
                        class="slash-line"
                    />
                </svg>
            `;
        } else if (c.b === 'paper' && c.p === 'rock') {
            bAnim = 'anim-paper-win-b';
            pAnim = 'anim-rock-lose';
        } else if (c.b === 'rock' && c.p === 'scissors') {
            bAnim = 'anim-rock-win-b';
            pAnim = 'anim-scissors-lose';
        } else {
            bAnim =
                c.b === 'scissors'
                    ? 'anim-scissors-win-b'
                    : c.b === 'paper'
                      ? 'anim-paper-win-b'
                      : 'anim-rock-win-b';
            pAnim = 'anim-rock-lose';
            centerFx = `
                <div
                    class="absolute inset-0 flex items-center justify-center pointer-events-none"
                >
                    <div
                        class="w-14 h-14 rounded-full border-4 border-rose-400/90 shockwave-fx"
                    ></div>
                </div>
            `;
        }
    }

    return `
        <div class="w-full flex flex-col items-center justify-center py-1 relative">
            ${centerFx}
            <div
                class="flex items-center justify-center gap-8 sm:gap-14 mb-1.5 relative w-full max-w-xs"
            >
                <div class="flex flex-col items-center ${pAnim}">
                    <span class="text-[9px] uppercase text-cyan-300 font-bold mb-0.5">
                        ${c.p === 'skip' ? 'Pulou' : 'Você'}
                    </span>
                    <div class="bg-slate-950 p-2.5 rounded-xl border-2 border-cyan-500/50">
                        ${pInner}
                    </div>
                </div>
                <div class="font-display font-black text-base text-slate-600">VS</div>
                <div class="flex flex-col items-center ${bAnim}">
                    <span class="text-[9px] uppercase text-rose-300 font-bold mb-0.5">
                        ${c.b === 'skip' ? 'Pulou' : 'Boss'}
                    </span>
                    <div class="bg-slate-950 p-2.5 rounded-xl border-2 border-rose-500/50">
                        ${bInner}
                    </div>
                </div>
            </div>
            <div
                id="clash-result-msg"
                class="text-xs sm:text-sm font-extrabold tracking-wide text-center ${resColor}"
            >
                ${c.msg}
            </div>
        </div>
    `;
}

function confirmAbandonRun() {
    SoundFX.click();
    openConfirmModal(
        'Abandonar Run?',
        'Você receberá os Fragmentos acumulados até agora.',
        () => handleDefeat()
    );
}

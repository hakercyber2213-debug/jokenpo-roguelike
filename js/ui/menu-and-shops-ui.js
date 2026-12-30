function renderMenu(anim = '') {
    return `
        <div class="w-full max-w-xl mx-auto ${anim} py-4">
            <div class="flex justify-between items-center gap-2 mb-5">
                <div class="flex items-center gap-2">
                    <button
                        id="menu-drawer-btn"
                        onclick="openAccountDrawer()"
                        title="Menu da Conta"
                        aria-label="Abrir menu da conta"
                        class="btn-arcade w-11 h-11 rounded-2xl bg-panel/90 hover:bg-slate-800 border border-purple-500/45 flex flex-col items-center justify-center gap-1.5 shadow-lg glow-purple shrink-0"
                    >
                        <span class="w-5 h-0.5 rounded-full bg-purple-200 block"></span>
                        <span class="w-5 h-0.5 rounded-full bg-purple-200 block"></span>
                        <span class="w-5 h-0.5 rounded-full bg-purple-200 block"></span>
                    </button>
                    <div
                        class="flex items-center gap-2 bg-panel/90 border border-amber-500/40 px-3.5 py-2 rounded-2xl glow-gold"
                    >
                        <span class="text-lg">💎</span>
                        <div>
                            <div
                                class="text-[10px] uppercase text-amber-300/80 font-bold leading-none"
                            >
                                Fragmentos
                            </div>
                            <div class="text-base font-extrabold text-amber-300">
                                ${saveData.fragments}
                            </div>
                        </div>
                    </div>
                </div>
                ${renderAudioBtn()}
            </div>

            <div
                class="bg-panel/90 border border-purple-500/35 rounded-3xl p-6 text-center shadow-2xl glow-purple mb-5"
            >
                <div
                    class="inline-block px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-300 text-[11px] font-bold tracking-widest uppercase mb-3"
                >
                    ${CHARACTERS.length} Heróis • ${CARD_DEFS.length} Cartas (+1) • ${RELIC_POOL.length} Relíquias (+1)
                </div>
                <h1
                    class="font-display text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-purple-300 to-cyan-300 mb-1"
                >
                    JOKENPÔ ROGUELIKE
                </h1>
                <p
                    class="font-display text-xs sm:text-sm tracking-widest text-slate-300 uppercase mb-5"
                >
                    A Torre dos Bosses
                </p>

                <div class="flex justify-center gap-4 text-3xl mb-6">
                    <span
                        class="animate-float p-3 bg-slate-900/80 rounded-2xl border border-amber-500/40"
                    >
                        🪨
                    </span>
                    <span
                        class="animate-float p-3 bg-slate-900/80 rounded-2xl border border-cyan-500/40"
                        style="animation-delay:0.35s"
                    >
                        📜
                    </span>
                    <span
                        class="animate-float p-3 bg-slate-900/80 rounded-2xl border border-rose-500/40"
                        style="animation-delay:0.7s"
                    >
                        ✂️
                    </span>
                </div>

                <div class="flex flex-col gap-2.5 max-w-sm mx-auto">
                    <button
                        onclick="SoundFX.click(); currentScreen='select_char'; render();"
                        class="btn-arcade w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-rose-600 text-white font-extrabold text-base shadow-lg glow-purple"
                    >
                        ⚔️ ESCOLHER HERÓI & INICIAR
                    </button>
                    <button
                        onclick="SoundFX.click(); currentScreen='shop'; render();"
                        class="btn-arcade w-full py-3 px-5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-amber-500/40 text-amber-200 font-bold text-sm"
                    >
                        🛒 Loja de Melhorias Permanentes
                    </button>
                    <button
                        onclick="SoundFX.click(); currentScreen='card_shop'; render();"
                        class="btn-arcade w-full py-3 px-5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-cyan-500/40 text-cyan-200 font-bold text-sm flex items-center justify-center gap-2"
                    >
                        🃏 Loja de Cartas Iniciais
                        <span
                            class="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-xs"
                        >
                            ${saveData.starterCards.length}/3
                        </span>
                    </button>
                </div>
            </div>

            <div class="grid grid-cols-3 gap-2.5 mb-5">
                <div class="bg-panel/80 border border-slate-800 rounded-2xl p-3 text-center">
                    <div class="text-[11px] text-slate-400">Melhor Andar</div>
                    <div class="text-sm font-bold text-cyan-300">
                        ${saveData.bestFloor > 0 ? `Andar ${saveData.bestFloor}` : '—'}
                    </div>
                </div>
                <div class="bg-panel/80 border border-slate-800 rounded-2xl p-3 text-center">
                    <div class="text-[11px] text-slate-400">Runs</div>
                    <div class="text-sm font-bold text-white">${saveData.totalRuns}</div>
                </div>
                <div class="bg-panel/80 border border-slate-800 rounded-2xl p-3 text-center">
                    <div class="text-[11px] text-slate-400">Vitórias</div>
                    <div class="text-sm font-bold text-amber-300">${saveData.victories}</div>
                </div>
            </div>

            <div class="grid grid-cols-[1fr_auto_1fr] items-center px-1">
                <span class="text-xs text-slate-500 text-left">${GAME_VERSION}</span>
                <button
                    onclick="openResetAccountModal()"
                    class="text-xs text-slate-500 hover:text-rose-400 underline"
                >
                    Resetar progresso salvo
                </button>
                <span></span>
            </div>
        </div>
    `;
}

function renderCardShop(anim = '') {
    const cardsHtml = CARD_DEFS.map(def => {
        const discovered = saveData.discoveredCards.includes(def.id);
        const equipped = saveData.starterCards.includes(def.id);
        const rStyle = (RARITY_STYLES[def.rarity] || RARITY_STYLES['Comum']).badge;
        if (!discovered) {
            return `
                <div
                    class="bg-slate-900/60 border border-slate-800 rounded-2xl p-3.5 flex flex-col justify-between gap-2 opacity-65"
                >
                    <div class="flex items-center justify-between">
                        <span class="text-2xl grayscale">❓</span>
                        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${rStyle}">
                            ${def.rarity}
                        </span>
                    </div>
                    <div>
                        <div class="font-bold text-sm text-slate-400">???</div>
                        <p class="text-[11px] text-slate-500 mt-0.5">
                            Encontre esta carta na Torre para desbloquear na loja.
                        </p>
                    </div>
                    <div
                        class="text-center py-1.5 rounded-xl bg-slate-950/70 text-[11px] text-slate-500 font-bold"
                    >
                        🔒 Bloqueada
                    </div>
                </div>
            `;
        }
        const canBuy =
            !equipped &&
            saveData.starterCards.length < 3 &&
            saveData.fragments >= def.fragPrice;
        return `
            <div
                class="rounded-2xl border ${def.color} ${equipped ? 'upgraded-card' : ''} p-3.5 flex flex-col justify-between gap-2"
            >
                <div>
                    <div class="flex items-center justify-between mb-1">
                        <span class="text-2xl">${def.icon}</span>
                        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${rStyle}">
                            ${def.rarity}
                        </span>
                    </div>
                    <div class="font-bold text-sm text-white">${def.name}</div>
                    <p class="text-[11px] text-slate-300 mt-0.5 leading-snug">${def.desc}</p>
                </div>
                ${
                    equipped
                        ? `
                              <button
                                  onclick="refundStarterCard('${def.id}')"
                                  class="btn-arcade w-full py-2 rounded-xl bg-rose-900/70 hover:bg-rose-800 border border-rose-500/50 text-rose-200 text-xs font-bold"
                              >
                                  ↩ Reembolsar (+${def.fragPrice} 💎)
                              </button>
                          `
                        : `
                              <button
                                  onclick="buyStarterCard('${def.id}')"
                                  ${!canBuy ? 'disabled' : ''}
                                  class="btn-arcade w-full py-2 rounded-xl font-extrabold text-xs ${canBuy ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}"
                              >
                                  💎 Comprar (${def.fragPrice})
                              </button>
                          `
                }
            </div>
        `;
    }).join('');

    return `
        <div class="w-full ${anim} py-2">
            <div class="flex items-center justify-between gap-2 mb-4">
                <button
                    onclick="SoundFX.click(); currentScreen='menu'; render();"
                    class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200"
                >
                    ← Menu
                </button>
                <div class="flex items-center gap-2">
                    <div
                        class="bg-panel border border-cyan-500/50 px-3 py-1.5 rounded-xl text-xs font-extrabold text-cyan-300"
                    >
                        🃏 ${saveData.starterCards.length}/3
                    </div>
                    <div
                        class="bg-panel border border-amber-500/50 px-3 py-1.5 rounded-xl text-xs font-extrabold text-amber-300"
                    >
                        💎 ${saveData.fragments}
                    </div>
                    ${renderAudioBtn()}
                </div>
            </div>
            <h2 class="font-display text-2xl font-bold text-white mb-1">
                Loja de Cartas Iniciais
            </h2>
            <p class="text-xs text-slate-400 mb-4">
                Compre até 3 cartas já descobertas
                (${saveData.discoveredCards.length}/${CARD_DEFS.length}) para iniciar sua
                próxima run. Máx. 1 cópia de cada.
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pb-6">
                ${cardsHtml}
            </div>
        </div>
    `;
}

function renderCharSelect(anim = '') {
    const cards = CHARACTERS.map(
        c => `
            <div
                class="bg-gradient-to-b ${c.color} border rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-lg"
            >
                <div>
                    <div class="flex items-center gap-3 mb-2">
                        <span
                            class="text-3xl bg-slate-950/80 p-2 rounded-xl border border-slate-700"
                        >
                            ${c.emoji}
                        </span>
                        <div>
                            <div class="text-[10px] uppercase font-bold ${c.accent}">
                                ${c.role}
                            </div>
                            <h3
                                class="font-display font-bold text-base text-white leading-tight"
                            >
                                ${c.name}
                            </h3>
                        </div>
                    </div>
                    <div
                        class="grid grid-cols-4 gap-1 text-center bg-slate-950/70 rounded-xl p-2 text-[11px] mb-2.5"
                    >
                        <div>
                            <div class="text-slate-400">HP</div>
                            <div class="font-bold text-emerald-300">
                                ${c.hp + saveData.upgrades.vitality * 15}
                            </div>
                        </div>
                        <div>
                            <div class="text-slate-400">ATK</div>
                            <div class="font-bold text-white">
                                ${c.atk + saveData.upgrades.strength * 3}
                            </div>
                        </div>
                        <div>
                            <div class="text-slate-400">CRIT</div>
                            <div class="font-bold text-amber-300">
                                ${c.crit + saveData.upgrades.crit * 5}%
                            </div>
                        </div>
                        <div>
                            <div class="text-slate-400">🪙</div>
                            <div class="font-bold text-amber-200">
                                ${c.coins + saveData.upgrades.wallet * 8}
                            </div>
                        </div>
                    </div>
                    <div
                        class="bg-slate-950/60 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-300"
                    >
                        <strong class="${c.accent}">
                            ${c.skillIcon} ${c.skillName} (1x/luta):
                        </strong>
                        ${c.skillDesc}
                    </div>
                </div>
                <button
                    onclick="SoundFX.click(); createNewRun('${c.id}');"
                    class="btn-arcade w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-extrabold text-xs uppercase tracking-wider"
                >
                    Jogar com ${c.role} →
                </button>
            </div>
        `
    ).join('');

    return `
        <div class="w-full ${anim} py-2">
            <div class="flex items-center justify-between mb-4">
                <button
                    onclick="SoundFX.click(); currentScreen='menu'; render();"
                    class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200"
                >
                    ← Menu
                </button>
                ${renderAudioBtn()}
            </div>
            <h2 class="font-display text-2xl font-bold text-white mb-1">
                Escolha seu Personagem
            </h2>
            <p class="text-xs text-slate-400 mb-4">
                Peças por luta:
                <strong class="text-emerald-300">${getBaseMaxPieces()} de cada</strong>
                • Cartas iniciais:
                <strong class="text-cyan-300">${saveData.starterCards.length}/3</strong>
                • Baralho:
                <strong class="text-purple-300">${getMaxDeckSize()}</strong>
                • Relíquias:
                <strong class="text-amber-300">${getMaxRelicSize()}</strong>
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pb-6">
                ${cards}
            </div>
        </div>
    `;
}

function renderShop(anim = '') {
    const cards = UPGRADE_DEFS.map(def => {
        const lvl = saveData.upgrades[def.id] || 0;
        const isMax = lvl >= def.maxLevel;
        const cost = getUpgradeCost(def, lvl);
        const can = saveData.fragments >= cost;
        return `
            <div
                class="bg-panel/90 border border-slate-700/80 rounded-2xl p-4 flex flex-col justify-between gap-2.5"
            >
                <div>
                    <div class="flex items-center justify-between mb-1.5">
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">${def.icon}</span>
                            <div>
                                <h3 class="font-bold text-sm text-white">${def.name}</h3>
                                <span class="text-[11px] text-purple-300">
                                    ${def.subtitle}
                                </span>
                            </div>
                        </div>
                        <span
                            class="text-xs font-bold px-2 py-0.5 rounded-lg bg-slate-800 text-slate-300"
                        >
                            Nv.${lvl}/${def.maxLevel}
                        </span>
                    </div>
                    <p class="text-xs text-slate-400 mb-2">${def.desc}</p>
                    <div
                        class="text-xs bg-slate-900/70 p-2 rounded-xl flex justify-between items-center gap-2"
                    >
                        <span class="text-slate-400">
                            Atual:
                            <strong class="text-emerald-300">${def.getEffectText(lvl)}</strong>
                        </span>
                        ${
                            !isMax
                                ? `
                                      <span class="text-amber-300 font-bold">
                                          → ${def.getNextText(lvl)}
                                      </span>
                                  `
                                : '<span class="text-emerald-400 font-bold">MÁX</span>'
                        }
                    </div>
                </div>
                <button
                    onclick="buyUpgrade('${def.id}')"
                    ${isMax || !can ? 'disabled' : ''}
                    class="btn-arcade w-full py-2 rounded-xl font-bold text-xs ${isMax ? 'bg-emerald-900/40 text-emerald-300' : can ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}"
                >
                    ${isMax ? '✨ MÁXIMO' : `💎 Evoluir (${cost})`}
                </button>
            </div>
        `;
    }).join('');

    return `
        <div class="w-full ${anim} py-2">
            <div class="flex items-center justify-between gap-2 mb-4">
                <button
                    onclick="SoundFX.click(); currentScreen='menu'; render();"
                    class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200"
                >
                    ← Menu
                </button>
                <div class="flex items-center gap-2">
                    <div
                        class="bg-panel border border-amber-500/50 px-3 py-1.5 rounded-xl text-xs font-extrabold text-amber-300"
                    >
                        💎 ${saveData.fragments}
                    </div>
                    ${renderAudioBtn()}
                </div>
            </div>
            <h2 class="font-display text-2xl font-bold text-white mb-4">
                Loja de Melhorias Permanentes
            </h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pb-6">
                ${cards}
            </div>
        </div>
    `;
}

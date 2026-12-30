function renderChestScreen(anim = '') {
    const ch = runState.chest;
    if (!ch) return '';

    if (!ch.opened) {
        return `
            <div class="w-full max-w-md mx-auto ${anim} py-6 text-center">
                <div
                    class="bg-panel/95 border border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl glow-gold"
                >
                    <div
                        class="text-xs uppercase tracking-widest text-emerald-400 font-bold mb-2"
                    >
                        Boss Derrotado!
                    </div>
                    <h2 class="font-display text-2xl font-black text-amber-300 mb-4">
                        Baú do Tesouro
                    </h2>
                    <button
                        onclick="openBossChest()"
                        class="animate-chest mx-auto w-32 h-32 rounded-3xl bg-gradient-to-b from-amber-500/30 to-amber-900/50 border-2 border-amber-400 flex items-center justify-center text-6xl shadow-xl glow-gold mb-5 cursor-pointer"
                    >
                        🧰
                    </button>
                    <p class="text-sm text-slate-300 mb-2">
                        Toque no baú para abrir e escolher sua recompensa!
                    </p>
                    <div
                        class="text-xs font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 py-2 px-3 rounded-xl inline-block"
                    >
                        Garante +${ch.guaranteedCoins} 🪙 Moedas
                    </div>
                </div>
            </div>
        `;
    }

    if (!ch.pickedReward) {
        return `
            <div class="w-full max-w-lg mx-auto ${anim} py-4">
                <div
                    class="bg-panel/95 border border-amber-500/40 rounded-3xl p-5 sm:p-6 shadow-2xl glow-gold text-center"
                >
                    <div
                        class="text-xs uppercase tracking-widest text-emerald-400 font-bold mb-1"
                    >
                        Baú Aberto!
                    </div>
                    <h2
                        class="font-display text-xl sm:text-2xl font-black text-amber-300 mb-1"
                    >
                        Escolha 1 Recompensa
                    </h2>
                    <p class="text-xs text-slate-300 mb-4">
                        Você já recebeu
                        <strong class="text-amber-300">+${ch.guaranteedCoins} Moedas</strong>
                        garantidas.
                    </p>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left mb-2">
                        <button
                            onclick="chooseChestReward('coins')"
                            class="btn-arcade p-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-amber-500/40 flex items-center gap-3"
                        >
                            <span class="text-3xl shrink-0">🪙</span>
                            <div>
                                <div class="font-bold text-sm text-amber-300">
                                    +${ch.extraCoins} Moedas
                                </div>
                                <div class="text-[11px] text-slate-400">
                                    Moedas extras para compras na loja
                                </div>
                            </div>
                        </button>
                        <button
                            onclick="chooseChestReward('fragments')"
                            class="btn-arcade p-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-purple-500/40 flex items-center gap-3"
                        >
                            <span class="text-3xl shrink-0">💎</span>
                            <div>
                                <div class="font-bold text-sm text-purple-300">
                                    +${ch.extraFrag} Fragmentos
                                </div>
                                <div class="text-[11px] text-slate-400">
                                    Para melhorias permanentes
                                </div>
                            </div>
                        </button>
                        <button
                            onclick="chooseChestReward('card')"
                            class="btn-arcade p-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-cyan-500/40 flex items-center gap-3"
                        >
                            <span class="text-3xl shrink-0">🃏</span>
                            <div>
                                <div class="font-bold text-sm text-cyan-300">
                                    Nova Carta Mágica
                                </div>
                                <div class="text-[11px] text-slate-400">
                                    Carta aleatória para seu baralho
                                </div>
                            </div>
                        </button>
                        <button
                            onclick="chooseChestReward('relic')"
                            class="btn-arcade p-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-emerald-500/40 flex items-center gap-3"
                        >
                            <span class="text-3xl shrink-0">✨</span>
                            <div>
                                <div class="font-bold text-sm text-emerald-300">
                                    Nova Relíquia
                                </div>
                                <div class="text-[11px] text-slate-400">
                                    Poder passivo para sua run
                                </div>
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    return `
        <div class="w-full max-w-md mx-auto ${anim} py-6 text-center">
            <div
                class="bg-panel/95 border border-emerald-500/40 rounded-3xl p-6 shadow-2xl glow-cyan"
            >
                <div class="text-4xl mb-2">${ch.pickedReward.icon}</div>
                <div class="text-xs uppercase tracking-widest text-emerald-400 font-bold mb-1">
                    Recompensa Escolhida
                </div>
                <h2 class="font-display text-xl font-bold text-white mb-1">
                    ${ch.pickedReward.title}
                </h2>
                <p class="text-xs text-slate-300 mb-6 leading-relaxed">
                    ${ch.pickedReward.desc}
                </p>
                <button
                    onclick="SoundFX.click(); openMerchant();"
                    class="btn-arcade w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 font-black text-sm shadow-xl"
                >
                    Avançar para o Mercador →
                </button>
            </div>
        </div>
    `;
}

function renderMerchant(anim = '') {
    const m = runState.merchant;
    if (!m) return '';

    const cardsHtml = m.cardItems
        .map((item, i) => {
            const rStyle = (RARITY_STYLES[item.rarity] || RARITY_STYLES['Comum']).badge;
            const can = !item.sold && runState.coins >= item.finalPrice;
            return `
                <div
                    class="rounded-2xl border ${item.color} ${item.sold ? 'opacity-40 bg-slate-950/60' : 'bg-slate-900/80'} p-3 flex flex-col justify-between gap-2"
                >
                    <div>
                        <div class="flex items-center justify-between mb-1">
                            <span class="text-2xl">${item.icon}</span>
                            <span
                                class="text-[10px] font-bold px-2 py-0.5 rounded-full ${rStyle}"
                            >
                                ${item.rarity}
                            </span>
                        </div>
                        <div class="font-bold text-sm text-white">${item.name}</div>
                        <p class="text-[11px] text-slate-300 mt-0.5 leading-snug">
                            ${item.desc}
                        </p>
                    </div>
                    <button
                        onclick="buyMerchantCard(${i})"
                        ${!can ? 'disabled' : ''}
                        class="btn-arcade w-full py-2 rounded-xl font-extrabold text-xs ${item.sold ? 'bg-slate-800 text-slate-500' : can ? 'bg-cyan-500 text-slate-950 shadow' : 'bg-slate-800 text-slate-400'}"
                    >
                        ${item.sold ? '✓ Comprada' : `🪙 Comprar (${item.finalPrice})`}
                    </button>
                </div>
            `;
        })
        .join('');

    const relicsHtml = m.relicItems
        .map((item, i) => {
            const can = !item.sold && runState.coins >= item.finalPrice;
            return `
                <div
                    class="rounded-2xl border ${item.sold ? 'opacity-40 bg-slate-950/60 border-slate-800' : 'border-amber-500/40 bg-slate-900/80'} p-3 flex flex-col justify-between gap-2"
                >
                    <div>
                        <div class="flex items-center gap-2 mb-1">
                            <span class="text-2xl">${item.icon}</span>
                            <div class="font-bold text-sm text-white">${item.name}</div>
                        </div>
                        <p class="text-[11px] text-slate-300 mt-0.5 leading-snug">
                            ${item.desc}
                        </p>
                    </div>
                    <button
                        onclick="buyMerchantRelic(${i})"
                        ${!can ? 'disabled' : ''}
                        class="btn-arcade w-full py-2 rounded-xl font-extrabold text-xs ${item.sold ? 'bg-slate-800 text-slate-500' : can ? 'bg-amber-500 text-slate-950 shadow' : 'bg-slate-800 text-slate-400'}"
                    >
                        ${item.sold ? '✓ Comprada' : `🪙 Comprar (${item.finalPrice})`}
                    </button>
                </div>
            `;
        })
        .join('');

    const canHeal =
        !m.healUsed &&
        runState.coins >= m.healCost &&
        runState.playerHp < runState.playerMaxHp;
    const canReroll = runState.coins >= m.rerollCost;

    return `
        <div class="w-full max-w-2xl mx-auto ${anim} py-2">
            <div
                class="flex items-center justify-between gap-2 bg-panel/95 border border-slate-800 rounded-2xl px-3 py-2 mb-3"
            >
                <div class="flex items-center gap-2">
                    <span class="text-xs font-bold text-slate-300">
                        HP:
                        <strong class="text-emerald-400">
                            ${runState.playerHp}/${runState.playerMaxHp}
                        </strong>
                    </span>
                    <span
                        class="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-extrabold"
                    >
                        🪙 ${runState.coins}
                    </span>
                    ${
                        runState.debt > 0
                            ? `
                                  <span
                                      class="px-2 py-0.5 rounded-lg bg-rose-600/25 text-rose-300 text-xs font-bold"
                                  >
                                      Dívida: ${runState.debt}
                                  </span>
                              `
                            : ''
                    }
                </div>
                <div class="flex items-center gap-1.5">
                    <button
                        onclick="openRelicsModal()"
                        class="px-2 py-1 rounded-xl bg-slate-800 text-amber-300 text-xs font-bold border border-amber-500/30"
                    >
                        ✨ ${runState.relics.length}/${getMaxRelicSize()}
                    </button>
                    <button
                        onclick="openDeckModal()"
                        class="px-2 py-1 rounded-xl bg-slate-800 text-purple-300 text-xs font-bold border border-purple-500/30"
                    >
                        🃏 ${runState.cards.length}/${getMaxDeckSize()}
                    </button>
                    ${renderAudioBtn()}
                </div>
            </div>

            <div
                class="bg-panel/90 border border-amber-500/35 rounded-3xl p-4 sm:p-5 shadow-2xl glow-gold mb-3.5"
            >
                <div class="flex items-center gap-3 mb-2">
                    <div
                        class="w-12 h-12 shrink-0 bg-slate-900 p-1 rounded-2xl border border-amber-500/40"
                    >
                        ${MERCHANT_SVG}
                    </div>
                    <div class="min-w-0">
                        <div class="text-[10px] uppercase font-bold text-amber-400">
                            Andar ${runState.floor} Concluído
                        </div>
                        <h2 class="font-display font-black text-lg sm:text-xl text-white">
                            Bazar do Mercador
                        </h2>
                    </div>
                </div>
                <p
                    class="text-xs italic text-amber-200/90 bg-slate-900/70 border border-slate-800 p-2.5 rounded-xl mb-3"
                >
                    "${m.quote}"
                </p>

                <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                        onclick="buyMerchantHeal()"
                        ${!canHeal ? 'disabled' : ''}
                        class="btn-arcade p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${m.healUsed ? 'bg-slate-800 text-slate-500' : canHeal ? 'bg-emerald-900/60 border border-emerald-500/50 text-emerald-200' : 'bg-slate-800 text-slate-400'}"
                    >
                        <span>💖</span>
                        <span>${m.healUsed ? 'Curado' : `Curar 35% (${m.healCost} 🪙)`}</span>
                    </button>

                    <button
                        onclick="openBlacksmith()"
                        class="btn-arcade p-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 flex items-center justify-center gap-1.5 shadow glow-forge"
                    >
                        <span>🔨</span>
                        <span>Ferreiro (+1)</span>
                    </button>

                    <button
                        onclick="rerollMerchant()"
                        ${!canReroll ? 'disabled' : ''}
                        class="btn-arcade p-2.5 rounded-xl text-xs font-bold col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 ${canReroll ? 'bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200' : 'bg-slate-800 text-slate-500'}"
                    >
                        <span>🔄</span>
                        <span>Trocar (${m.rerollCost} 🪙)</span>
                    </button>
                </div>

                ${
                    runState.debt > 0
                        ? `
                              <div
                                  class="mt-2.5 flex items-center justify-between p-2.5 rounded-xl bg-rose-950/40 border border-rose-500/40"
                              >
                                  <span class="text-xs text-rose-300 font-bold">
                                      Dívida de Jogo: ${runState.debt} 🪙
                                  </span>
                                  <button
                                      onclick="payDebtAtMerchant()"
                                      ${runState.coins <= 0 ? 'disabled' : ''}
                                      class="btn-arcade px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
                                  >
                                      Pagar Dívida
                                  </button>
                              </div>
                          `
                        : ''
                }
            </div>

            <div class="mb-3.5">
                <div class="flex items-center justify-between mb-1.5">
                    <h3
                        class="font-display font-bold text-xs sm:text-sm text-cyan-300 flex items-center gap-1.5"
                    >
                        🃏 Cartas Mágicas
                    </h3>
                    <span class="text-[10px] sm:text-[11px] text-slate-400">
                        Espaço: ${runState.cards.length}/${getMaxDeckSize()}
                    </span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">${cardsHtml}</div>
            </div>

            <div class="mb-4">
                <div class="flex items-center justify-between mb-1.5">
                    <h3
                        class="font-display font-bold text-xs sm:text-sm text-amber-300 flex items-center gap-1.5"
                    >
                        ✨ Relíquias da Torre
                    </h3>
                    <span class="text-[10px] sm:text-[11px] text-slate-400">
                        Espaço: ${runState.relics.length}/${getMaxRelicSize()}
                    </span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${relicsHtml}</div>
            </div>

            <button
                onclick="SoundFX.click(); startBossBattle(runState.floor + 1);"
                class="btn-arcade w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-rose-600 text-white font-extrabold text-sm sm:text-base shadow-2xl glow-purple flex items-center justify-center gap-2"
            >
                <span>⚔️ Avançar para o Andar ${runState.floor + 1} (Próximo Boss)</span>
                <span>→</span>
            </button>
        </div>
    `;
}

function renderDefeat(anim = '') {
    const rew = runState.defeatReward || calculateRewards(false);
    const b = runState.boss;
    return `
        <div class="w-full max-w-lg mx-auto ${anim} py-4 text-center">
            <div
                class="bg-panel/95 border-2 border-rose-500/60 rounded-3xl p-6 sm:p-8 shadow-2xl glow-crimson mb-4"
            >
                <div
                    class="inline-block px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/50 text-rose-300 text-[11px] font-black tracking-widest uppercase mb-3"
                >
                    Você foi Derrotado
                </div>
                <h1
                    class="font-display text-2xl sm:text-4xl font-black text-rose-400 text-glow-crimson mb-2"
                >
                    FIM DA JORNADA
                </h1>
                <p class="text-xs sm:text-sm text-slate-300 mb-5">
                    Seus pontos de vida chegaram a zero contra
                    <strong class="text-rose-300">${b ? b.displayName : 'o Boss'}</strong>
                    no
                    <strong class="text-white">Andar ${runState.floor}</strong>.
                </p>

                <div
                    class="grid grid-cols-3 gap-2 bg-slate-900/80 rounded-2xl p-3 border border-slate-800 mb-5 text-center"
                >
                    <div>
                        <div class="text-[10px] uppercase text-slate-400 font-bold">Andar</div>
                        <div class="text-base font-black text-purple-300">
                            ${runState.floor}
                        </div>
                    </div>
                    <div>
                        <div class="text-[10px] uppercase text-slate-400 font-bold">
                            Rodadas
                        </div>
                        <div class="text-base font-black text-emerald-300">
                            ${runState.roundsWon}
                        </div>
                    </div>
                    <div>
                        <div class="text-[10px] uppercase text-slate-400 font-bold">Dano</div>
                        <div class="text-base font-black text-rose-300">
                            ${runState.totalDamageDealt}
                        </div>
                    </div>
                </div>

                <div
                    class="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 mb-6 text-left"
                >
                    <div class="flex justify-between items-center mb-2">
                        <span class="font-display font-bold text-xs uppercase text-slate-300">
                            Fragmentos Coletados
                        </span>
                        <span class="font-black text-amber-300 text-sm">💎 +${rew.total}</span>
                    </div>
                    <div class="space-y-1 text-xs text-slate-400">
                        <div class="flex justify-between">
                            <span>Consolação</span>
                            <span class="font-bold text-slate-200">+${rew.baseBonus}</span>
                        </div>
                        <div class="flex justify-between">
                            <span>Rodadas Vencidas (${rew.roundsCount})</span>
                            <span class="font-bold text-slate-200">+${rew.fromRounds}</span>
                        </div>
                        <div class="flex justify-between">
                            <span>Dano Causado (${rew.damageCount})</span>
                            <span class="font-bold text-slate-200">+${rew.fromDamage}</span>
                        </div>
                        <div class="flex justify-between">
                            <span>Bosses Derrotados (${rew.bossesCount})</span>
                            <span class="font-bold text-slate-200">+${rew.fromBosses}</span>
                        </div>
                        ${
                            rew.fromChests > 0
                                ? `
                                      <div class="flex justify-between">
                                          <span>Baús</span>
                                          <span class="font-bold text-slate-200">
                                              +${rew.fromChests}
                                          </span>
                                      </div>
                                  `
                                : ''
                        }
                        ${
                            rew.greedBonus > 0
                                ? `
                                      <div class="flex justify-between text-amber-300">
                                          <span>Ganância (+${rew.greedPct}%)</span>
                                          <span class="font-bold">+${rew.greedBonus}</span>
                                      </div>
                                  `
                                : ''
                        }
                    </div>
                    <div
                        class="border-t border-slate-800 mt-2.5 pt-2 flex justify-between items-center font-bold text-xs"
                    >
                        <span class="text-slate-300">Saldo Atual:</span>
                        <span class="text-amber-300 text-sm">💎 ${saveData.fragments}</span>
                    </div>
                </div>

                <button
                    onclick="SoundFX.click(); currentScreen='menu'; render();"
                    class="btn-arcade w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-rose-600 text-white font-extrabold text-sm shadow-xl glow-purple"
                >
                    🏠 Voltar ao Menu Principal
                </button>
            </div>
        </div>
    `;
}

function renderVictory(anim = '') {
    const rew = runState.victoryReward || calculateRewards(true);
    const c = runState.character;
    return `
        <div class="w-full max-w-lg mx-auto ${anim} py-4 text-center">
            <div
                class="bg-panel/95 border-2 border-amber-400/70 rounded-3xl p-6 sm:p-8 shadow-2xl glow-gold mb-4"
            >
                <div
                    class="inline-block px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[11px] font-black tracking-widest uppercase mb-3"
                >
                    Torre Conquistada!
                </div>
                <h1
                    class="font-display text-2xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 mb-2"
                >
                    VITÓRIA GLORIOSA!
                </h1>
                <p class="text-xs sm:text-sm text-slate-300 mb-5">
                    Você derrotou todos os 6 Bosses da Torre e gravou seu nome no topo com
                    <strong class="text-white">${c.emoji} ${c.name}</strong>!
                </p>

                <div
                    class="grid grid-cols-3 gap-2 bg-slate-900/80 rounded-2xl p-3 border border-slate-800 mb-5 text-center"
                >
                    <div>
                        <div class="text-[10px] uppercase text-slate-400 font-bold">
                            Andares
                        </div>
                        <div class="text-base font-black text-purple-300">6 / 6</div>
                    </div>
                    <div>
                        <div class="text-[10px] uppercase text-slate-400 font-bold">
                            Rodadas
                        </div>
                        <div class="text-base font-black text-emerald-300">
                            ${runState.roundsWon}
                        </div>
                    </div>
                    <div>
                        <div class="text-[10px] uppercase text-slate-400 font-bold">
                            Dano Total
                        </div>
                        <div class="text-base font-black text-rose-300">
                            ${runState.totalDamageDealt}
                        </div>
                    </div>
                </div>

                <div
                    class="bg-purple-950/40 border border-purple-500/40 rounded-2xl p-4 mb-6 text-left"
                >
                    <div class="flex justify-between items-center mb-2">
                        <span class="font-display font-bold text-xs uppercase text-purple-200">
                            Recompensas da Vitória
                        </span>
                        <span class="font-black text-amber-300 text-sm">💎 +${rew.total}</span>
                    </div>
                    <div class="space-y-1 text-xs text-slate-300">
                        <div class="flex justify-between">
                            <span>Vitória Base</span>
                            <span class="font-bold text-slate-200">+${rew.baseBonus}</span>
                        </div>
                        <div class="flex justify-between">
                            <span>Rodadas Vencidas (${runState.roundsWon})</span>
                            <span class="font-bold text-slate-200">+${rew.fromRounds}</span>
                        </div>
                        <div class="flex justify-between">
                            <span>Dano Total (${runState.totalDamageDealt})</span>
                            <span class="font-bold text-slate-200">+${rew.fromDamage}</span>
                        </div>
                        <div class="flex justify-between">
                            <span>Bosses (${runState.bossesDefeated})</span>
                            <span class="font-bold text-slate-200">+${rew.fromBosses}</span>
                        </div>
                        ${
                            rew.fromChests > 0
                                ? `
                                      <div class="flex justify-between">
                                          <span>Baús de Tesouro</span>
                                          <span class="font-bold text-slate-200">
                                              +${rew.fromChests}
                                          </span>
                                      </div>
                                  `
                                : ''
                        }
                        ${
                            rew.greedBonus > 0
                                ? `
                                      <div class="flex justify-between text-amber-300">
                                          <span>Bônus de Ganância (+${rew.greedPct}%)</span>
                                          <span class="font-bold">+${rew.greedBonus}</span>
                                      </div>
                                  `
                                : ''
                        }
                    </div>
                    <div
                        class="border-t border-purple-500/30 mt-2.5 pt-2 flex justify-between items-center font-bold text-xs"
                    >
                        <span class="text-purple-200">Saldo Atual de Fragmentos:</span>
                        <span class="text-amber-300 text-sm">💎 ${saveData.fragments}</span>
                    </div>
                </div>

                <div class="flex flex-col gap-2.5">
                    <button
                        onclick="continueEndlessMode()"
                        class="btn-arcade w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-rose-600 text-white font-extrabold text-sm shadow-xl glow-purple"
                    >
                        ♾️ Continuar no Modo Infinito (Andar 7+)
                    </button>
                    <button
                        onclick="SoundFX.click(); currentScreen='menu'; render();"
                        class="btn-arcade w-full py-2.5 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs"
                    >
                        🏠 Voltar ao Menu Principal
                    </button>
                </div>
            </div>
        </div>
    `;
}

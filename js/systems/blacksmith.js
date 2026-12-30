function getCardForgeCost(card) {
    const base = (RARITY_STYLES[card.rarity] || RARITY_STYLES['Comum']).forgeCost;
    return Math.round(base * getMerchantDiscount());
}

function getRelicForgeCost() {
    return Math.round(45 * getMerchantDiscount());
}

function openBlacksmith() {
    if (!runState) return;
    SoundFX.click();
    renderBlacksmithContent();
    const m = document.getElementById('blacksmith-modal');
    m.classList.remove('hidden');
    m.classList.add('flex');
}

function closeBlacksmith() {
    const m = document.getElementById('blacksmith-modal');
    m.classList.add('hidden');
    m.classList.remove('flex');
    render(true);
}

function setBlacksmithTab(tab) {
    blacksmithTab = tab;
    SoundFX.click();
    renderBlacksmithContent();
}

function renderBlacksmithContent() {
    if (!runState) return;
    document.getElementById('bs-coins-badge').textContent = `🪙 ${runState.coins}`;
    const tabC = document.getElementById('bs-tab-cards');
    const tabR = document.getElementById('bs-tab-relics');
    tabC.textContent = `🃏 Aprimorar Cartas (${runState.cards.length})`;
    tabR.textContent = `✨ Aprimorar Relíquias (${runState.relics.length})`;
    tabC.className = `py-2 px-3 rounded-xl font-bold text-xs transition ${blacksmithTab === 'cards' ? 'bg-orange-500 text-slate-950 shadow' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`;
    tabR.className = `py-2 px-3 rounded-xl font-bold text-xs transition ${blacksmithTab === 'relics' ? 'bg-amber-500 text-slate-950 shadow' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`;

    const body = document.getElementById('blacksmith-body');
    if (blacksmithTab === 'cards') {
        if (runState.cards.length === 0) {
            body.innerHTML = `
                <div class="text-center py-8 text-slate-400 text-sm">
                    Você não possui cartas no baralho para forjar.
                </div>
            `;
            return;
        }
        body.innerHTML = runState.cards
            .map(c => {
                const cost = getCardForgeCost(c);
                const can = !c.upgraded && runState.coins >= cost;
                const rStyle = (RARITY_STYLES[c.rarity] || RARITY_STYLES['Comum']).badge;
                return `
                    <div
                        class="rounded-2xl border ${c.upgraded ? 'upgraded-card bg-amber-950/25' : 'border-slate-700 bg-slate-900/85'} p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-2 mb-1 flex-wrap">
                                <span class="text-xl">${c.icon}</span>
                                <span class="font-bold text-sm text-white">
                                    ${c.name}${c.upgraded ? ' <span class="text-amber-300">+1</span>' : ' <span class="text-slate-400">→</span> <span class="text-amber-300">+1</span>'}
                                </span>
                                <span
                                    class="text-[10px] font-bold px-2 py-0.5 rounded-full ${rStyle}"
                                >
                                    ${c.rarity}
                                </span>
                            </div>
                            ${
                                c.upgraded
                                    ? `
                                          <div class="text-xs text-amber-200">
                                              ${c.descUpgraded}
                                          </div>
                                      `
                                    : `
                                          <div class="text-[11px] text-slate-400 line-through">
                                              ${c.desc}
                                          </div>
                                          <div
                                              class="text-xs text-emerald-300 font-semibold mt-0.5"
                                          >
                                              ✨ +1: ${c.descUpgraded}
                                          </div>
                                      `
                            }
                        </div>
                        <button
                            onclick="forgeCard(${c.uid})"
                            ${!can ? 'disabled' : ''}
                            class="btn-arcade shrink-0 px-4 py-2.5 rounded-xl font-extrabold text-xs ${c.upgraded ? 'bg-amber-500/20 text-amber-300 border border-amber-400/50' : can ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow' : 'bg-slate-800 text-slate-400'}"
                        >
                            ${c.upgraded ? '✨ +1 FORJADA' : `🔨 Forjar (${cost} 🪙)`}
                        </button>
                    </div>
                `;
            })
            .join('');
    } else {
        if (runState.relics.length === 0) {
            body.innerHTML = `
                <div class="text-center py-8 text-slate-400 text-sm">
                    Você não possui relíquias equipadas para forjar.
                </div>
            `;
            return;
        }
        const cost = getRelicForgeCost();
        body.innerHTML = runState.relics
            .map(r => {
                const can = !r.upgraded && runState.coins >= cost;
                return `
                    <div
                        class="rounded-2xl border ${r.upgraded ? 'upgraded-card bg-amber-950/25' : 'border-slate-700 bg-slate-900/85'} p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-2 mb-1">
                                <span class="text-xl">${r.icon}</span>
                                <span class="font-bold text-sm text-white">
                                    ${r.name}${r.upgraded ? ' <span class="text-amber-300">+1</span>' : ' <span class="text-slate-400">→</span> <span class="text-amber-300">+1</span>'}
                                </span>
                            </div>
                            ${
                                r.upgraded
                                    ? `
                                          <div class="text-xs text-amber-200">
                                              ${getRelicDesc(r, true)}
                                          </div>
                                      `
                                    : `
                                          <div class="text-[11px] text-slate-400 line-through">
                                              ${getRelicDesc(r, false)}
                                          </div>
                                          <div
                                              class="text-xs text-emerald-300 font-semibold mt-0.5"
                                          >
                                              ✨ +1: ${getRelicDesc(r, true)}
                                          </div>
                                      `
                            }
                        </div>
                        <button
                            onclick="forgeRelic(${r.uid})"
                            ${!can ? 'disabled' : ''}
                            class="btn-arcade shrink-0 px-4 py-2.5 rounded-xl font-extrabold text-xs ${r.upgraded ? 'bg-amber-500/20 text-amber-300 border border-amber-400/50' : can ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow' : 'bg-slate-800 text-slate-400'}"
                        >
                            ${r.upgraded ? '✨ +1 FORJADA' : `🔨 Forjar (${cost} 🪙)`}
                        </button>
                    </div>
                `;
            })
            .join('');
    }
}

function forgeCard(uid) {
    const card = runState.cards.find(c => c.uid === uid);
    if (!card || card.upgraded) return;
    const cost = getCardForgeCost(card);
    if (runState.coins < cost) {
        SoundFX.error();
        return;
    }
    runState.coins -= cost;
    card.upgraded = true;
    SoundFX.forge();
    showToast(`🔨 ${card.name} +1 forjada com sucesso!`, 'amber');
    renderBlacksmithContent();
}

function forgeRelic(uid) {
    const relic = runState.relics.find(r => r.uid === uid);
    if (!relic || relic.upgraded) return;
    const cost = getRelicForgeCost();
    if (runState.coins < cost) {
        SoundFX.error();
        return;
    }
    runState.coins -= cost;
    relic.upgraded = true;
    SoundFX.forge();
    showToast(`🔨 ${relic.name} +1 forjada com sucesso!`, 'amber');
    renderBlacksmithContent();
}

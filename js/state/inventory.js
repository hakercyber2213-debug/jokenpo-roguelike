function makeCardInstance(def, isNew = false) {
    markCardDiscovered(def.id);
    return { ...def, uid: generateUid(), upgraded: false, isNew };
}

function randomCardInstance(excludeIds = [], isNew = true) {
    const pool = CARD_DEFS.filter(c => !excludeIds.includes(c.id));
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return makeCardInstance(picked, isNew);
}

function randomRelicInstance(isNew = true) {
    const ownedIds = runState ? runState.relics.map(r => r.id) : [];
    const unowned = RELIC_POOL.filter(r => !ownedIds.includes(r.id));
    const pool = unowned.length > 0 ? unowned : RELIC_POOL;
    return {
        ...pool[Math.floor(Math.random() * pool.length)],
        uid: generateUid(),
        upgraded: false,
        isNew
    };
}

function hasRelic(id) {
    return runState ? runState.relics.some(r => r.id === id) : false;
}
function hasUpgradedRelic(id) {
    return runState ? runState.relics.some(r => r.id === id && r.upgraded) : false;
}
function getRelicVal(id, normalVal, upgradedVal, noneVal = 0) {
    if (!runState) return noneVal;
    const found = runState.relics.filter(r => r.id === id);
    if (found.length === 0) return noneVal;
    return found.some(r => r.upgraded) ? upgradedVal : normalVal;
}

function getMerchantDiscount() {
    return getRelicVal('merchant_ring', 0.75, 0.65, 1.0);
}

function getCardDesc(c) {
    return c.upgraded ? c.descUpgraded : c.desc;
}
function getRelicDesc(r) {
    return r.upgraded ? r.descUpgraded : r.desc;
}

function addCardsToRun(newCards) {
    if (!runState || !newCards || newCards.length === 0) return;
    newCards.forEach(c => {
        markCardDiscovered(c.id);
        runState.cards.push({
            ...c,
            uid: c.uid || generateUid(),
            upgraded: !!c.upgraded,
            isNew: true
        });
    });
    checkDeckOverflow();
}

function checkDeckOverflow() {
    if (!runState) return;
    const max = getMaxDeckSize();
    if (runState.cards.length > max) {
        openDiscardCardModal();
    } else {
        runState.cards.forEach(c => {
            c.isNew = false;
        });
    }
}

function openDiscardCardModal() {
    const max = getMaxDeckSize();
    const excess = runState.cards.length - max;
    document.getElementById('discard-card-subtitle').textContent =
        `Você tem ${runState.cards.length}/${max} cartas. Descarte ${excess} carta(s) — você pode descartar inclusive as marcadas como NOVA!`;
    document.getElementById('discard-card-body').innerHTML = runState.cards
        .map(c => {
            const rStyle = (RARITY_STYLES[c.rarity] || RARITY_STYLES['Comum']).badge;
            return `
                <div
                    class="rounded-2xl border ${c.color} ${c.upgraded ? 'upgraded-card' : ''} p-3 flex flex-col justify-between gap-2 relative"
                >
                    ${c.isNew ? '<span class="absolute -top-2 right-2 px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black shadow">NOVA!</span>' : ''}
                    <div>
                        <div class="flex items-center justify-between gap-2 mb-1">
                            <span class="text-2xl">${c.icon}</span>
                            <span
                                class="text-[10px] font-bold px-2 py-0.5 rounded-full ${rStyle}"
                            >
                                ${c.rarity}
                            </span>
                        </div>
                        <div class="font-bold text-sm text-white">
                            ${c.name}${c.upgraded ? ' <span class="text-amber-300">+1</span>' : ''}
                        </div>
                        <p class="text-[11px] text-slate-300 mt-0.5 leading-snug">
                            ${getCardDesc(c)}
                        </p>
                    </div>
                    <button
                        onclick="discardCardFromOverflow(${c.uid})"
                        class="btn-arcade w-full py-2 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-white text-xs font-extrabold"
                    >
                        🗑️ Descartar esta carta
                    </button>
                </div>
            `;
        })
        .join('');
    const m = document.getElementById('discard-card-modal');
    m.classList.remove('hidden');
    m.classList.add('flex');
}

function discardCardFromOverflow(uid) {
    const idx = runState.cards.findIndex(c => c.uid === uid);
    if (idx !== -1) {
        const removed = runState.cards.splice(idx, 1)[0];
        SoundFX.click();
        showToast(`Descartou: ${removed.icon} ${removed.name}`, 'rose');
    }
    if (runState.cards.length > getMaxDeckSize()) {
        openDiscardCardModal();
    } else {
        runState.cards.forEach(c => {
            c.isNew = false;
        });
        const m = document.getElementById('discard-card-modal');
        m.classList.add('hidden');
        m.classList.remove('flex');
        if (currentScreen === 'combat') updateCombatDOM(false);
        else render(true);
    }
}

function addRelicToRun(newRelic) {
    if (!runState || !newRelic) return;
    runState.relics.push({
        ...newRelic,
        uid: newRelic.uid || generateUid(),
        upgraded: !!newRelic.upgraded,
        isNew: true
    });
    checkRelicOverflow();
}

function checkRelicOverflow() {
    if (!runState) return;
    const max = getMaxRelicSize();
    if (runState.relics.length > max) {
        openDiscardRelicModal();
    } else {
        runState.relics.forEach(r => {
            r.isNew = false;
        });
    }
}

function openDiscardRelicModal() {
    const max = getMaxRelicSize();
    document.getElementById('discard-relic-subtitle').textContent =
        `Você tem ${runState.relics.length}/${max} relíquias. Descarte 1 relíquia (você pode descartar a NOVA! para preservar sua build).`;
    document.getElementById('discard-relic-body').innerHTML = runState.relics
        .map(
            r => `
                <div
                    class="flex items-center justify-between gap-3 bg-slate-900/90 border ${r.upgraded ? 'upgraded-card' : 'border-slate-700'} rounded-2xl p-3 relative"
                >
                    ${r.isNew ? '<span class="absolute -top-2 right-3 px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black shadow">NOVA!</span>' : ''}
                    <div class="flex items-center gap-3 min-w-0">
                        <span class="text-2xl shrink-0">${r.icon}</span>
                        <div class="min-w-0">
                            <div class="font-bold text-sm text-white truncate">
                                ${r.name}${r.upgraded ? ' <span class="text-amber-300">+1</span>' : ''}
                            </div>
                            <div class="text-xs text-slate-300 leading-snug">
                                ${getRelicDesc(r)}
                            </div>
                        </div>
                    </div>
                    <button
                        onclick="discardRelicFromOverflow(${r.uid})"
                        class="btn-arcade shrink-0 px-3 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-white text-xs font-extrabold"
                    >
                        🗑️ Descartar
                    </button>
                </div>
            `
        )
        .join('');
    const m = document.getElementById('discard-relic-modal');
    m.classList.remove('hidden');
    m.classList.add('flex');
}

function discardRelicFromOverflow(uid) {
    const idx = runState.relics.findIndex(r => r.uid === uid);
    if (idx !== -1) {
        const removed = runState.relics.splice(idx, 1)[0];
        SoundFX.click();
        showToast(`Descartou relíquia: ${removed.icon} ${removed.name}`, 'rose');
    }
    if (runState.relics.length > getMaxRelicSize()) {
        openDiscardRelicModal();
    } else {
        runState.relics.forEach(r => {
            r.isNew = false;
        });
        const m = document.getElementById('discard-relic-modal');
        m.classList.add('hidden');
        m.classList.remove('flex');
        if (currentScreen === 'combat') updateCombatDOM(false);
        else render(true);
    }
}

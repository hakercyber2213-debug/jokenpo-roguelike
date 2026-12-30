const SAVE_KEY = 'jokenpo_roguelike_save_v5';

const defaultSave = {
    fragments: 0,
    bestFloor: 0,
    totalRuns: 0,
    victories: 0,
    muted: false,
    musicVol: 0.35,
    sfxVol: 0.6,
    discoveredCards: [],
    starterCards: [],
    upgrades: {
        vitality: 0,
        strength: 0,
        wallet: 0,
        crit: 0,
        drawMastery: 0,
        pressure: 0,
        vampirism: 0,
        greed: 0,
        pieceCap: 0,
        deckCap: 0,
        relicCap: 0
    }
};

let saveData = loadSave();

function loadSave() {
    try {
        const raw =
            localStorage.getItem(SAVE_KEY) ||
            localStorage.getItem('jokenpo_roguelike_save_v4');
        if (!raw) return JSON.parse(JSON.stringify(defaultSave));
        const parsed = JSON.parse(raw);
        const rawUpgrades = { ...(parsed.upgrades || {}) };
        if (typeof rawUpgrades.foresight === 'number' && rawUpgrades.pressure === undefined) {
            rawUpgrades.pressure = Math.min(8, rawUpgrades.foresight);
        }
        delete rawUpgrades.foresight;
        return {
            ...defaultSave,
            ...parsed,
            discoveredCards: Array.isArray(parsed.discoveredCards)
                ? parsed.discoveredCards
                : [],
            starterCards: Array.isArray(parsed.starterCards) ? parsed.starterCards : [],
            upgrades: { ...defaultSave.upgrades, ...rawUpgrades }
        };
    } catch (e) {
        return JSON.parse(JSON.stringify(defaultSave));
    }
}

function persistSave() {
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch (e) {}
}

function markCardDiscovered(cardId) {
    if (!cardId) return;
    if (!saveData.discoveredCards.includes(cardId)) {
        saveData.discoveredCards.push(cardId);
        persistSave();
    }
}

function getBaseMaxPieces() {
    return 3 + (saveData.upgrades.pieceCap || 0);
}
function getMaxDeckSize() {
    return 7 + (saveData.upgrades.deckCap || 0);
}
function getMaxRelicSize() {
    return 5 + (saveData.upgrades.relicCap || 0);
}

SoundFX.muted = !!saveData.muted;
SoundFX.sfxVol = typeof saveData.sfxVol === 'number' ? saveData.sfxVol : 0.6;
MusicEngine.musicVol = typeof saveData.musicVol === 'number' ? saveData.musicVol : 0.35;

let currentScreen = 'menu';
let lastRenderedScreen = null;
let runState = null;
let blacksmithTab = 'cards';
let nextUid = 1;
function generateUid() {
    return nextUid++;
}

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

const accountState = {
    ready: false,
    loggedIn: false,
    uid: null,
    nickname: '',
    nickKey: '',
    loginAlias: '',
    authTab: 'login',
    busy: false,
    error: ''
};

function sanitizeSaveData(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const validIds = new Set(CARD_DEFS.map(c => c.id));
    const discovered = [];
    if (Array.isArray(src.discoveredCards)) {
        src.discoveredCards.forEach(id => {
            if (typeof id === 'string' && validIds.has(id) && !discovered.includes(id)) {
                discovered.push(id);
            }
        });
    }
    const starters = [];
    if (Array.isArray(src.starterCards)) {
        src.starterCards.forEach(id => {
            if (
                typeof id === 'string' &&
                validIds.has(id) &&
                !starters.includes(id) &&
                starters.length < 3
            ) {
                starters.push(id);
            }
        });
    }

    const rawUp = src.upgrades && typeof src.upgrades === 'object' ? { ...src.upgrades } : {};
    if (typeof rawUp.foresight === 'number' && rawUp.pressure === undefined) {
        rawUp.pressure = Math.min(8, rawUp.foresight);
    }
    const cleanUpgrades = {};
    UPGRADE_DEFS.forEach(def => {
        const val = Math.floor(Number(rawUp[def.id]) || 0);
        cleanUpgrades[def.id] = Math.max(0, Math.min(def.maxLevel, val));
    });

    const musicVolNum = Number(src.musicVol);
    const sfxVolNum = Number(src.sfxVol);

    return {
        fragments: Math.max(0, Math.min(100000000, Math.floor(Number(src.fragments) || 0))),
        bestFloor: Math.max(0, Math.min(10000, Math.floor(Number(src.bestFloor) || 0))),
        totalRuns: Math.max(0, Math.min(1000000, Math.floor(Number(src.totalRuns) || 0))),
        victories: Math.max(0, Math.min(1000000, Math.floor(Number(src.victories) || 0))),
        muted: !!src.muted,
        musicVol: Number.isFinite(musicVolNum)
            ? Math.max(0, Math.min(1, Math.round(musicVolNum * 100) / 100))
            : 0.35,
        sfxVol: Number.isFinite(sfxVolNum)
            ? Math.max(0, Math.min(1, Math.round(sfxVolNum * 100) / 100))
            : 0.6,
        discoveredCards: discovered.slice(0, 40),
        starterCards: starters,
        upgrades: cleanUpgrades
    };
}

function getScopedSaveKey() {
    return accountState.uid ? `${SAVE_KEY}_${accountState.uid}` : SAVE_KEY;
}

let saveData = sanitizeSaveData(defaultSave);

function loadLocalSaveForCurrentUser() {
    try {
        const raw = localStorage.getItem(getScopedSaveKey());
        if (!raw) return sanitizeSaveData(defaultSave);
        return sanitizeSaveData(JSON.parse(raw));
    } catch (e) {
        return sanitizeSaveData(defaultSave);
    }
}

function applySaveData(raw) {
    saveData = sanitizeSaveData(raw);
    SoundFX.muted = !!saveData.muted;
    SoundFX.sfxVol = typeof saveData.sfxVol === 'number' ? saveData.sfxVol : 0.6;
    MusicEngine.musicVol = typeof saveData.musicVol === 'number' ? saveData.musicVol : 0.35;
    if (typeof syncAudioControlsUI === 'function') syncAudioControlsUI();
}

function persistSave(immediate = false) {
    saveData = sanitizeSaveData(saveData);
    try {
        localStorage.setItem(getScopedSaveKey(), JSON.stringify(saveData));
    } catch (e) {}
    if (
        accountState.loggedIn &&
        window.AccountService &&
        typeof window.AccountService.scheduleCloudSync === 'function'
    ) {
        window.AccountService.scheduleCloudSync(saveData, immediate);
    }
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

let currentScreen = 'auth';
let lastRenderedScreen = null;
let runState = null;
let blacksmithTab = 'cards';
let nextUid = 1;
function generateUid() {
    return nextUid++;
}

import { CARD_DEFS } from '@/data/cards';
import { MOVES, RARITY_STYLES } from '@/data/moves';
import { UPGRADE_DEFS } from '@/data/upgrades';
import {
    CardDef,
    CardInstance,
    PieceCounts,
    RelicInstance,
    RunState,
    SaveData,
    UpgradesMap
} from '@/types/game';

export const SAVE_KEY = 'jokenpo_roguelike_save_v5';

export const defaultSave: SaveData = {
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

export function sanitizeSaveData(raw: unknown): SaveData {
    const src =
        raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
    const validIds = new Set(CARD_DEFS.map(c => c.id));
    const discovered: string[] = [];
    if (Array.isArray(src.discoveredCards)) {
        src.discoveredCards.forEach(id => {
            if (
                typeof id === 'string' &&
                validIds.has(id) &&
                !discovered.includes(id)
            ) {
                discovered.push(id);
            }
        });
    }
    const starters: string[] = [];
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

    const rawUp =
        src.upgrades && typeof src.upgrades === 'object'
            ? { ...(src.upgrades as Record<string, unknown>) }
            : {};
    if (typeof rawUp.foresight === 'number' && rawUp.pressure === undefined) {
        rawUp.pressure = Math.min(8, rawUp.foresight);
    }

    const cleanUpgrades = { ...defaultSave.upgrades } as UpgradesMap;
    UPGRADE_DEFS.forEach(def => {
        const val = Math.floor(Number(rawUp[def.id]) || 0);
        cleanUpgrades[def.id] = Math.max(0, Math.min(def.maxLevel, val));
    });

    const musicVolNum = Number(src.musicVol);
    const sfxVolNum = Number(src.sfxVol);

    return {
        fragments: Math.max(
            0,
            Math.min(100000000, Math.floor(Number(src.fragments) || 0))
        ),
        bestFloor: Math.max(
            0,
            Math.min(10000, Math.floor(Number(src.bestFloor) || 0))
        ),
        totalRuns: Math.max(
            0,
            Math.min(1000000, Math.floor(Number(src.totalRuns) || 0))
        ),
        victories: Math.max(
            0,
            Math.min(1000000, Math.floor(Number(src.victories) || 0))
        ),
        muted: Boolean(src.muted),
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

export function getScopedSaveKey(uid: string | null): string {
    return uid ? `${SAVE_KEY}_${uid}` : SAVE_KEY;
}

export function readLocalSave(uid: string | null): SaveData {
    if (typeof window === 'undefined') return sanitizeSaveData(defaultSave);
    try {
        const raw = window.localStorage.getItem(getScopedSaveKey(uid));
        if (!raw) return sanitizeSaveData(defaultSave);
        return sanitizeSaveData(JSON.parse(raw));
    } catch {
        return sanitizeSaveData(defaultSave);
    }
}

export function writeLocalSave(uid: string | null, data: SaveData): void {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(getScopedSaveKey(uid), JSON.stringify(data));
    } catch {}
}

export function getBaseMaxPieces(saveData: SaveData): number {
    return 3 + (saveData.upgrades.pieceCap || 0);
}

export function getMaxDeckSize(saveData: SaveData): number {
    return 7 + (saveData.upgrades.deckCap || 0);
}

export function getMaxRelicSize(saveData: SaveData): number {
    return 5 + (saveData.upgrades.relicCap || 0);
}

export function hasRelic(runState: RunState | null, id: string): boolean {
    return runState ? runState.relics.some(r => r.id === id) : false;
}

export function hasUpgradedRelic(runState: RunState | null, id: string): boolean {
    return runState ? runState.relics.some(r => r.id === id && r.upgraded) : false;
}

export function getRelicVal(
    runState: RunState | null,
    id: string,
    normalVal: number,
    upgradedVal: number,
    noneVal = 0
): number {
    if (!runState) return noneVal;
    const found = runState.relics.filter(r => r.id === id);
    if (found.length === 0) return noneVal;
    return found.some(r => r.upgraded) ? upgradedVal : normalVal;
}

export function getMerchantDiscount(runState: RunState | null): number {
    return getRelicVal(runState, 'merchant_ring', 0.75, 0.65, 1.0);
}

export function getPlayerMaxPieces(
    saveData: SaveData,
    runState: RunState | null
): PieceCounts {
    const base = getBaseMaxPieces(saveData);
    const max: PieceCounts = { rock: base, paper: base, scissors: base };
    if (runState && Array.isArray(runState.relics)) {
        runState.relics.forEach(r => {
            if (
                r.id === 'master_seal' &&
                r.chosenMove &&
                max[r.chosenMove] !== undefined
            ) {
                max[r.chosenMove] += r.upgraded ? 2 : 1;
            }
        });
    }
    return max;
}

export function getPlayerSkipRegen(runState: RunState | null): number {
    return 1 + getRelicVal(runState, 'recharge_sigil', 1, 2, 0);
}

export function getCardDesc(card: CardInstance | CardDef): string {
    if ('upgraded' in card && card.upgraded) return card.descUpgraded;
    return card.desc;
}

export function getRelicDesc(
    relic: RelicInstance,
    forceUpgraded: boolean | null = null
): string {
    const isUp = forceUpgraded !== null ? forceUpgraded : Boolean(relic.upgraded);
    if (relic.id === 'master_seal' && relic.chosenMove && MOVES[relic.chosenMove]) {
        const mv = MOVES[relic.chosenMove];
        return `Aumenta a quantidade máxima de ${mv.emoji} ${mv.name} em +${isUp ? 2 : 1}.`;
    }
    return isUp ? relic.descUpgraded : relic.desc;
}

export function getCardForgeCost(
    runState: RunState | null,
    card: CardInstance
): number {
    const base = (RARITY_STYLES[card.rarity] || RARITY_STYLES.Comum).forgeCost;
    return Math.round(base * getMerchantDiscount(runState));
}

export function getRelicForgeCost(runState: RunState | null): number {
    return Math.round(45 * getMerchantDiscount(runState));
}

export function getCardSellPrice(card: CardInstance): number {
    const baseSell = Math.max(5, Math.floor(card.price * 0.5));
    if (!card.upgraded) return baseSell;
    const baseForge = (RARITY_STYLES[card.rarity] || RARITY_STYLES.Comum).forgeCost;
    return baseSell + Math.floor(baseForge * 0.4);
}

export function getRelicSellPrice(relic: RelicInstance): number {
    const baseSell = Math.max(10, Math.floor(relic.price * 0.5));
    return relic.upgraded ? baseSell + 18 : baseSell;
}

export function getPlayerAtk(runState: RunState): number {
    return (
        runState.baseAtk +
        runState.tempAtkBonus +
        (runState.shadowThiefTurns > 0 ? runState.shadowThiefAtkBonus : 0)
    );
}

export function getPlayerCrit(runState: RunState): number {
    const leafBonus = getRelicVal(runState, 'four_leaf', 15, 25, 0);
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

export function getDrawPowerMult(runState: RunState | null): number {
    if (!runState || runState.drawStreak <= 0) return 1;
    return Math.round((1.1 + runState.drawStreak * 0.1) * 10) / 10;
}

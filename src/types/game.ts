export type MoveKey = 'rock' | 'paper' | 'scissors';
export type ActionKey = MoveKey | 'skip';
export type RarityKey = 'Comum' | 'Raro' | 'Épico' | 'Lendário';
export type ScreenId =
    | 'auth'
    | 'menu'
    | 'select_char'
    | 'shop'
    | 'card_shop'
    | 'combat'
    | 'chest'
    | 'merchant'
    | 'defeat'
    | 'victory';

export type UpgradeId =
    | 'vitality'
    | 'strength'
    | 'wallet'
    | 'crit'
    | 'drawMastery'
    | 'pressure'
    | 'vampirism'
    | 'greed'
    | 'pieceCap'
    | 'deckCap'
    | 'relicCap';

export interface MoveDef {
    id: MoveKey;
    name: string;
    emoji: string;
    key: string;
    beats: MoveKey;
    losesTo: MoveKey;
}

export interface RarityStyle {
    badge: string;
    forgeCost: number;
}

export interface CharacterPhrase {
    cat: string;
    text: string;
}

export interface CharacterDef {
    id: 'knight' | 'archer' | 'mage' | 'rogue' | 'monk';
    name: string;
    role: string;
    emoji: string;
    color: string;
    accent: string;
    hp: number;
    atk: number;
    crit: number;
    coins: number;
    skillName: string;
    skillIcon: string;
    skillDesc: string;
    phrases: CharacterPhrase[];
}

export interface UpgradeDef {
    id: UpgradeId;
    name: string;
    subtitle: string;
    icon: string;
    maxLevel: number;
    baseCost: number;
    costScale: number;
    desc: string;
    getEffectText: (lvl: number) => string;
    getNextText: (lvl: number) => string;
}

export interface CardDef {
    id: string;
    name: string;
    icon: string;
    rarity: RarityKey;
    price: number;
    fragPrice: number;
    desc: string;
    descUpgraded: string;
    color: string;
}

export interface CardInstance extends CardDef {
    uid: number;
    upgraded: boolean;
    isNew: boolean;
}

export interface RelicDef {
    id: string;
    name: string;
    icon: string;
    price: number;
    desc: string;
    descUpgraded: string;
}

export interface RelicInstance extends RelicDef {
    uid: number;
    upgraded: boolean;
    isNew: boolean;
    chosenMove?: MoveKey;
}

export interface BossMoveContext {
    playerHistory: MoveKey[];
    turnNumber: number;
    bossFury: boolean;
    randomForced: boolean;
    bluffActive: boolean;
}

export interface BossDialogues {
    intro: string[];
    bossWin: string[];
    bossLose: string[];
    draw: string[];
    skip: string[];
    lowHp: string[];
    playerCard: string[];
    active: string[];
    defeat: string[];
    replies: Record<string, string>;
}

export interface BossDef {
    id: 'goblin' | 'golem' | 'shadow' | 'queen' | 'illusionist' | 'cronos';
    floor: number;
    name: string;
    difficulty: string;
    diffColor: string;
    baseHp: number;
    baseAtk: number;
    baseCoins: number;
    bonusPieces: number;
    skipRegen: number;
    svg: string;
    passiveName: string;
    passiveDesc: string;
    activeName: string;
    activeCd: number;
    activeDesc: string;
    dialogues: BossDialogues;
    chooseMove: (ctx: BossMoveContext) => MoveKey;
}

export interface ScaledBoss extends BossDef {
    displayFloor: number;
    displayName: string;
    scaledHp: number;
    scaledAtk: number;
    scaledCoins: number;
    scaledMaxPieces: number;
    scaledSkipRegen: number;
}

export type UpgradesMap = Record<UpgradeId, number>;

export interface SaveData {
    fragments: number;
    bestFloor: number;
    totalRuns: number;
    victories: number;
    muted: boolean;
    musicVol: number;
    sfxVol: number;
    discoveredCards: string[];
    starterCards: string[];
    upgrades: UpgradesMap;
}

export interface AccountState {
    ready: boolean;
    loggedIn: boolean;
    uid: string | null;
    nickname: string;
    nickKey: string;
    loginAlias: string;
    countryCode: string;
    transferCode: string;
    authTab: 'login' | 'register';
    busy: boolean;
    error: string;
}

export interface LeaderboardEntry {
    id: string;
    nickname: string;
    countryCode: string;
    bestFloor: number;
    victories: number;
    fragments: number;
    totalRuns: number;
}

export type PieceCounts = Record<MoveKey, number>;

export interface ClashState {
    p: ActionKey;
    b: ActionKey;
    res: 'win' | 'lose' | 'draw';
    isCrit: boolean;
    nullified: boolean;
    msg: string;
    clashId: number;
}

export type BattleLogEntry =
    | {
          id: number;
          turn: number;
          kind: 'move';
          p: ActionKey;
          b: ActionKey;
          res: 'win' | 'lose' | 'draw';
          summary: string;
      }
    | {
          id: number;
          turn: number;
          kind: 'card' | 'player_skill' | 'boss_skill';
          icon: string;
          title: string;
          detail: string;
      };

export interface ActiveEffectItem {
    id: string;
    icon: string;
    name: string;
    desc: string;
    source: 'player' | 'enemy';
    durationLabel?: string;
    isConstant?: boolean;
}

export interface RoundSnapshot {
    playerHp: number;
    bossHp: number;
    coins: number;
    bossCoins: number;
    combo: number;
    turnNumber: number;
    roundsWon: number;
    totalDamageDealt: number;
    bossFury: boolean;
    bossActiveCdLeft: number;
    drawsInFight: number;
    firstWinDone: boolean;
    skillUsesLeft: number;
    phoenixUsed: boolean;
    theaterUsed: boolean;
    theaterDebuffTurn: boolean;
    petrifiedHand: boolean;
    cursedMove: MoveKey | null;
    rulesInverted: boolean;
    rulesInvertedByBoss: boolean;
    bossShield50: boolean;
    bossStunned: boolean;
    bossForcedMove: MoveKey | null;
    bossRandomTurns: number;
    bluffTurns: number;
    bluffCritBonus: number;
    bossWeakTurns: number;
    shadowThiefTurns: number;
    shadowThiefAtkBonus: number;
    shadowThiefBossMult: number;
    tempAtkBonus: number;
    tempCritBonusTurn: number;
    loadedDiceCritDmgBonus: number;
    nullifyActive: boolean;
    reflectActive: boolean;
    powerFlameMult: number;
    loadedDiceActive: boolean;
    goldenDrawTurns: number;
    vampireFangMult: number;
    safeBetMult: number;
    doubleBetActive: boolean;
    stunBellActive: boolean;
    stunBellBonusDmg: number;
    wildJokerActive: boolean;
    wildJokerCrit: boolean;
    playerPieces: PieceCounts;
    bossPieces: PieceCounts;
    bossMaxPieces: number;
    bossSkipRegen: number;
    bossHandRevealTurns: number;
    drawStreak: number;
    playerPressure: number;
    bossPressure: number;
    playerLossStreak: number;
    bossLossStreak: number;
    nextBossMove: ActionKey;
    exactReveal: boolean;
    foresightHint: string | null;
    playerHistory: MoveKey[];
    battleLog: BattleLogEntry[];
}

export interface ChestRewardPicked {
    icon: string;
    title: string;
    desc: string;
}

export interface ChestState {
    opened: boolean;
    guaranteedCoins: number;
    extraFrag: number;
    extraCoins: number;
    pickedReward: ChestRewardPicked | null;
}

export interface MerchantRelicItem extends RelicDef {
    finalPrice: number;
    sold: boolean;
}

export interface MerchantCardItem extends CardDef {
    finalPrice: number;
    sold: boolean;
}

export interface MerchantState {
    quote: string;
    rerollCost: number;
    healCost: number;
    healUsed: boolean;
    relicItems: MerchantRelicItem[];
    cardItems: MerchantCardItem[];
}

export interface RunRewards {
    baseBonus: number;
    roundsCount: number;
    damageCount: number;
    bossesCount: number;
    fromRounds: number;
    fromDamage: number;
    fromBosses: number;
    fromChests: number;
    greedPct: number;
    greedBonus: number;
    total: number;
}

export interface RunState {
    character: CharacterDef;
    floor: number;
    endlessMode: boolean;
    playerHp: number;
    playerMaxHp: number;
    baseAtk: number;
    baseCrit: number;
    coins: number;
    bet: number;
    phoenixUsed: boolean;
    relics: RelicInstance[];
    cards: CardInstance[];
    roundsWon: number;
    totalDamageDealt: number;
    bossesDefeated: number;
    bonusFragments: number;
    rewardedRoundsWon: number;
    rewardedDamageDealt: number;
    rewardedBossesDefeated: number;
    rewardedBonusFragments: number;
    boss: ScaledBoss;
    bossHp: number;
    bossMaxHp: number;
    bossAtk: number;
    bossCoins: number;
    bossFury: boolean;
    bossPassiveRevealed: boolean;
    bossActiveRevealed: boolean;
    bossActiveCdLeft: number;
    turnNumber: number;
    combo: number;
    drawsInFight: number;
    firstWinDone: boolean;
    skillUsesLeft: number;
    theaterUsed: boolean;
    theaterDebuffTurn: boolean;
    playerPieces: PieceCounts;
    bossPieces: PieceCounts;
    bossMaxPieces: number;
    bossSkipRegen: number;
    bossHandRevealTurns: number;
    drawStreak: number;
    playerPressure: number;
    bossPressure: number;
    playerLossStreak: number;
    bossLossStreak: number;
    petrifiedHand: boolean;
    cursedMove: MoveKey | null;
    rulesInverted: boolean;
    rulesInvertedByBoss: boolean;
    bossShield50: boolean;
    bossStunned: boolean;
    bossForcedMove: MoveKey | null;
    bossRandomTurns: number;
    bluffTurns: number;
    bluffCritBonus: number;
    bossWeakTurns: number;
    shadowThiefTurns: number;
    shadowThiefAtkBonus: number;
    shadowThiefBossMult: number;
    tempAtkBonus: number;
    tempCritBonusTurn: number;
    loadedDiceCritDmgBonus: number;
    nullifyActive: boolean;
    reflectActive: boolean;
    powerFlameMult: number;
    loadedDiceActive: boolean;
    goldenDrawTurns: number;
    vampireFangMult: number;
    safeBetMult: number;
    doubleBetActive: boolean;
    stunBellActive: boolean;
    stunBellBonusDmg: number;
    wildJokerActive: boolean;
    wildJokerCrit: boolean;
    playerHistory: MoveKey[];
    battleLog: BattleLogEntry[];
    lastClash: ClashState | null;
    currentTaunt: string;
    playerSpeech: string | null;
    foresightHint: string | null;
    exactReveal: boolean;
    nextBossMove: ActionKey;
    prevRoundSnapshot: RoundSnapshot | null;
    isAnimating: boolean;
    chest: ChestState | null;
    merchant: MerchantState | null;
    defeatReward?: RunRewards;
    victoryReward?: RunRewards;
}

export interface ToastItem {
    id: number;
    message: string;
    color: 'purple' | 'emerald' | 'rose' | 'amber';
}

export interface FloatingTextItem {
    id: number;
    target: 'boss' | 'player' | 'coins';
    text: string;
    colorClasses: string;
}

export interface CardVfxState {
    id: number;
    card: CardInstance;
    subtitle: string;
}

export interface PieceChoiceConfig {
    title: string;
    subtitle: string;
    allowCancel: boolean;
    getButtonNote?: (move: MoveKey) => string;
    onPick: (move: MoveKey) => void;
    onCancel?: () => void;
}

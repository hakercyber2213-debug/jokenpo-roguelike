import { MOVES } from '@/data/moves';
import {
    getDrawPowerMult,
    getRelicDesc,
    hasUpgradedRelic
} from '@/state/save-utils';
import { ActiveEffectItem, RunState } from '@/types/game';

export function getActiveEffects(runState: RunState): ActiveEffectItem[] {
    const enemyEffects: ActiveEffectItem[] = [];
    const playerEffects: ActiveEffectItem[] = [];

    if (runState.bossPassiveRevealed) {
        enemyEffects.push({
            id: `boss-passive-${runState.boss.id}`,
            icon: '🔍',
            name: `Passiva: ${runState.boss.passiveName}`,
            desc: runState.boss.passiveDesc,
            source: 'enemy',
            isConstant: true
        });
    } else {
        enemyEffects.push({
            id: `boss-passive-hidden-${runState.boss.id}`,
            icon: '🔍',
            name: 'Passiva do Inimigo (Oculta)',
            desc: 'Efeito constante desconhecido do inimigo. Use uma carta Lupa para revelar.',
            source: 'enemy',
            isConstant: true
        });
    }

    if (runState.bossFury) {
        enemyEffects.push({
            id: 'boss-fury',
            icon: '🔥',
            name: 'Modo Fúria',
            desc: 'O ataque do inimigo está aumentado em +35% e sua leitura de padrões está mais agressiva.',
            source: 'enemy',
            isConstant: true
        });
    }

    if (runState.bossShield50) {
        enemyEffects.push({
            id: 'boss-shield-50',
            icon: '🛡️',
            name: 'Escudo do Inimigo',
            desc: 'Reduz em 50% o dano sofrido pelo inimigo.',
            source: 'enemy'
        });
    }

    if (runState.petrifiedHand) {
        enemyEffects.push({
            id: 'petrified-hand',
            icon: '🗿',
            name: 'Mão Petrificada',
            desc: 'Todas as suas opções de jogada foram transformadas em Pedra.',
            source: 'enemy'
        });
    }

    if (runState.cursedMove) {
        const mv = MOVES[runState.cursedMove];
        enemyEffects.push({
            id: `cursed-move-${runState.cursedMove}`,
            icon: '🔒',
            name: `Opção Selada (${mv.name})`,
            desc: `Você não pode escolher ${mv.emoji} ${mv.name} enquanto o selo estiver ativo.`,
            source: 'enemy'
        });
    }

    if (runState.rulesInverted && runState.rulesInvertedByBoss) {
        enemyEffects.push({
            id: 'rules-inverted-boss',
            icon: '🪞',
            name: 'Regras Invertidas',
            desc: 'As regras do Jokenpô estão invertidas: quem normalmente perderia vence a rodada.',
            source: 'enemy'
        });
    }

    if (runState.playerPressure >= 100) {
        enemyEffects.push({
            id: 'player-pressure-max',
            icon: '⚠️',
            name: 'Leitura de Pressão',
            desc: 'Sua pressão atingiu 100%: o inimigo lerá e contra-atacará sua próxima jogada.',
            source: 'enemy'
        });
    }

    if (runState.rulesInverted && !runState.rulesInvertedByBoss) {
        playerEffects.push({
            id: 'rules-inverted-player',
            icon: '🪞',
            name: 'Espelho da Inversão',
            desc: 'As regras do Jokenpô estão invertidas: quem normalmente perderia vence a rodada.',
            source: 'player',
            durationLabel: '1 turno'
        });
    }

    if (runState.drawStreak > 0) {
        const mult = getDrawPowerMult(runState);
        playerEffects.push({
            id: 'draw-streak',
            icon: '⚡',
            name: `Poder Acumulado (${mult.toFixed(1)}x)`,
            desc: `O próximo golpe vencedor causará ${mult.toFixed(1)}x de dano (${runState.drawStreak} empate(s) seguido(s)).`,
            source: 'player',
            durationLabel: 'Até vencer/perder'
        });
    }

    if (runState.bossPressure >= 100) {
        playerEffects.push({
            id: 'boss-pressure-max',
            icon: '🔥',
            name: 'Pressão Máxima no Inimigo',
            desc: 'A próxima jogada do inimigo está revelada com 100% de certeza.',
            source: 'player',
            durationLabel: '1 turno'
        });
    }

    if (runState.nullifyActive) {
        playerEffects.push({
            id: 'nullify-active',
            icon: runState.reflectActive ? '🛡️↩️' : '🛡️',
            name: runState.reflectActive
                ? 'Bastião Inabalável'
                : 'Anular Dano',
            desc: runState.reflectActive
                ? 'Bloqueia o próximo ataque sofrido e reflete o ATK do inimigo de volta.'
                : 'Anula completamente o próximo dano que você sofreria.',
            source: 'player',
            durationLabel: 'Próximo dano'
        });
    }

    if (runState.powerFlameMult > 0) {
        playerEffects.push({
            id: 'power-flame',
            icon: '🔥',
            name: `Chama do Poder (${runState.powerFlameMult}x)`,
            desc: `Seu próximo golpe vencedor causará ${runState.powerFlameMult}x de dano.`,
            source: 'player',
            durationLabel: 'Próxima vitória'
        });
    }

    if (runState.loadedDiceActive) {
        const extra =
            runState.loadedDiceCritDmgBonus > 0
                ? ` e +${Math.round(runState.loadedDiceCritDmgBonus * 100)}% de dano crítico`
                : '';
        playerEffects.push({
            id: 'loaded-dice',
            icon: '🎲',
            name: 'Dado Viciado',
            desc: `100% de chance de Golpe Crítico na próxima jogada${extra}.`,
            source: 'player',
            durationLabel: '1 turno'
        });
    }

    if (runState.vampireFangMult > 0) {
        playerEffects.push({
            id: 'vampire-fang',
            icon: '🦇',
            name: 'Presa Vampírica',
            desc: `Seu próximo golpe vencedor cura ${Math.round(runState.vampireFangMult * 100)}% do dano causado.`,
            source: 'player',
            durationLabel: 'Próxima vitória'
        });
    }

    if (runState.goldenDrawTurns > 0) {
        playerEffects.push({
            id: 'golden-draw',
            icon: '⚖️',
            name: 'Empate Dourado',
            desc: 'Empates contam como vitória para você.',
            source: 'player',
            durationLabel: `${runState.goldenDrawTurns} turno(s)`
        });
    }

    if (runState.safeBetMult > 0) {
        playerEffects.push({
            id: 'safe-bet',
            icon: '🎰',
            name: `Aposta Segura (${runState.safeBetMult}x)`,
            desc: `Multiplica em ${runState.safeBetMult}x o ganho de moedas da aposta ao vencer.`,
            source: 'player',
            durationLabel: '1 turno'
        });
    }

    if (runState.doubleBetActive) {
        playerEffects.push({
            id: 'double-bet',
            icon: '💰',
            name: 'Saque Sombrio (2x Aposta)',
            desc: 'Dobra as moedas ganhas na aposta neste turno.',
            source: 'player',
            durationLabel: '1 turno'
        });
    }

    if (runState.stunBellActive) {
        const bonus =
            runState.stunBellBonusDmg > 0
                ? ` e causa +${runState.stunBellBonusDmg} de dano extra`
                : '';
        playerEffects.push({
            id: 'stun-bell',
            icon: '🔔',
            name: 'Sino Atordoante',
            desc: `Se vencer este turno, atordoa o inimigo no próximo${bonus}.`,
            source: 'player',
            durationLabel: '1 turno'
        });
    }

    if (runState.bossStunned) {
        playerEffects.push({
            id: 'boss-stunned',
            icon: '🔔',
            name: 'Inimigo Atordoado',
            desc: 'O inimigo está atordoado: você vence automaticamente este turno e o cooldown dele fica pausado.',
            source: 'player',
            durationLabel: '1 turno'
        });
    }

    if (runState.wildJokerActive) {
        playerEffects.push({
            id: 'wild-joker',
            icon: '🃏',
            name: 'Coringa Supremo',
            desc: runState.wildJokerCrit
                ? 'Vitória e Golpe Crítico garantidos na próxima jogada.'
                : 'Vitória garantida na próxima jogada.',
            source: 'player',
            durationLabel: '1 turno'
        });
    }

    if (runState.tempAtkBonus > 0) {
        playerEffects.push({
            id: 'temp-atk-bonus',
            icon: '⚔️',
            name: `Ataque Transmutado (+${runState.tempAtkBonus} ATK)`,
            desc: `Seu ataque base está aumentado em +${runState.tempAtkBonus} até o fim desta batalha.`,
            source: 'player',
            durationLabel: 'Resto da batalha'
        });
    }

    if (runState.tempCritBonusTurn > 0) {
        playerEffects.push({
            id: 'temp-crit-bonus',
            icon: '💥',
            name: `Bônus de Crítico (+${runState.tempCritBonusTurn}%)`,
            desc: `+${runState.tempCritBonusTurn}% de chance de Golpe Crítico neste turno.`,
            source: 'player',
            durationLabel: '1 turno'
        });
    }

    if (runState.bossWeakTurns > 0) {
        playerEffects.push({
            id: 'boss-weak',
            icon: '🕸️',
            name: 'Teia Pegajosa',
            desc: 'Ataque do inimigo reduzido em 50%.',
            source: 'player',
            durationLabel: `${runState.bossWeakTurns} turno(s)`
        });
    }

    if (runState.shadowThiefTurns > 0) {
        const pct = Math.round((1 - runState.shadowThiefBossMult) * 100);
        playerEffects.push({
            id: 'shadow-thief',
            icon: '👤',
            name: 'Sombra Ladrã',
            desc: `Ataque do inimigo reduzido em ${pct}% e você ganha +${runState.shadowThiefAtkBonus} ATK.`,
            source: 'player',
            durationLabel: `${runState.shadowThiefTurns} turno(s)`
        });
    }

    if (runState.bluffTurns > 0) {
        playerEffects.push({
            id: 'bluff-mask',
            icon: '🎭',
            name: 'Máscara do Blefe',
            desc: `IA do inimigo confusa (não lê padrões) e +${runState.bluffCritBonus}% de chance de Crítico.`,
            source: 'player',
            durationLabel: `${runState.bluffTurns} turno(s)`
        });
    }

    if (runState.bossRandomTurns > 0) {
        playerEffects.push({
            id: 'chaos-gale',
            icon: '🌪️',
            name: 'Vendaval Caótico',
            desc: 'As escolhas do inimigo estão totalmente aleatórias.',
            source: 'player',
            durationLabel: `${runState.bossRandomTurns} turno(s)`
        });
    }

    if (runState.theaterDebuffTurn) {
        const pct = hasUpgradedRelic(runState, 'theater_mask') ? 25 : 15;
        playerEffects.push({
            id: 'theater-mask-turn',
            icon: '🎭',
            name: 'Máscara Teatral (Turno)',
            desc: `Ataque do inimigo reduzido em ${pct}% neste turno.`,
            source: 'player',
            durationLabel: '1 turno'
        });
    }

    if (runState.bossForcedMove) {
        const mv = MOVES[runState.bossForcedMove];
        playerEffects.push({
            id: 'boss-forced-move',
            icon: '⛓️',
            name: `Jogada Forçada (${mv.name})`,
            desc: `O inimigo está forçado a jogar ${mv.emoji} ${mv.name}.`,
            source: 'player',
            durationLabel: '1 turno'
        });
    }

    if (runState.bossHandRevealTurns > 0) {
        playerEffects.push({
            id: 'boss-hand-reveal',
            icon: '🖐️',
            name: 'Leitura de Mão',
            desc: 'As peças restantes na mão do inimigo estão visíveis.',
            source: 'player',
            durationLabel: `${runState.bossHandRevealTurns} turno(s)`
        });
    }

    runState.relics.forEach(relic => {
        const spentPhoenix =
            relic.id === 'phoenix_heart' && runState.phoenixUsed;
        playerEffects.push({
            id: `relic-${relic.uid}`,
            icon: relic.icon,
            name: `${relic.name}${relic.upgraded ? ' +1' : ''}`,
            desc: spentPhoenix
                ? `${getRelicDesc(relic)} (Já utilizado nesta run)`
                : getRelicDesc(relic),
            source: 'player',
            durationLabel: spentPhoenix ? 'Usado' : 'Constante',
            isConstant: true
        });
    });

    return [...enemyEffects, ...playerEffects];
}

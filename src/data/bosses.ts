import { BossDef, BossDialogues, MoveKey } from '@/types/game';
import { BOSS_SVGS } from './avatars';
import { MOVES, MOVE_LIST } from './moves';

export const BOSSES: BossDef[] = [
    {
        id: 'goblin',
        floor: 1,
        name: 'Goblin Indeciso',
        difficulty: 'Muito Fácil',
        diffColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        baseHp: 75,
        baseAtk: 14,
        baseCoins: 35,
        bonusPieces: 1,
        skipRegen: 1,
        svg: BOSS_SVGS.goblin,
        passiveName: 'Mãos Trêmulas',
        passiveDesc: 'Prefere Pedra (45% das vezes), resto aleatório.',
        activeName: 'Mão Leve',
        activeCd: 3,
        activeDesc: 'Rouba 6 moedas do jogador (mínimo 0).',
        dialogues: {
            intro: [
                'Heh! Pedra? Papel? Espera... vou pensar rápido!',
                'Ninguém passa pelo portão sem pagar pedágio!'
            ],
            bossWin: ['AHAHA! Acertei! Nem eu acreditei nessa!', 'Goblins também são gênios!'],
            bossLose: ['AI! Isso doeu, seu trapaceiro!', 'Ei! Eu ia escolher outra coisa!'],
            draw: ['Ué, igual? Copia não!', 'Empate?! Agora vou ter que pensar de novo...'],
            skip: ['Espera aí! Deixa eu catar mais pedras e papéis no chão!'],
            lowHp: ['Gulp... tô ficando tonto...', 'Calma aí! A gente pode negociar?!'],
            playerCard: ['EI! Cartas mágicas valem?!', 'Que bruxaria brilhante é essa?!'],
            active: ['MÃO LEVE! Hehehe, obrigado pelas moedas!'],
            defeat: ['Argh... o Golem vai rir de mim...'],
            replies: {
                provocacao: 'Hã?! Tá me chamando de baixinho?! Vou te mostrar!',
                ameaca: 'Gulp! Fala baixo, não precisa apelar!',
                respeito: 'Opa, gostei de você! Mas ainda quero suas moedas!',
                ganancia: 'Ei! Esse ouro é MEU! Tira o olho!',
                sarcasmo: 'Ei, não ria de mim! Minhas mãos só tremem um pouco!',
                confianca: 'Todo mundo chega se achando até levar uma pedrada!',
                blefe: 'Hum... será que é verdade? Agora fiquei confuso!',
                filosofia: 'Hã? Falou difícil demais pra cabeça de um goblin!'
            }
        },
        chooseMove(ctx) {
            if (ctx.randomForced) return MOVE_LIST[Math.floor(Math.random() * 3)];
            const r = Math.random();
            return r < 0.45 ? 'rock' : r < 0.725 ? 'paper' : 'scissors';
        }
    },
    {
        id: 'golem',
        floor: 2,
        name: 'Golem de Basalto',
        difficulty: 'Fácil',
        diffColor: 'bg-lime-500/20 text-lime-300 border-lime-500/40',
        baseHp: 115,
        baseAtk: 18,
        baseCoins: 50,
        bonusPieces: 2,
        skipRegen: 2,
        svg: BOSS_SVGS.golem,
        passiveName: 'Punho Tectônico',
        passiveDesc: 'Usa Pedra 60% das vezes e causa +35% dano ao vencer com Pedra.',
        activeName: 'Petrificar Mão',
        activeCd: 3,
        activeDesc: 'Transforma todas as opções da sua mão em PEDRA no próximo turno!',
        dialogues: {
            intro: ['ROCHA ESMAGA TUDO. PREPARE-SE.', 'EU SOU A MONTANHA DESTA TORRE.'],
            bossWin: ['SINTA O PESO DO BASALTO!', 'A MONTANHA NÃO SE ABALA.'],
            bossLose: ['UM ARRANHÃO... APENAS POEIRA.', 'COMO OUSA LASCAR MINHA ROCHA?!'],
            draw: ['FORÇAS IGUAIS. O SOLO TREME.', 'IMPASSE SÍSMICO.'],
            skip: ['PAUSA SÍSMICA... RECOMPONDO MEU ARSENAL DE ROCHA.'],
            lowHp: ['MEU NÚCLEO ESTÁ RACHANDO!', 'ALERTA... INTEGRIDADE CRÍTICA!'],
            playerCard: ['MAGIA NÃO DERRUBA BASALTO!', 'TRUQUES ARCANOS... COVARDIA.'],
            active: ['PETRIFICAR MÃO! AGORA SÓ RESTA PEDRA PARA VOCÊ!'],
            defeat: ['DESMORONANDO... EM POEIRA...'],
            replies: {
                provocacao: 'PALAVRAS SÃO VENTO CONTRA A MONTANHA.',
                ameaca: 'TENTE QUEBRAR O BASALTO, MORTAL.',
                respeito: 'UM GUERREIRO HONRADO. ESMAGAREI COM RESPEITO.',
                ganancia: 'OURO É APENAS METAL MOLE PERTO DA ROCHA.',
                sarcasmo: 'NÃO COMPREENDO IRONIA. APENAS IMPACTO.',
                confianca: 'CONFIANÇA NÃO AMORTECE UMA PEDRADA.',
                blefe: 'MENTIRAS NÃO MUDAM A GRAVIDADE.',
                filosofia: 'TUDO RETORNA À TERRA.'
            }
        },
        chooseMove(ctx) {
            if (ctx.randomForced) return MOVE_LIST[Math.floor(Math.random() * 3)];
            const r = Math.random();
            return r < 0.6 ? 'rock' : r < 0.8 ? 'paper' : 'scissors';
        }
    },
    {
        id: 'shadow',
        floor: 3,
        name: 'Sombra Sussurrante',
        difficulty: 'Médio',
        diffColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
        baseHp: 145,
        baseAtk: 21,
        baseCoins: 70,
        bonusPieces: 3,
        skipRegen: 2,
        svg: BOSS_SVGS.shadow,
        passiveName: 'Olhos na Escuridão',
        passiveDesc: 'Tende a counterar sua última jogada (52% de chance).',
        activeName: 'Selo Sombrio',
        activeCd: 3,
        activeDesc: 'Bloqueia/amaldiçoa 1 das suas 3 opções no próximo turno!',
        dialogues: {
            intro: [
                'Shhh... eu já ouço seus pensamentos.',
                'Na escuridão, cada passo seu ecoa.'
            ],
            bossWin: [
                'Eu vi sua mão antes mesmo de você mover...',
                'A sombra sempre antecipa.'
            ],
            bossLose: ['Tsc... escapou do meu olhar?!', 'Interessante... você mudou o ritmo.'],
            draw: ['Um reflexo perfeito nas trevas...', 'Empatados no silêncio.'],
            skip: ['Recuo para as sombras... recompondo minhas mãos.'],
            lowHp: ['A luz está queimando meu manto!', 'Não... eu não vou desaparecer!'],
            playerCard: [
                'Cartas brilhantes... que irritante!',
                'Truques para fugir das sombras?'
            ],
            active: ['SELO SOMBRIO! Uma de suas escolhas foi engolida pelas trevas!'],
            defeat: ['Retorno... ao sussurro...'],
            replies: {
                provocacao: 'Fale mais... sua voz entrega sua ansiedade.',
                ameaca: 'Ameaças no escuro não acertam nada.',
                respeito: 'Cortesia rara... pena que ainda vou selar sua mão.',
                ganancia: 'Moedas brilham demais. Prefiro o silêncio.',
                sarcasmo: 'Ria enquanto pode... o selo está quase pronto.',
                confianca: 'A confiança cega é minha favorita.',
                blefe: 'Blefar contra quem lê sombras? Ousado...',
                filosofia: 'Onde há luz, sempre existo eu.'
            }
        },
        chooseMove(ctx) {
            if (ctx.randomForced) return MOVE_LIST[Math.floor(Math.random() * 3)];
            const last = ctx.playerHistory[ctx.playerHistory.length - 1];
            if (last && MOVES[last] && !ctx.bluffActive && Math.random() < 0.52) {
                return MOVES[last].losesTo;
            }
            return MOVE_LIST[Math.floor(Math.random() * 3)];
        }
    },
    {
        id: 'queen',
        floor: 4,
        name: 'Rainha Escarlate',
        difficulty: 'Difícil',
        diffColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        baseHp: 185,
        baseAtk: 24,
        baseCoins: 95,
        bonusPieces: 4,
        skipRegen: 3,
        svg: BOSS_SVGS.queen,
        passiveName: 'Sede de Sangue',
        passiveDesc: 'Alterna Papel/Tesoura agressivamente e cura 8 HP ao vencer.',
        activeName: 'Dreno Carmesim',
        activeCd: 4,
        activeDesc: 'Rouba 14 HP diretamente do jogador e cura-se no mesmo valor!',
        dialogues: {
            intro: [
                'Ajoelhe-se diante da corte escarlate!',
                'Seu sangue pintará meu trono hoje.'
            ],
            bossWin: [
                'Delicioso! Sinto minha vitalidade crescer!',
                'Lento demais para a Rainha!'
            ],
            bossLose: [
                'Insolente! Como ousa me ferir?!',
                'Guardas!... Ah, eu mesma cuido de você!'
            ],
            draw: ['Aço contra aço... fascinante.', 'Um empate não salvará sua cabeça.'],
            skip: ['Guardas, reabasteçam meu arsenal real imediatamente!'],
            lowHp: [
                'Impossível! Uma plebeia rasgando meu manto?!',
                'Você pagará caro por isso!'
            ],
            playerCard: [
                'Magia barata de mercador na minha corte?!',
                'Usando truques contra a realeza?'
            ],
            active: ['DRENO CARMESIM! Sua vitalidade agora pertence a mim!'],
            defeat: ['Minha coroa... caindo...'],
            replies: {
                provocacao: 'Cuidado com a língua, ou ela será a primeira a cair!',
                ameaca: 'Ameaçando a Rainha? Que audácia deliciosa!',
                respeito: 'Finalmente alguém com modos nesta torre.',
                ganancia: 'O tesouro real não é para mãos plebeias!',
                sarcasmo: 'Que graça... veremos se ri quando eu drenar seu sangue.',
                confianca: 'Arrogância só fica bem em quem usa coroa.',
                blefe: 'Joguinhos mentais? Eu domino a corte há séculos.',
                filosofia: 'A única filosofia verdadeira é o poder!'
            }
        },
        chooseMove(ctx) {
            if (ctx.randomForced) return MOVE_LIST[Math.floor(Math.random() * 3)];
            const r = Math.random();
            return r < 0.42 ? 'scissors' : r < 0.84 ? 'paper' : 'rock';
        }
    },
    {
        id: 'illusionist',
        floor: 5,
        name: 'Mago das Ilusões',
        difficulty: 'Muito Difícil',
        diffColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
        baseHp: 225,
        baseAtk: 27,
        baseCoins: 120,
        bonusPieces: 5,
        skipRegen: 4,
        svg: BOSS_SVGS.illusionist,
        passiveName: 'Mente Caótica',
        passiveDesc: 'Muda de padrão predileto a cada 2 turnos.',
        activeName: 'Espelho Caótico',
        activeCd: 3,
        activeDesc: 'Inverte as regras do Jokenpô no próximo turno (quem perderia, vence)!',
        dialogues: {
            intro: [
                'Bem-vindo ao meu teatro de espelhos!',
                'O que é real? O que é ilusão? Descubra!'
            ],
            bossWin: [
                'Hahaha! Você atacou o espelho errado!',
                'A plateia aplaude meu truque!'
            ],
            bossLose: ['Oh! Atravessou minha ilusão! Bravo!', 'Isso não estava no roteiro!'],
            draw: ['Simetria mágica! Que espetáculo!', 'Dois espelhos se olhando...'],
            skip: ['Pausa dramática! Preparando novos truques na manga!'],
            lowHp: ['Os espelhos estão estilhaçando!', 'O grand finale chegou cedo demais!'],
            playerCard: [
                'Ooh, cartas mágicas! Um colega ilusionista?',
                'Belo truque, mas o meu é melhor!'
            ],
            active: ['ESPELHO CAÓTICO! As regras do Jokenpô foram INVERTIDAS!'],
            defeat: ['A cortina... se fecha...'],
            replies: {
                provocacao: 'Bravo! A plateia adora um desafiante barulhento!',
                ameaca: 'Tente acertar o verdadeiro eu primeiro!',
                respeito: 'Um apreciador das artes! Que honra!',
                ganancia: 'Moedas? Posso fazer aparecer... ou sumir com as suas!',
                sarcasmo: 'Haha, humor afiado! Quase tão afiado quanto minhas ilusões.',
                confianca: 'A certeza é o melhor ingrediente para uma grande surpresa!',
                blefe: 'Um blefe dentro de uma ilusão? Adorei!',
                filosofia: 'Realidade é só uma ilusão muito convincente!'
            }
        },
        chooseMove(ctx) {
            if (ctx.randomForced) return MOVE_LIST[Math.floor(Math.random() * 3)];
            const phase = Math.floor((ctx.turnNumber - 1) / 2) % 3;
            const fav = MOVE_LIST[phase];
            return Math.random() < 0.65 ? fav : MOVE_LIST[Math.floor(Math.random() * 3)];
        }
    },
    {
        id: 'cronos',
        floor: 6,
        name: 'Cronos, Arquiteto',
        difficulty: 'Boss Final',
        diffColor: 'bg-amber-500/20 text-amber-300 border-amber-500/50',
        baseHp: 290,
        baseAtk: 30,
        baseCoins: 160,
        bonusPieces: 6,
        skipRegen: 5,
        svg: BOSS_SVGS.cronos,
        passiveName: 'Visão Temporal',
        passiveDesc:
            'Lê seus padrões mais frequentes; entra em FÚRIA abaixo de 45% HP (+35% ATK).',
        activeName: 'Paradoxo Temporal',
        activeCd: 3,
        activeDesc: 'Ganha 50% de redução de dano no próximo turno e sela 1 opção aleatória!',
        dialogues: {
            intro: [
                'Eu vi todas as linhas do tempo. Em nenhuma você vence.',
                'Tick-tack. Cada segundo pertence a mim.'
            ],
            bossWin: [
                'Sua derrota já estava escrita há milênios.',
                'O tempo sempre cobra seu preço.'
            ],
            bossLose: [
                'Um paradoxo?! Como desafiou o destino?!',
                'Interessante... uma fenda na linha temporal.'
            ],
            draw: [
                'O relógio parou neste exato instante.',
                'Um empate apenas adia o inevitável.'
            ],
            skip: ['Rebobino meus ponteiros para restaurar meu arsenal!'],
            lowHp: [
                'IMPOSSÍVEL! Um mortal reescrevendo o tempo?!',
                'As engrenagens estão ruindo!'
            ],
            playerCard: [
                'Anomalias arcanas na minha linha temporal?!',
                'Magia não detém o relógio eterno!'
            ],
            active: ['PARADOXO TEMPORAL! Reduzo seu impacto e selo seu destino!'],
            defeat: ['O tempo... finalmente... parou...'],
            replies: {
                provocacao: 'Ecos passageiros de uma existência breve.',
                ameaca: 'Ameaçar o próprio Tempo? Que ironia.',
                respeito: 'Sua determinação ecoará por eras, mortal.',
                ganancia: 'Ouro enferruja; apenas o tempo permanece.',
                sarcasmo: 'Humor diante da eternidade... curioso.',
                confianca: 'Já vi mil heróis confiantes virarem poeira.',
                blefe: 'Não há blefe que oculte o futuro de meus olhos.',
                filosofia: 'Sábio... mas ainda preso no fluxo dos segundos.'
            }
        },
        chooseMove(ctx) {
            if (ctx.randomForced) return MOVE_LIST[Math.floor(Math.random() * 3)];
            const h = ctx.playerHistory;
            const furyBonus = ctx.bossFury ? 0.15 : 0;
            if (h.length >= 2 && !ctx.bluffActive && Math.random() < 0.55 + furyBonus) {
                const counts: Record<MoveKey, number> = { rock: 0, paper: 0, scissors: 0 };
                h.forEach(m => {
                    if (counts[m] !== undefined) counts[m]++;
                });
                const keys: MoveKey[] = ['rock', 'paper', 'scissors'];
                const most = keys.reduce((a, b) => (counts[a] >= counts[b] ? a : b));
                return MOVES[most].losesTo;
            }
            return MOVE_LIST[Math.floor(Math.random() * 3)];
        }
    }
];

export function pickBossLine(
    boss: BossDef,
    category: Exclude<keyof BossDialogues, 'replies'>
): string {
    const pool = boss.dialogues[category] || boss.dialogues.intro;
    return pool[Math.floor(Math.random() * pool.length)];
}

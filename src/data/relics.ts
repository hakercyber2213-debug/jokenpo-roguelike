import { RelicDef } from '@/types/game';

export const RELIC_POOL: RelicDef[] = [
    {
        id: 'granite_gauntlet',
        name: 'Manopla de Granito',
        icon: '🥊',
        price: 55,
        desc: '+30% de dano ao vencer usando Pedra.',
        descUpgraded: '+50% de dano ao vencer usando Pedra.'
    },
    {
        id: 'ancient_scroll',
        name: 'Pergaminho Ancestral',
        icon: '📜',
        price: 55,
        desc: '+30% de dano ao vencer usando Papel.',
        descUpgraded: '+50% de dano ao vencer usando Papel.'
    },
    {
        id: 'runic_scissors',
        name: 'Tesoura Rúnica',
        icon: '✂️',
        price: 55,
        desc: '+30% de dano ao vencer usando Tesoura.',
        descUpgraded: '+50% de dano ao vencer usando Tesoura.'
    },
    {
        id: 'phoenix_heart',
        name: 'Coração de Fênix',
        icon: '🐦‍🔥',
        price: 85,
        desc: 'Revive 1x por run com 40% do HP máximo.',
        descUpgraded: 'Revive 1x por run com 65% do HP máximo.'
    },
    {
        id: 'destiny_scale',
        name: 'Balança do Destino',
        icon: '⚖️',
        price: 50,
        desc: 'Empates causam 10 de dano direto no Boss.',
        descUpgraded: 'Empates causam 18 de dano direto no Boss.'
    },
    {
        id: 'four_leaf',
        name: 'Trevo de 4 Folhas',
        icon: '🍀',
        price: 60,
        desc: '+15% de chance de Golpe Crítico.',
        descUpgraded: '+25% de chance de Golpe Crítico.'
    },
    {
        id: 'vampire_tooth',
        name: 'Dente de Vampiro',
        icon: '🦷',
        price: 65,
        desc: 'Rouba 15% do dano causado como HP.',
        descUpgraded: 'Rouba 25% do dano causado como HP.'
    },
    {
        id: 'gambler_crown',
        name: 'Coroa do Apostador',
        icon: '👑',
        price: 58,
        desc: '+3 moedas extras ao vencer uma aposta.',
        descUpgraded: '+6 moedas extras ao vencer uma aposta.'
    },
    {
        id: 'steel_buckler',
        name: 'Broquel de Aço',
        icon: '🛡️',
        price: 65,
        desc: 'Reduz em 20% todo dano recebido.',
        descUpgraded: 'Reduz em 32% todo dano recebido.'
    },
    {
        id: 'sage_monocle',
        name: 'Monóculo do Sábio',
        icon: '🧐',
        price: 52,
        desc: '40% de chance de revelar a passiva do Boss ao iniciar a luta.',
        descUpgraded: '80% de chance de revelar a passiva do Boss ao iniciar a luta.'
    },
    {
        id: 'astrolabe',
        name: 'Astrolábio Portátil',
        icon: '🧭',
        price: 54,
        desc: 'Habilidade ativa do Boss começa com +1 turno extra de cooldown.',
        descUpgraded: 'Habilidade ativa do Boss começa com +2 turnos extras de cooldown.'
    },
    {
        id: 'marked_deck',
        name: 'Baralho Marcado',
        icon: '🃏',
        price: 68,
        desc: 'Ganha 1 carta mágica aleatória no início de cada batalha.',
        descUpgraded: 'Ganha 2 cartas mágicas aleatórias no início de cada batalha.'
    },
    {
        id: 'fury_brazier',
        name: 'Brazeiro da Fúria',
        icon: '🔥',
        price: 62,
        desc: '+35% de dano quando seu HP está abaixo de 40%.',
        descUpgraded: '+55% de dano quando seu HP está abaixo de 50%.'
    },
    {
        id: 'bottomless_bag',
        name: 'Saco Sem Fundo',
        icon: '💰',
        price: 54,
        desc: 'Todos os Bosses carregam +20 moedas extras.',
        descUpgraded: 'Todos os Bosses carregam +35 moedas extras.'
    },
    {
        id: 'combo_amulet',
        name: 'Amuleto do Combo',
        icon: '📿',
        price: 68,
        desc: '+12% de dano por vitória seguida na luta (até +60%).',
        descUpgraded: '+18% de dano por vitória seguida na luta (até +90%).'
    },
    {
        id: 'frost_crystal',
        name: 'Cristal Gélido',
        icon: '💎',
        price: 52,
        desc: 'Cada empate atrasa em +1 turno a habilidade ativa do Boss.',
        descUpgraded: 'Cada empate atrasa em +2 turnos a habilidade ativa do Boss.'
    },
    {
        id: 'fortune_die',
        name: 'Dado da Fortuna',
        icon: '🎲',
        price: 54,
        desc: '25% de chance de não perder moedas ao levar dano.',
        descUpgraded: '45% de chance de não perder moedas ao levar dano.'
    },
    {
        id: 'cracked_mirror',
        name: 'Espelho Rachado',
        icon: '🪞',
        price: 60,
        desc: 'Reflete 20% do dano sofrido de volta ao Boss.',
        descUpgraded: 'Reflete 35% do dano sofrido de volta ao Boss.'
    },
    {
        id: 'amnesty_contract',
        name: 'Contrato de Anistia',
        icon: '📝',
        price: 48,
        desc: 'Reduz pela metade (50%) as moedas perdidas em apostas derrotadas.',
        descUpgraded: 'Reduz em 75% as moedas perdidas em apostas derrotadas.'
    },
    {
        id: 'endless_flask',
        name: 'Frasco Infinito',
        icon: '🧪',
        price: 58,
        desc: 'Cura 15% do HP máximo ao avançar de andar.',
        descUpgraded: 'Cura 25% do HP máximo ao avançar de andar.'
    },
    {
        id: 'hidden_dagger',
        name: 'Adaga Oculta',
        icon: '🗡️',
        price: 60,
        desc: 'O primeiro golpe vencedor em cada Boss causa +50% dano.',
        descUpgraded: 'O primeiro golpe vencedor em cada Boss causa +80% dano.'
    },
    {
        id: 'hero_medallion',
        name: 'Medalhão Heróico',
        icon: '🏅',
        price: 78,
        desc: 'Permite usar a Habilidade Especial do personagem 2x por batalha.',
        descUpgraded: 'Permite usar a Habilidade Especial do personagem 3x por batalha.'
    },
    {
        id: 'magnetic_horseshoe',
        name: 'Ferradura Magnética',
        icon: '🧲',
        price: 56,
        desc: 'Baús dão +15 moedas e +10 fragmentos extras.',
        descUpgraded: 'Baús dão +25 moedas e +18 fragmentos extras.'
    },
    {
        id: 'third_eye',
        name: 'Terceiro Olho',
        icon: '👁️',
        price: 64,
        desc: '+15% de chance automática de prever a jogada do Boss.',
        descUpgraded: '+28% de chance automática de prever a jogada do Boss.'
    },
    {
        id: 'merchant_ring',
        name: 'Anel do Comerciante',
        icon: '💍',
        price: 55,
        desc: '25% de desconto em tudo no Comerciante e no Ferreiro.',
        descUpgraded: '35% de desconto em tudo no Comerciante e no Ferreiro.'
    },
    {
        id: 'theater_mask',
        name: 'Máscara Teatral',
        icon: '🎭',
        price: 52,
        desc: 'Usar uma frase cura 5 HP (1x/luta) e reduz ATK do Boss em 15% no turno.',
        descUpgraded:
            'Usar uma frase cura 10 HP (1x/luta) e reduz ATK do Boss em 25% no turno.'
    },
    {
        id: 'broken_clock',
        name: 'Relógio Quebrado',
        icon: '⏱️',
        price: 70,
        desc: '20% de chance de uma carta mágica não ser consumida ao usar.',
        descUpgraded: '35% de chance de uma carta mágica não ser consumida ao usar.'
    },
    {
        id: 'precision_quiver',
        name: 'Aljava de Precisão',
        icon: '🏹',
        price: 64,
        desc: 'Golpes críticos causam 2.2x de dano em vez de 1.75x.',
        descUpgraded: 'Golpes críticos causam 2.6x de dano em vez de 1.75x.'
    },
    {
        id: 'inversion_orb',
        name: 'Orbe da Inversão',
        icon: '🔮',
        price: 58,
        desc: 'A cada 2 empates na mesma luta, ganha 1 carta mágica aleatória.',
        descUpgraded: 'A cada empate na luta, ganha 1 carta mágica aleatória.'
    },
    {
        id: 'fragment_blade',
        name: 'Espada dos Fragmentos',
        icon: '⚔️',
        price: 60,
        desc: '+25% de Fragmentos extras no fim da run.',
        descUpgraded: '+40% de Fragmentos extras no fim da run.'
    },
    {
        id: 'recharge_sigil',
        name: 'Selo da Recarga',
        icon: '♻️',
        price: 62,
        desc: 'Aumenta a regeneração de peças em +1 (+2 de cada ao pular turno).',
        descUpgraded: 'Aumenta a regeneração de peças em +2 (+3 de cada ao pular turno).'
    },
    {
        id: 'master_seal',
        name: 'Selo da Maestria',
        icon: '🎖️',
        price: 58,
        desc: 'Aumenta a quantidade máxima de peças em +1 para uma peça escolhida.',
        descUpgraded: 'Aumenta a quantidade máxima de peças em +2 para uma peça escolhida.'
    },
    {
        id: 'oppressor_drum',
        name: 'Tambor Opressor',
        icon: '🥁',
        price: 64,
        desc: 'Aumenta a Pressão do Boss em +25% a cada sequência de 3 derrotas dele.',
        descUpgraded: 'Aumenta a Pressão do Boss em +40% a cada sequência de 3 derrotas dele.'
    },
    {
        id: 'serenity_incense',
        name: 'Incenso da Serenidade',
        icon: '🪷',
        price: 56,
        desc: 'Diminui em 40% o seu ganho de Pressão ao perder rodadas seguidas.',
        descUpgraded: 'Diminui em 65% o seu ganho de Pressão ao perder rodadas seguidas.'
    }
];
